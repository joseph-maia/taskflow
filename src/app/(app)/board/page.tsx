"use client";

import { useState } from "react";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Filter, MoreHorizontal, Users, Calendar } from "lucide-react";

// Mock data - À remplacer par des données réelles
const initialColumns = [
  {
    id: "todo",
    title: "To Do",
    tasks: [
      {
        id: "1",
        title: "Design new landing page",
        description: "Create a modern and responsive landing page design",
        priority: "high" as const,
        assignee: {
          name: "Sarah Johnson",
          avatar: "/avatars/sarah.jpg",
        },
        dueDate: "2024-12-28",
        tags: ["design", "ui/ux"],
      },
      {
        id: "2",
        title: "Set up CI/CD pipeline",
        description: "Configure automated deployment pipeline",
        priority: "medium" as const,
        assignee: {
          name: "Mike Chen",
          avatar: "/avatars/mike.jpg",
        },
        dueDate: "2024-12-30",
        tags: ["devops", "automation"],
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    tasks: [
      {
        id: "3",
        title: "API integration testing",
        description: "Test all API endpoints and error handling",
        priority: "high" as const,
        assignee: {
          name: "Emily Davis",
          avatar: "/avatars/emily.jpg",
        },
        dueDate: "2024-12-27",
        tags: ["testing", "api"],
      },
      {
        id: "4",
        title: "User authentication flow",
        description: "Implement secure user login and registration",
        priority: "medium" as const,
        assignee: {
          name: "Alex Wilson",
          avatar: "/avatars/alex.jpg",
        },
        dueDate: "2024-12-29",
        tags: ["auth", "security"],
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    tasks: [
      {
        id: "5",
        title: "Database optimization",
        description: "Optimize queries and improve performance",
        priority: "low" as const,
        assignee: {
          name: "Sarah Johnson",
          avatar: "/avatars/sarah.jpg",
        },
        dueDate: "2025-01-02",
        tags: ["database", "performance"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        id: "6",
        title: "Project setup",
        description: "Initial project configuration and setup",
        priority: "medium" as const,
        assignee: {
          name: "Mike Chen",
          avatar: "/avatars/mike.jpg",
        },
        dueDate: "2024-12-20",
        tags: ["setup", "config"],
      },
      {
        id: "7",
        title: "Team onboarding",
        description: "Onboard new team members",
        priority: "low" as const,
        assignee: {
          name: "Emily Davis",
          avatar: "/avatars/emily.jpg",
        },
        dueDate: "2024-12-22",
        tags: ["team", "onboarding"],
      },
    ],
  },
];

export default function BoardPage() {
  const [columns, setColumns] = useState(initialColumns);
  const [filter, setFilter] = useState("all");

  const totalTasks = columns.reduce((acc, col) => acc + col.tasks.length, 0);
  const completedTasks = columns.find(col => col.id === "done")?.tasks.length || 0;
  const inProgressTasks = columns.find(col => col.id === "in-progress")?.tasks.length || 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b bg-background">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-2xl font-bold">Project Board</h1>
            <p className="text-muted-foreground">Manage your tasks with drag and drop</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="gap-1">
              <Calendar className="h-3 w-3" />
              {totalTasks} tasks
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Users className="h-3 w-3" />
              4 members
            </Badge>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilter("all")}>
                All Tasks
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("high")}>
                High Priority
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("assigned-to-me")}>
                Assigned to Me
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Task
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Export Board</DropdownMenuItem>
              <DropdownMenuItem>Board Settings</DropdownMenuItem>
              <DropdownMenuItem>Archive Completed</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="flex items-center space-x-6 px-6 py-3 bg-muted/50 border-b">
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-blue-500" />
          <span className="text-sm">To Do: {columns.find(col => col.id === "todo")?.tasks.length || 0}</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-orange-500" />
          <span className="text-sm">In Progress: {inProgressTasks}</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-purple-500" />
          <span className="text-sm">Review: {columns.find(col => col.id === "review")?.tasks.length || 0}</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span className="text-sm">Done: {completedTasks}</span>
        </div>
        <div className="ml-auto text-sm text-muted-foreground">
          Progress: {Math.round((completedTasks / totalTasks) * 100)}% completed
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard columns={columns} onColumnsChange={setColumns} />
      </div>
    </div>
  );
}