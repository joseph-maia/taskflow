import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { differenceInHours } from "date-fns";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const timeEntries = await prisma.timeEntry.findMany({
      where: { taskId: params.id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { startTime: "desc" },
    });

    return NextResponse.json(timeEntries);
  } catch (error) {
    console.error("Error fetching time entries:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { startTime, endTime, description } = body;

    if (!startTime) {
      return NextResponse.json(
        { error: "Start time is required" },
        { status: 400 }
      );
    }

    // Verify the task exists and user has access
    const task = await prisma.task.findFirst({
      where: {
        id: params.id,
        project: {
          team: {
            members: {
              some: { userId: session.user.id },
            },
          },
        },
      },
    });

    if (!task) {
      return NextResponse.json(
        { error: "Task not found or access denied" },
        { status: 404 }
      );
    }

    // Calculate duration if end time is provided
    let duration = null;
    if (endTime) {
      duration = differenceInHours(new Date(endTime), new Date(startTime));
    }

    // Create time entry
    const timeEntry = await prisma.timeEntry.create({
      data: {
        taskId: params.id,
        userId: session.user.id,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : null,
        duration,
        description,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Update task's actual hours if duration is provided
    if (duration) {
      await prisma.task.update({
        where: { id: params.id },
        data: {
          actualHours: {
            increment: duration,
          },
        },
      });
    }

    return NextResponse.json(timeEntry, { status: 201 });
  } catch (error) {
    console.error("Error creating time entry:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}