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

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const type = searchParams.get("type"); // tasks, projects, teams
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!query || query.length < 2) {
      return NextResponse.json({ 
        error: "Query must be at least 2 characters long" 
      }, { status: 400 });
    }

    const results: any = {
      tasks: [],
      projects: [],
      teams: [],
    };

    // Get user's team IDs for filtering
    const userTeams = await prisma.teamMember.findMany({
      where: { userId: session.user.id },
      select: { teamId: true },
    });
    const teamIds = userTeams.map(tm => tm.teamId);

    if (!type || type === "tasks") {
      results.tasks = await prisma.task.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
            { tags: { has: query } },
          ],
          project: {
            teamId: { in: teamIds },
          },
        },
        include: {
          project: {
            select: { name: true, team: { select: { name: true } } },
          },
          creator: {
            select: { name: true, email: true },
          },
          assignees: {
            include: { user: { select: { name: true, email: true } } },
          },
        },
        take: limit,
        orderBy: { updatedAt: "desc" },
      });
    }

    if (!type || type === "projects") {
      results.projects = await prisma.project.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
          ],
          teamId: { in: teamIds },
        },
        include: {
          team: { select: { name: true } },
          _count: {
            select: { tasks: true },
          },
        },
        take: limit,
        orderBy: { updatedAt: "desc" },
      });
    }

    if (!type || type === "teams") {
      results.teams = await prisma.team.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
          ],
          id: { in: teamIds },
        },
        include: {
          owner: { select: { name: true, email: true } },
          _count: {
            select: { members: true, projects: true },
          },
        },
        take: limit,
        orderBy: { updatedAt: "desc" },
      });
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error searching:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}