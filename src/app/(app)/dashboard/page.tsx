import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  CheckSquare,
  Clock,
  Users,
  TrendingUp,
  Plus,
  Calendar,
  ArrowRight,
  Activity,
  Timer,
  Target
} from "lucide-react";

const stats = [
  {
    title: "Total Tasks",
    value: "24",
    change: "+12%",
    changeType: "positive" as const,
    icon: CheckSquare,
  },
  {
    title: "In Progress",
    value: "8",
    change: "+2",
    changeType: "positive" as const,
    icon: Clock,
  },
  {
    title: "Team Members",
    value: "12",
    change: "+3",
    changeType: "positive" as const,
    icon: Users,
  },
  {
    title: "Productivity",
    value: "94%",
    change: "+5%",
    changeType: "positive" as const,
    icon: TrendingUp,
  },
];

const recentTasks = [
  {
    id: 1,
    title: "Design new landing page",
    project: "Website Redesign",
    priority: "High",
    dueDate: "Today",
    assignee: {
      name: "Sarah Johnson",
      avatar: "/avatars/sarah.jpg",
    },
    status: "In Progress",
  },
  {
    id: 2,
    title: "API integration testing",
    project: "Mobile App",
    priority: "Medium",
    dueDate: "Tomorrow",
    assignee: {
      name: "Mike Chen",
      avatar: "/avatars/mike.jpg",
    },
    status: "Review",
  },
  {
    id: 3,
    title: "User authentication flow",
    project: "Dashboard",
    priority: "High",
    dueDate: "Dec 28",
    assignee: {
      name: "Emily Davis",
      avatar: "/avatars/emily.jpg",
    },
    status: "To Do",
  },
  {
    id: 4,
    title: "Database optimization",
    project: "Backend",
    priority: "Low",
    dueDate: "Dec 30",
    assignee: {
      name: "Alex Wilson",
      avatar: "/avatars/alex.jpg",
    },
    status: "Done",
  },
];

const upcomingDeadlines = [
  { task: "Q4 Report Submission", date: "Dec 28", priority: "High" },
  { task: "Client Presentation", date: "Dec 29", priority: "Medium" },
  { task: "Team Meeting", date: "Jan 2", priority: "Low" },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'done': return 'default';
      case 'in progress': return 'default';
      case 'review': return 'secondary';
      case 'to do': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {session?.user?.name || 'User'}!</h1>
          <p className="text-muted-foreground">
            Here's what's happening with your projects today.
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}>
                    {stat.change}
                  </span>
                  {' '}from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Tasks */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Tasks</CardTitle>
                <CardDescription>Your latest task activities</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center space-x-4 p-3 rounded-lg border">
                  <div className="flex-1 space-y-1">
                    <h4 className="font-medium">{task.title}</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <span>{task.project}</span>
                      <span>•</span>
                      <span>Due {task.dueDate}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getPriorityColor(task.priority) as any}>
                      {task.priority}
                    </Badge>
                    <Badge variant={getStatusColor(task.status) as any}>
                      {task.status}
                    </Badge>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={task.assignee.avatar} />
                    <AvatarFallback>
                      {task.assignee.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Calendar className="h-4 w-4" />
                Schedule Meeting
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Activity className="h-4 w-4" />
                View Reports
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Timer className="h-4 w-4" />
                Time Tracking
              </Button>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Upcoming Deadlines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingDeadlines.map((deadline, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{deadline.task}</p>
                      <p className="text-xs text-muted-foreground">{deadline.date}</p>
                    </div>
                    <Badge variant={getPriorityColor(deadline.priority) as any} className="text-xs">
                      {deadline.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Team Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Team Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span>Sarah completed "Design review"</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Mike started "API testing"</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-orange-500" />
                  <span>Emily commented on "User flow"</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-purple-500" />
                  <span>Alex updated "Database schema"</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}