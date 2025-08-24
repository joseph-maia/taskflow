import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; entryId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the time entry exists and belongs to the user
    const timeEntry = await prisma.timeEntry.findFirst({
      where: {
        id: params.entryId,
        taskId: params.id,
        userId: session.user.id,
      },
    });

    if (!timeEntry) {
      return NextResponse.json(
        { error: "Time entry not found or access denied" },
        { status: 404 }
      );
    }

    // If the entry has a duration, subtract it from the task's actual hours
    if (timeEntry.duration) {
      await prisma.task.update({
        where: { id: params.id },
        data: {
          actualHours: {
            decrement: timeEntry.duration,
          },
        },
      });
    }

    // Delete the time entry
    await prisma.timeEntry.delete({
      where: { id: params.entryId },
    });

    // Create activity log
    await prisma.activity.create({
      data: {
        type: "TIME_ENTRY_DELETED",
        taskId: params.id,
        userId: session.user.id,
        data: {
          deletedEntryId: params.entryId,
          duration: timeEntry.duration,
        },
      },
    });

    return NextResponse.json({ message: "Time entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting time entry:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; entryId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { startTime, endTime, description } = body;

    // Verify the time entry exists and belongs to the user
    const timeEntry = await prisma.timeEntry.findFirst({
      where: {
        id: params.entryId,
        taskId: params.id,
        userId: session.user.id,
      },
    });

    if (!timeEntry) {
      return NextResponse.json(
        { error: "Time entry not found or access denied" },
        { status: 404 }
      );
    }

    // Calculate new duration if both start and end time are provided
    let duration = null;
    if (startTime && endTime) {
      const { differenceInHours } = await import("date-fns");
      duration = differenceInHours(new Date(endTime), new Date(startTime));
    }

    // Calculate the difference in duration to update task's actual hours
    const oldDuration = timeEntry.duration || 0;
    const newDuration = duration || 0;
    const durationDiff = newDuration - oldDuration;

    // Update the time entry
    const updatedEntry = await prisma.timeEntry.update({
      where: { id: params.entryId },
      data: {
        ...(startTime && { startTime: new Date(startTime) }),
        ...(endTime && { endTime: new Date(endTime) }),
        ...(duration !== null && { duration }),
        ...(description !== undefined && { description }),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Update task's actual hours if duration changed
    if (durationDiff !== 0) {
      await prisma.task.update({
        where: { id: params.id },
        data: {
          actualHours: {
            increment: durationDiff,
          },
        },
      });
    }

    return NextResponse.json(updatedEntry);
  } catch (error) {
    console.error("Error updating time entry:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}