"use client";

import { useDroppable } from "@dnd-kit/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal } from "lucide-react";
import { TaskCard } from "./task-card";
import { Column, Task } from "./kanban-board";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
}

const getColumnColor = (columnId: string) => {
  switch (columnId) {
    case "todo":
      return "bg-blue-500";
    case "in-progress":
      return "bg-orange-500";
    case "review":
      return "bg-purple-500";
    case "done":
      return "bg-green-500";
    default:
      return "bg-gray-500";
  }
};

export function KanbanColumn({ column, tasks }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  return (
    <Card className="w-80 flex flex-col h-fit max-h-[calc(100vh-200px)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`h-3 w-3 rounded-full ${getColumnColor(column.id)}`} />
            <CardTitle className="text-sm font-medium">{column.title}</CardTitle>
            <Badge variant="secondary" className="text-xs">
              {tasks.length}
            </Badge>
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Plus className="h-4 w-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Add Task</DropdownMenuItem>
                <DropdownMenuItem>Edit Column</DropdownMenuItem>
                <DropdownMenuItem>Clear Column</DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  Delete Column
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <div
          ref={setNodeRef}
          className="space-y-3 overflow-y-auto max-h-[calc(100vh-280px)] pr-2"
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
          {tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="rounded-full bg-muted p-3 mb-2">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No tasks</p>
              <p className="text-xs text-muted-foreground">
                Drop tasks here or click to add
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}