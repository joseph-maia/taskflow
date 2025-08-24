import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await prisma.project.findMany({
      where: {
        team: {
          members: {
            some: {
              userId: session.user.id,
            },
          },
        },
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            members: {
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
          },
        },
        columns: {
          orderBy: {
            position: "asc",
          },
        },
        tasks: {
          select: {
            id: true,
            status: true,
          },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, teamId, color = "#3B82F6", icon } = body;

    if (!name || !teamId) {
      return NextResponse.json(
        { error: "Name and team ID are required" },
        { status: 400 }
      );
    }

    // Verify user is a member of the team
    const teamMember = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: session.user.id,
        role: {
          in: ["OWNER", "ADMIN", "MEMBER"],
        },
      },
    });

    if (!teamMember) {
      return NextResponse.json(
        { error: "You don't have permission to create projects in this team" },
        { status: 403 }
      );
    }

    // Create project with default columns
    const project = await prisma.project.create({
      data: {
        name,
        description,
        teamId,
        color,
        icon,
        columns: {
          create: [
            { name: "To Do", position: 0, color: "#3B82F6" },
            { name: "In Progress", position: 1, color: "#F59E0B" },
            { name: "Review", position: 2, color: "#8B5CF6" },
            { name: "Done", position: 3, color: "#10B981" },
          ],
        },
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            members: {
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
          },
        },
        columns: {
          orderBy: {
            position: "asc",
          },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}