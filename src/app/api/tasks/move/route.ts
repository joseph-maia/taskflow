import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { taskId, newColumnId, newPosition } = body;

    if (!taskId || !newColumnId || newPosition === undefined) {
      return NextResponse.json(
        { error: "Task ID, column ID, and position are required" },
        { status: 400 }
      );
    }

    // Verify user has access to the task
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        project: {
          team: {
            members: {
              some: {
                userId: session.user.id,
              },
            },
          },
        },
      },
      include: {
        column: true,
      },
    });

    if (!task) {
      return NextResponse.json(
        { error: "Task not found or access denied" },
        { status: 404 }
      );
    }

    const oldColumnId = task.columnId;

    // Use a transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // If moving to a different column
      if (oldColumnId !== newColumnId) {
        // Update positions in the old column (shift down)
        if (oldColumnId) {
          await tx.task.updateMany({
            where: {
              columnId: oldColumnId,
              position: {
                gt: task.position,
              },
            },
            data: {
              position: {
                decrement: 1,
              },
            },
          });
        }

        // Update positions in the new column (shift up to make space)
        await tx.task.updateMany({
          where: {
            columnId: newColumnId,
            position: {
              gte: newPosition,
            },
          },
          data: {
            position: {
              increment: 1,
            },
          },
        });

        // Update task status based on column
        let newStatus = task.status;
        switch (newColumnId) {
          case "todo":
            newStatus = "TODO";
            break;
          case "in-progress":
            newStatus = "IN_PROGRESS";
            break;
          case "review":
            newStatus = "IN_REVIEW";
            break;
          case "done":
            newStatus = "DONE";
            break;
        }

        // Move the task to the new column
        const updatedTask = await tx.task.update({
          where: { id: taskId },
          data: {
            columnId: newColumnId,
            position: newPosition,
            status: newStatus,
            completedAt: newStatus === "DONE" ? new Date() : null,
          },
          include: {
            assignees: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatar: true,
                  },
                },
              },
            },
            column: true,
            creator: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        });

        // Create activity log
        await tx.activity.create({
          data: {
            type: "task_moved",
            userId: session.user.id,
            taskId,
            data: {
              from: task.column?.name || "Unknown",
              to: newColumnId,
              oldStatus: task.status,
              newStatus,
            },
          },
        });

        return updatedTask;
      } else {
        // Moving within the same column - just update position
        const isMovingUp = newPosition < task.position;

        if (isMovingUp) {
          // Shift tasks down to make space
          await tx.task.updateMany({
            where: {
              columnId: newColumnId,
              position: {
                gte: newPosition,
                lt: task.position,
              },
            },
            data: {
              position: {
                increment: 1,
              },
            },
          });
        } else {
          // Shift tasks up to fill space
          await tx.task.updateMany({
            where: {
              columnId: newColumnId,
              position: {
                gt: task.position,
                lte: newPosition,
              },
            },
            data: {
              position: {
                decrement: 1,
              },
            },
          });
        }

        // Update the task position
        const updatedTask = await tx.task.update({
          where: { id: taskId },
          data: {
            position: newPosition,
          },
          include: {
            assignees: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatar: true,
                  },
                },
              },
            },
            column: true,
            creator: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        });

        return updatedTask;
      }
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error moving task:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}