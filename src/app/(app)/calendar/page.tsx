"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Plus,
  Filter,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Mock data for calendar events
const mockEvents = [
  {
    id: "1",
    title: "Sprint Planning",
    date: "2024-12-26",
    time: "10:00 AM",
    type: "meeting",
    color: "#3B82F6",
    attendees: [
      { name: "Sarah Johnson", avatar: "/avatars/sarah.jpg" },
      { name: "Mike Chen", avatar: "/avatars/mike.jpg" },
    ],
  },
  {
    id: "2",
    title: "Design Review",
    date: "2024-12-27",
    time: "2:00 PM",
    type: "review",
    color: "#8B5CF6",
    priority: "high",
  },
  {
    id: "3",
    title: "API Documentation Due",
    date: "2024-12-28",
    time: "5:00 PM",
    type: "deadline",
    color: "#EF4444",
    priority: "high",
  },
  {
    id: "4",
    title: "Team Standup",
    date: "2024-12-26",
    time: "9:00 AM",
    type: "meeting",
    color: "#10B981",
    recurring: "daily",
  },
  {
    id: "5",
    title: "Client Presentation",
    date: "2024-12-29",
    time: "3:00 PM",
    type: "meeting",
    color: "#F59E0B",
    priority: "high",
    attendees: [
      { name: "Emily Davis", avatar: "/avatars/emily.jpg" },
      { name: "Alex Wilson", avatar: "/avatars/alex.jpg" },
    ],
  },
];

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [view, setView] = useState<"month" | "week" | "day">("month");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(new Date(year, direction === "prev" ? month - 1 : month + 1, 1));
  };

  const getDaysArray = () => {
    const days = [];
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, daysInPrevMonth - i),
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i),
      });
    }
    
    // Next month days to fill the grid
    const remainingDays = 42 - days.length; // 6 weeks * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i),
      });
    }
    
    return days;
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return mockEvents.filter((event) => event.date === dateStr);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const formatTime = (time: string) => {
    return time;
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case "meeting":
        return Users;
      case "deadline":
        return Clock;
      case "review":
        return CalendarIcon;
      default:
        return CalendarIcon;
    }
  };

  const days = getDaysArray();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Calendar</h1>
          <p className="text-muted-foreground">
            View and manage your tasks and events
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Event
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Calendar */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth("prev")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-xl font-semibold">
                  {months[month]} {year}
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth("next")}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant={view === "month" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("month")}
                >
                  Month
                </Button>
                <Button
                  variant={view === "week" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("week")}
                >
                  Week
                </Button>
                <Button
                  variant={view === "day" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("day")}
                >
                  Day
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {view === "month" && (
              <div>
                {/* Week days header */}
                <div className="grid grid-cols-7 mb-2">
                  {weekDays.map((day) => (
                    <div
                      key={day}
                      className="text-center text-sm font-medium text-muted-foreground py-2"
                    >
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-px bg-muted">
                  {days.map((dayInfo, index) => {
                    const events = getEventsForDate(dayInfo.date);
                    const isSelected = selectedDate?.toDateString() === dayInfo.date.toDateString();
                    
                    return (
                      <div
                        key={index}
                        className={cn(
                          "min-h-[100px] bg-background p-2 cursor-pointer hover:bg-muted/50 transition-colors",
                          !dayInfo.isCurrentMonth && "opacity-50",
                          isToday(dayInfo.date) && "bg-primary/5",
                          isSelected && "ring-2 ring-primary"
                        )}
                        onClick={() => setSelectedDate(dayInfo.date)}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={cn(
                              "text-sm font-medium",
                              isToday(dayInfo.date) && "text-primary"
                            )}
                          >
                            {dayInfo.day}
                          </span>
                          {events.length > 0 && (
                            <Badge variant="secondary" className="h-5 px-1 text-xs">
                              {events.length}
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1">
                          {events.slice(0, 2).map((event) => (
                            <div
                              key={event.id}
                              className="text-xs p-1 rounded truncate"
                              style={{
                                backgroundColor: `${event.color}20`,
                                borderLeft: `2px solid ${event.color}`,
                              }}
                            >
                              {event.title}
                            </div>
                          ))}
                          {events.length > 2 && (
                            <p className="text-xs text-muted-foreground">
                              +{events.length - 2} more
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {view === "week" && (
              <div className="h-96 flex items-center justify-center text-muted-foreground">
                Week view coming soon...
              </div>
            )}
            
            {view === "day" && (
              <div className="h-96 flex items-center justify-center text-muted-foreground">
                Day view coming soon...
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Events Sidebar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockEvents.slice(0, 5).map((event) => {
              const Icon = getEventTypeIcon(event.type);
              return (
                <div key={event.id} className="space-y-2">
                  <div className="flex items-start space-x-3">
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${event.color}20` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: event.color }} />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{event.title}</p>
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <span>{event.date}</span>
                        <span>•</span>
                        <span>{event.time}</span>
                      </div>
                      {event.priority && (
                        <Badge
                          variant={event.priority === "high" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {event.priority}
                        </Badge>
                      )}
                      {event.attendees && (
                        <div className="flex -space-x-2 mt-2">
                          {event.attendees.slice(0, 3).map((attendee, i) => (
                            <Avatar key={i} className="h-6 w-6 border-2 border-background">
                              <AvatarImage src={attendee.avatar} />
                              <AvatarFallback className="text-xs">
                                {attendee.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}