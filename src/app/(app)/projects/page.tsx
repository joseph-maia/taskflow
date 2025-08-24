"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  MoreHorizontal,
  Users,
  CheckSquare,
  Clock,
  Calendar,
  Folder,
  Star,
  Archive,
} from "lucide-react";

// Mock data - À remplacer par des données réelles de l'API
const mockProjects = [
  {
    id: "1",
    name: "Website Redesign",
    description: "Complete redesign of the company website with modern UI/UX",
    color: "#3B82F6",
    team: {
      name: "Design Team",
      members: [
        { id: "1", name: "Sarah Johnson", avatar: "/avatars/sarah.jpg" },
        { id: "2", name: "Mike Chen", avatar: "/avatars/mike.jpg" },
        { id: "3", name: "Emily Davis", avatar: "/avatars/emily.jpg" },
      ],
    },
    tasks: { total: 24, completed: 12, inProgress: 8 },
    updatedAt: "2024-12-26",
    starred: true,
  },
  {
    id: "2",
    name: "Mobile App Development",
    description: "Native mobile application for iOS and Android",
    color: "#10B981",
    team: {
      name: "Mobile Team",
      members: [
        { id: "4", name: "Alex Wilson", avatar: "/avatars/alex.jpg" },
        { id: "1", name: "Sarah Johnson", avatar: "/avatars/sarah.jpg" },
      ],
    },
    tasks: { total: 18, completed: 6, inProgress: 10 },
    updatedAt: "2024-12-25",
    starred: false,
  },
  {
    id: "3",
    name: "API Documentation",
    description: "Comprehensive API documentation and examples",
    color: "#8B5CF6",
    team: {
      name: "Backend Team",
      members: [
        { id: "2", name: "Mike Chen", avatar: "/avatars/mike.jpg" },
        { id: "3", name: "Emily Davis", avatar: "/avatars/emily.jpg" },
        { id: "4", name: "Alex Wilson", avatar: "/avatars/alex.jpg" },
      ],
    },
    tasks: { total: 15, completed: 15, inProgress: 0 },
    updatedAt: "2024-12-20",
    starred: false,
  },
  {
    id: "4",
    name: "Marketing Campaign",
    description: "Q1 2025 marketing campaign for product launch",
    color: "#F59E0B",
    team: {
      name: "Marketing Team",
      members: [
        { id: "5", name: "Lisa Park", avatar: "/avatars/lisa.jpg" },
        { id: "6", name: "Tom Brown", avatar: "/avatars/tom.jpg" },
      ],
    },
    tasks: { total: 12, completed: 3, inProgress: 5 },
    updatedAt: "2024-12-24",
    starred: true,
  },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState(mockProjects);
  const [filter, setFilter] = useState("all");

  const filteredProjects = projects.filter((project) => {
    switch (filter) {
      case "starred":
        return project.starred;
      case "completed":
        return project.tasks.completed === project.tasks.total;
      case "active":
        return project.tasks.inProgress > 0;
      default:
        return true;
    }
  });

  const getProgressPercentage = (project: any) => {
    return Math.round((project.tasks.completed / project.tasks.total) * 100);
  };

  const toggleStar = (projectId: string) => {
    setProjects(
      projects.map((p) =>
        p.id === projectId ? { ...p, starred: !p.starred } : p
      )
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage and track your team projects
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <Folder className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {projects.filter((p) => p.tasks.inProgress > 0).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                projects.filter((p) => p.tasks.completed === p.tasks.total)
                  .length
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(projects.flatMap((p) => p.team.members.map((m) => m.id)))
                .size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          All Projects
        </Button>
        <Button
          variant={filter === "starred" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("starred")}
        >
          Starred
        </Button>
        <Button
          variant={filter === "active" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("active")}
        >
          Active
        </Button>
        <Button
          variant={filter === "completed" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("completed")}
        >
          Completed
        </Button>
      </div>

      {/* Projects Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="group hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {project.description}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => toggleStar(project.id)}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        project.starred
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit Project</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuItem>Export</DropdownMenuItem>
                      <DropdownMenuItem>
                        <Archive className="mr-2 h-4 w-4" />
                        Archive
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">
                    {getProgressPercentage(project)}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      backgroundColor: project.color,
                      width: `${getProgressPercentage(project)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <CheckSquare className="h-4 w-4 text-muted-foreground" />
                    <span>{project.tasks.completed}/{project.tasks.total}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{project.tasks.inProgress} active</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{project.updatedAt}</span>
                </div>
              </div>

              {/* Team */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{project.team.name}</p>
                  <div className="flex -space-x-2">
                    {project.team.members.slice(0, 3).map((member) => (
                      <Avatar key={member.id} className="h-6 w-6 border-2 border-background">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="text-xs">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {project.team.members.length > 3 && (
                      <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                        <span className="text-xs font-medium">
                          +{project.team.members.length - 3}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <Link href={`/projects/${project.id}/board`}>
                  <Button size="sm" variant="outline">
                    Open Board
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No projects found</h3>
          <p className="text-muted-foreground mb-4">
            {filter === "all"
              ? "Create your first project to get started"
              : `No projects match the "${filter}" filter`}
          </p>
          {filter === "all" && (
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          )}
        </div>
      )}
    </div>
  );
}