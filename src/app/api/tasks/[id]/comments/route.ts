import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTaskCommentedNotification } from "@/lib/notifications";
import { processMentions } from "@/lib/mentions";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const comments = await prisma.comment.findMany({
      where: { taskId: params.id },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error("Error fetching comments:", error);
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
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Comment content is required" },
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
      include: {
        assignees: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        creator: { select: { id: true, name: true, email: true } },
        project: {
          select: {
            teamId: true,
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

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        taskId: params.id,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    // Notify relevant users (assignees and task creator, excluding the commenter)
    const notifyUsers = new Set<string>();
    
    // Add task creator
    if (task.creator.id !== session.user.id) {
      notifyUsers.add(task.creator.id);
    }
    
    // Add assignees
    task.assignees.forEach(assignee => {
      if (assignee.user.id !== session.user.id) {
        notifyUsers.add(assignee.user.id);
      }
    });

    // Send notifications
    const notificationPromises = Array.from(notifyUsers).map(userId =>
      createTaskCommentedNotification(
        task.id,
        task.title,
        userId,
        session.user.name || session.user.email || "Someone",
        content.trim()
      )
    );

    await Promise.all(notificationPromises);

    // Process mentions in the comment
    try {
      await processMentions({
        content: content.trim(),
        taskId: params.id,
        mentionerName: session.user.name || session.user.email || "Someone",
        teamId: task.project.teamId,
        excludeUserId: session.user.id,
      });
    } catch (error) {
      console.error("Error processing mentions:", error);
      // Don't fail the comment creation if mention processing fails
    }

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}