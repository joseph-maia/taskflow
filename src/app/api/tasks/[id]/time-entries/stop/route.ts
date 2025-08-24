import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { differenceInHours } from "date-fns";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find the active time entry for this task and user
    const activeEntry = await prisma.timeEntry.findFirst({
      where: {
        taskId: params.id,
        userId: session.user.id,
        endTime: null,
      },
    });

    if (!activeEntry) {
      return NextResponse.json(
        { error: "No active time tracking session found" },
        { status: 404 }
      );
    }

    const endTime = new Date();
    const duration = differenceInHours(endTime, activeEntry.startTime);

    // Update the time entry
    const updatedEntry = await prisma.timeEntry.update({
      where: { id: activeEntry.id },
      data: {
        endTime,
        duration,
      },
    });

    // Update task's actual hours
    await prisma.task.update({
      where: { id: params.id },
      data: {
        actualHours: {
          increment: duration,
        },
      },
    });

    // Create activity log
    await prisma.activity.create({
      data: {
        type: "TIME_TRACKING_STOPPED",
        taskId: params.id,
        userId: session.user.id,
        data: {
          timeEntryId: activeEntry.id,
          duration,
        },
      },
    });

    return NextResponse.json({
      id: updatedEntry.id,
      endTime: updatedEntry.endTime,
      duration: updatedEntry.duration,
      message: "Time tracking stopped",
    });
  } catch (error) {
    console.error("Error stopping time tracking:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}