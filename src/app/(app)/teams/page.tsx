"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  MoreHorizontal,
  Users,
  Settings,
  Mail,
  UserPlus,
  Shield,
  Crown,
  UserCheck,
  Building,
  Briefcase,
  LogOut,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

// Types
type Role = "OWNER" | "ADMIN" | "MEMBER" | "GUEST";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: Role;
  joinedAt: string;
}

interface Team {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  members: TeamMember[];
  projects: number;
  createdAt: string;
}

// Mock data
const mockTeams: Team[] = [
  {
    id: "1",
    name: "Design Team",
    description: "UI/UX design and product design team",
    logo: "/teams/design.png",
    members: [
      {
        id: "1",
        name: "Sarah Johnson",
        email: "sarah@example.com",
        avatar: "/avatars/sarah.jpg",
        role: "OWNER",
        joinedAt: "2024-01-15",
      },
      {
        id: "2",
        name: "Mike Chen",
        email: "mike@example.com",
        avatar: "/avatars/mike.jpg",
        role: "ADMIN",
        joinedAt: "2024-02-20",
      },
      {
        id: "3",
        name: "Emily Davis",
        email: "emily@example.com",
        avatar: "/avatars/emily.jpg",
        role: "MEMBER",
        joinedAt: "2024-03-10",
      },
    ],
    projects: 4,
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Development Team",
    description: "Full-stack development team for web and mobile",
    logo: "/teams/dev.png",
    members: [
      {
        id: "4",
        name: "Alex Wilson",
        email: "alex@example.com",
        avatar: "/avatars/alex.jpg",
        role: "OWNER",
        joinedAt: "2024-01-20",
      },
      {
        id: "2",
        name: "Mike Chen",
        email: "mike@example.com",
        avatar: "/avatars/mike.jpg",
        role: "MEMBER",
        joinedAt: "2024-02-15",
      },
    ],
    projects: 6,
    createdAt: "2024-01-20",
  },
];

const getRoleBadgeColor = (role: Role) => {
  switch (role) {
    case "OWNER":
      return "destructive";
    case "ADMIN":
      return "default";
    case "MEMBER":
      return "secondary";
    case "GUEST":
      return "outline";
    default:
      return "outline";
  }
};

const getRoleIcon = (role: Role) => {
  switch (role) {
    case "OWNER":
      return Crown;
    case "ADMIN":
      return Shield;
    case "MEMBER":
      return UserCheck;
    case "GUEST":
      return Users;
    default:
      return Users;
  }
};

export default function TeamsPage() {
  const [teams, setTeams] = useState(mockTeams);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [newTeam, setNewTeam] = useState({
    name: "",
    description: "",
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("MEMBER");

  const handleCreateTeam = () => {
    if (!newTeam.name) {
      toast.error("Team name is required");
      return;
    }

    const team: Team = {
      id: String(teams.length + 1),
      name: newTeam.name,
      description: newTeam.description,
      members: [
        {
          id: "current-user",
          name: "You",
          email: "you@example.com",
          role: "OWNER",
          joinedAt: new Date().toISOString().split("T")[0],
        },
      ],
      projects: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };

    setTeams([...teams, team]);
    setNewTeam({ name: "", description: "" });
    setIsCreateDialogOpen(false);
    toast.success("Team created successfully!");
  };

  const handleInviteMember = () => {
    if (!inviteEmail || !selectedTeam) {
      toast.error("Email is required");
      return;
    }

    // Check if user already exists
    const existingMember = selectedTeam.members.find(
      (m) => m.email === inviteEmail
    );
    if (existingMember) {
      toast.error("User is already a member of this team");
      return;
    }

    toast.success(`Invitation sent to ${inviteEmail}`);
    setInviteEmail("");
    setIsInviteDialogOpen(false);
  };

  const handleRemoveMember = (teamId: string, memberId: string) => {
    setTeams(
      teams.map((team) => {
        if (team.id === teamId) {
          return {
            ...team,
            members: team.members.filter((m) => m.id !== memberId),
          };
        }
        return team;
      })
    );
    toast.success("Member removed from team");
  };

  const handleLeaveTeam = (teamId: string) => {
    setTeams(teams.filter((team) => team.id !== teamId));
    toast.success("You have left the team");
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Teams</h1>
          <p className="text-muted-foreground">
            Manage your teams and collaborate with members
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
              <DialogDescription>
                Create a new team to collaborate on projects
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="team-name">Team Name</Label>
                <Input
                  id="team-name"
                  placeholder="Enter team name"
                  value={newTeam.name}
                  onChange={(e) =>
                    setNewTeam({ ...newTeam, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="team-description">Description (Optional)</Label>
                <Textarea
                  id="team-description"
                  placeholder="Describe your team's purpose"
                  rows={3}
                  value={newTeam.description}
                  onChange={(e) =>
                    setNewTeam({ ...newTeam, description: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateTeam}>Create Team</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Teams Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Card key={team.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{team.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {team.members.length} members • {team.projects} projects
                    </CardDescription>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      Team Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedTeam(team);
                        setIsInviteDialogOpen(true);
                      }}
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Invite Members
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Briefcase className="mr-2 h-4 w-4" />
                      View Projects
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => handleLeaveTeam(team.id)}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Leave Team
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {team.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {team.description}
                </p>
              )}

              {/* Members */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Members</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs"
                    onClick={() => {
                      setSelectedTeam(team);
                      setIsInviteDialogOpen(true);
                    }}
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    Invite
                  </Button>
                </div>
                <div className="space-y-2">
                  {team.members.slice(0, 3).map((member) => {
                    const RoleIcon = getRoleIcon(member.role);
                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback className="text-xs">
                              {member.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {member.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={getRoleBadgeColor(member.role) as any}
                          className="text-xs px-2 py-0 h-5"
                        >
                          <RoleIcon className="h-3 w-3 mr-1" />
                          {member.role}
                        </Badge>
                      </div>
                    );
                  })}
                  {team.members.length > 3 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full h-8 text-xs"
                    >
                      View all {team.members.length} members
                    </Button>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-xs text-muted-foreground">
                  Created {team.createdAt}
                </span>
                <Button size="sm" variant="outline">
                  Open Workspace
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {teams.length === 0 && (
        <Card className="p-12">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No teams yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first team to start collaborating
            </p>
            <Button
              className="gap-2"
              onClick={() => setIsCreateDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Create Your First Team
            </Button>
          </div>
        </Card>
      )}

      {/* Invite Member Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Members</DialogTitle>
            <DialogDescription>
              Invite people to join {selectedTeam?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <div className="flex space-x-2">
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="Enter email address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      {getRoleIcon(inviteRole)({
                        className: "h-4 w-4 mr-2",
                      })}
                      {inviteRole}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setInviteRole("ADMIN")}>
                      <Shield className="mr-2 h-4 w-4" />
                      Admin
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setInviteRole("MEMBER")}>
                      <UserCheck className="mr-2 h-4 w-4" />
                      Member
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setInviteRole("GUEST")}>
                      <Users className="mr-2 h-4 w-4" />
                      Guest
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-xs text-muted-foreground">
                They'll receive an email invitation to join the team
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsInviteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleInviteMember}>
              <Mail className="mr-2 h-4 w-4" />
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}