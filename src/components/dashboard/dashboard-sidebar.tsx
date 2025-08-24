"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  LayoutDashboard,
  Kanban,
  CheckSquare,
  Users,
  BarChart3,
  Calendar,
  Settings,
  FolderOpen,
  Clock,
  Archive,
  Mail
} from "lucide-react";

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Projects",
    href: "/projects",
    icon: FolderOpen,
    badge: "3",
  },
  {
    title: "My Tasks",
    href: "/tasks",
    icon: CheckSquare,
    badge: "12",
  },
  {
    title: "Board",
    href: "/board",
    icon: Kanban,
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: Calendar,
  },
  {
    title: "Emails",
    href: "/emails",
    icon: Mail,
    badge: "4",
  },
  {
    title: "Time Tracking",
    href: "/time",
    icon: Clock,
  },
  {
    title: "Team",
    href: "/teams",
    icon: Users,
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    title: "Archive",
    href: "/archive",
    icon: Archive,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r bg-background flex flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <Sparkles className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold">TaskFlow</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 p-4">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-10",
                  isActive && "bg-primary/10 text-primary hover:bg-primary/10"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1 text-left">{item.title}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-auto">
                    {item.badge}
                  </Badge>
                )}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade Card */}
      <div className="p-4 border-t">
        <div className="rounded-lg bg-primary/10 p-4 space-y-2">
          <h4 className="text-sm font-medium">Upgrade to Pro</h4>
          <p className="text-xs text-muted-foreground">
            Unlock unlimited projects and advanced features.
          </p>
          <Button size="sm" className="w-full">
            Upgrade Now
          </Button>
        </div>
      </div>
    </aside>
  );
}