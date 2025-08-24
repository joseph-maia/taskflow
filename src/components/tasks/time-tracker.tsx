"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Play,
  Pause,
  Square,
  Clock,
  Timer,
  Calendar,
  Plus,
  Edit2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { format, differenceInSeconds } from "date-fns";

interface TimeEntry {
  id: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  description?: string;
  user: {
    name?: string;
    email: string;
  };
}

interface TimeTrackerProps {
  taskId: string;
  estimatedHours?: number;
  actualHours: number;
}

export function TimeTracker({ taskId, estimatedHours, actualHours }: TimeTrackerProps) {
  const [isTracking, setIsTracking] = useState(false);
  const [currentSession, setCurrentSession] = useState<{
    startTime: Date;
    elapsed: number;
  } | null>(null);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [manualEntryOpen, setManualEntryOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Manual entry form state
  const [manualStartTime, setManualStartTime] = useState("");
  const [manualEndTime, setManualEndTime] = useState("");
  const [manualDescription, setManualDescription] = useState("");

  useEffect(() => {
    fetchTimeEntries();
    checkActiveSession();
  }, [taskId]);

  useEffect(() => {
    if (isTracking && currentSession) {
      intervalRef.current = setInterval(() => {
        const elapsed = differenceInSeconds(new Date(), currentSession.startTime);
        setCurrentSession(prev => prev ? { ...prev, elapsed } : null);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTracking, currentSession]);

  const fetchTimeEntries = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries`);
      if (response.ok) {
        const data = await response.json();
        setTimeEntries(data);
      }
    } catch (error) {
      console.error("Error fetching time entries:", error);
    }
  };

  const checkActiveSession = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries/active`);
      if (response.ok) {
        const data = await response.json();
        if (data.active) {
          setIsTracking(true);
          setCurrentSession({
            startTime: new Date(data.startTime),
            elapsed: differenceInSeconds(new Date(), new Date(data.startTime)),
          });
        }
      }
    } catch (error) {
      console.error("Error checking active session:", error);
    }
  };

  const startTracking = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries/start`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setIsTracking(true);
        setCurrentSession({
          startTime: new Date(data.startTime),
          elapsed: 0,
        });
        toast.success("Time tracking started");
      }
    } catch (error) {
      console.error("Error starting time tracking:", error);
      toast.error("Failed to start time tracking");
    }
  };

  const stopTracking = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries/stop`, {
        method: "POST",
      });

      if (response.ok) {
        setIsTracking(false);
        setCurrentSession(null);
        await fetchTimeEntries();
        toast.success("Time tracking stopped");
      }
    } catch (error) {
      console.error("Error stopping time tracking:", error);
      toast.error("Failed to stop time tracking");
    }
  };

  const handleManualEntry = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startTime: new Date(manualStartTime),
          endTime: new Date(manualEndTime),
          description: manualDescription,
        }),
      });

      if (response.ok) {
        await fetchTimeEntries();
        setManualEntryOpen(false);
        setManualStartTime("");
        setManualEndTime("");
        setManualDescription("");
        toast.success("Time entry added");
      }
    } catch (error) {
      console.error("Error adding manual entry:", error);
      toast.error("Failed to add time entry");
    }
  };

  const deleteTimeEntry = async (entryId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries/${entryId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchTimeEntries();
        toast.success("Time entry deleted");
      }
    } catch (error) {
      console.error("Error deleting time entry:", error);
      toast.error("Failed to delete time entry");
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatHours = (hours: number) => {
    return hours.toFixed(2) + "h";
  };

  const progress = estimatedHours ? (actualHours / estimatedHours) * 100 : 0;
  const progressColor = progress > 100 ? "bg-red-500" : progress > 75 ? "bg-yellow-500" : "bg-green-500";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5" />
              Time Tracking
            </div>
            <div className="flex items-center gap-2">
              {!isTracking ? (
                <Button onClick={startTracking} size="sm" className="gap-2">
                  <Play className="h-4 w-4" />
                  Start
                </Button>
              ) : (
                <>
                  <Button onClick={stopTracking} size="sm" variant="destructive" className="gap-2">
                    <Square className="h-4 w-4" />
                    Stop
                  </Button>
                </>
              )}
              <Dialog open={manualEntryOpen} onOpenChange={setManualEntryOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Manual Entry
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Manual Time Entry</DialogTitle>
                    <DialogDescription>
                      Log time that was spent on this task
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="start-time">Start Time</Label>
                      <Input
                        id="start-time"
                        type="datetime-local"
                        value={manualStartTime}
                        onChange={(e) => setManualStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="end-time">End Time</Label>
                      <Input
                        id="end-time"
                        type="datetime-local"
                        value={manualEndTime}
                        onChange={(e) => setManualEndTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description (optional)</Label>
                      <Input
                        id="description"
                        value={manualDescription}
                        onChange={(e) => setManualDescription(e.target.value)}
                        placeholder="What did you work on?"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleManualEntry}>Add Entry</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Current Session */}
          {isTracking && currentSession && (
            <div className="mb-6 p-4 bg-primary/10 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Currently tracking</span>
                </div>
                <div className="text-2xl font-mono font-bold">
                  {formatDuration(currentSession.elapsed)}
                </div>
              </div>
            </div>
          )}

          {/* Progress Bar */}
          {estimatedHours && (
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span>Progress</span>
                <span>{formatHours(actualHours)} / {formatHours(estimatedHours)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${progressColor}`}
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              {progress > 100 && (
                <p className="text-xs text-red-500 mt-1">
                  Over estimate by {formatHours(actualHours - estimatedHours)}
                </p>
              )}
            </div>
          )}

          {/* Time Entries */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Time Entries</h4>
            {timeEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No time entries yet</p>
            ) : (
              <div className="space-y-2">
                {timeEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {format(new Date(entry.startTime), "MMM d, HH:mm")}
                          {entry.endTime && ` - ${format(new Date(entry.endTime), "HH:mm")}`}
                        </span>
                      </div>
                      {entry.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {entry.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        by {entry.user.name || entry.user.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">
                        {entry.duration ? formatHours(entry.duration) : "Active"}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTimeEntry(entry.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total Time */}
          <div className="mt-6 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total Time</span>
              <span className="text-xl font-mono font-bold">
                {formatHours(actualHours)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}