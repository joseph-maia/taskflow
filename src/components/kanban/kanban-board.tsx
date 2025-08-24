"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { KanbanColumn } from "./kanban-column";
import { TaskCard } from "./task-card";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  assignee?: {
    name: string;
    avatar: string;
  };
  dueDate?: string;
  tags?: string[];
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

interface KanbanBoardProps {
  columns: Column[];
  onColumnsChange: (columns: Column[]) => void;
}

export function KanbanBoard({ columns, onColumnsChange }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);

    // Find the active task
    const task = findTaskById(active.id as string);
    setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the containers
    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer) return;
    if (activeContainer === overContainer) return;

    onColumnsChange(
      columns.map((col) => {
        if (col.id === activeContainer) {
          // Remove task from active container
          return {
            ...col,
            tasks: col.tasks.filter((task) => task.id !== activeId),
          };
        }
        if (col.id === overContainer) {
          // Add task to over container
          const activeTask = findTaskById(activeId);
          if (!activeTask) return col;
          
          return {
            ...col,
            tasks: [...col.tasks, activeTask],
          };
        }
        return col;
      })
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer) return;

    if (activeContainer !== overContainer) {
      // Task moved between columns - already handled in dragOver
      return;
    }

    // Task moved within the same column - handle reordering
    const columnIndex = columns.findIndex((col) => col.id === activeContainer);
    const column = columns[columnIndex];
    const activeIndex = column.tasks.findIndex((task) => task.id === activeId);
    const overIndex = column.tasks.findIndex((task) => task.id === overId);

    if (activeIndex !== overIndex) {
      const newTasks = [...column.tasks];
      const [movedTask] = newTasks.splice(activeIndex, 1);
      newTasks.splice(overIndex, 0, movedTask);

      const newColumns = [...columns];
      newColumns[columnIndex] = { ...column, tasks: newTasks };
      onColumnsChange(newColumns);
    }
  };

  const findContainer = (id: string): string | undefined => {
    // Check if id is a column
    if (columns.find((col) => col.id === id)) {
      return id;
    }

    // Check if id is a task, return its column
    return columns.find((col) =>
      col.tasks.find((task) => task.id === id)
    )?.id;
  };

  const findTaskById = (id: string): Task | undefined => {
    for (const column of columns) {
      const task = column.tasks.find((task) => task.id === id);
      if (task) return task;
    }
    return undefined;
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 p-6 h-full overflow-x-auto">
        {columns.map((column) => (
          <SortableContext
            key={column.id}
            items={column.tasks.map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <KanbanColumn
              column={column}
              tasks={column.tasks}
            />
          </SortableContext>
        ))}
      </div>

      <DragOverlay>
        {activeTask && <TaskCard task={activeTask} isDragging />}
      </DragOverlay>
    </DndContext>
  );
}