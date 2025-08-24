import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if there's already an active time entry for this user
    const activeEntry = await prisma.timeEntry.findFirst({
      where: {
        userId: session.user.id,
        endTime: null,
      },
    });

    if (activeEntry) {
      return NextResponse.json(
        { error: "You already have an active time tracking session" },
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

    // Create new time entry
    const timeEntry = await prisma.timeEntry.create({
      data: {
        taskId: params.id,
        userId: session.user.id,
        startTime: new Date(),
      },
    });

    // Create activity log
    await prisma.activity.create({
      data: {
        type: "TIME_TRACKING_STARTED",
        taskId: params.id,
        userId: session.user.id,
        data: { timeEntryId: timeEntry.id },
      },
    });

    return NextResponse.json({
      id: timeEntry.id,
      startTime: timeEntry.startTime,
      message: "Time tracking started",
    });
  } catch (error) {
    console.error("Error starting time tracking:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}