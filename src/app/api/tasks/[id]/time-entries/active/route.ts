import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find active time entry for this task and user
    const activeEntry = await prisma.timeEntry.findFirst({
      where: {
        taskId: params.id,
        userId: session.user.id,
        endTime: null,
      },
    });

    if (activeEntry) {
      return NextResponse.json({
        active: true,
        id: activeEntry.id,
        startTime: activeEntry.startTime,
      });
    }

    return NextResponse.json({ active: false });
  } catch (error) {
    console.error("Error checking active time entry:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}