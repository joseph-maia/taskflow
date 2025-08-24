"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  CheckSquare,
  FolderOpen,
  Users,
  Calendar,
  Clock,
  User,
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

interface SearchResult {
  tasks: Array<{
    id: string;
    title: string;
    description?: string;
    priority: string;
    status: string;
    dueDate?: string;
    project: { name: string; team: { name: string } };
    creator: { name: string; email: string };
    assignees: Array<{ user: { name: string; email: string } }>;
  }>;
  projects: Array<{
    id: string;
    name: string;
    description?: string;
    team: { name: string };
    _count: { tasks: number };
  }>;
  teams: Array<{
    id: string;
    name: string;
    description?: string;
    owner: { name: string; email: string };
    _count: { members: number; projects: number };
  }>;
}

interface SearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchCommand({ open, onOpenChange }: SearchCommandProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>({
    tasks: [],
    projects: [],
    teams: [],
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const debouncedQuery = useDebounce(query, 300);

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults({ tasks: [], projects: [], teams: [] });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(searchQuery)}&limit=10`
      );
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    search(debouncedQuery);
  }, [debouncedQuery, search]);

  const handleSelect = (type: string, id: string) => {
    onOpenChange(false);
    setQuery("");
    
    switch (type) {
      case "task":
        router.push(`/tasks/${id}`);
        break;
      case "project":
        router.push(`/projects/${id}`);
        break;
      case "team":
        router.push(`/teams/${id}`);
        break;
    }
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      URGENT: "bg-red-100 text-red-800",
      HIGH: "bg-orange-100 text-orange-800",
      MEDIUM: "bg-yellow-100 text-yellow-800",
      LOW: "bg-green-100 text-green-800",
    };
    return colors[priority as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getStatusColor = (status: string) => {
    const colors = {
      TODO: "bg-gray-100 text-gray-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      IN_REVIEW: "bg-purple-100 text-purple-800",
      DONE: "bg-green-100 text-green-800",
      ARCHIVED: "bg-gray-100 text-gray-600",
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search tasks, projects, teams..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {loading && (
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        )}

        {!loading && query.length >= 2 && (
          <>
            <CommandEmpty>No results found.</CommandEmpty>

            {results.tasks.length > 0 && (
              <CommandGroup heading="Tasks">
                {results.tasks.map((task) => (
                  <CommandItem
                    key={task.id}
                    onSelect={() => handleSelect("task", task.id)}
                    className="flex items-start gap-3 p-3"
                  >
                    <CheckSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium truncate">{task.title}</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getPriorityColor(task.priority)}`}
                        >
                          {task.priority}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getStatusColor(task.status)}`}
                        >
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {task.project.team.name} → {task.project.name}
                      </div>
                      {task.dueDate && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Calendar className="h-3 w-3" />
                          Due {formatDate(task.dueDate)}
                        </div>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.projects.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Projects">
                  {results.projects.map((project) => (
                    <CommandItem
                      key={project.id}
                      onSelect={() => handleSelect("project", project.id)}
                      className="flex items-start gap-3 p-3"
                    >
                      <FolderOpen className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{project.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {project.team.name}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <CheckSquare className="h-3 w-3" />
                          {project._count.tasks} tasks
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}

            {results.teams.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Teams">
                  {results.teams.map((team) => (
                    <CommandItem
                      key={team.id}
                      onSelect={() => handleSelect("team", team.id)}
                      className="flex items-start gap-3 p-3"
                    >
                      <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{team.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Owner: {team.owner.name}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {team._count.members} members
                          </div>
                          <div className="flex items-center gap-1">
                            <FolderOpen className="h-3 w-3" />
                            {team._count.projects} projects
                          </div>
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </>
        )}

        {query.length < 2 && (
          <div className="text-center py-6 text-sm text-muted-foreground">
            Type at least 2 characters to search
          </div>
        )}
      </CommandList>
    </CommandDialog>
  );
}