"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
  Mail,
  Send,
  Reply,
  ReplyAll,
  Forward,
  Archive,
  Trash2,
  Star,
  MoreHorizontal,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Paperclip,
  Calendar,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Mock data
const mockEmails = [
  {
    id: "1",
    from: "sarah.johnson@example.com",
    fromName: "Sarah Johnson",
    avatar: "/avatars/sarah.jpg",
    subject: "Sprint Planning Meeting - Tomorrow 10 AM",
    preview: "Hi team, just wanted to confirm our sprint planning meeting tomorrow at 10 AM. Please review the backlog items...",
    body: "Hi team,\n\nJust wanted to confirm our sprint planning meeting tomorrow at 10 AM. Please review the backlog items before the meeting.\n\nAgenda:\n1. Review previous sprint\n2. Plan next sprint\n3. Assign tasks\n\nThanks!\nSarah",
    date: "2024-12-26T09:30:00",
    isRead: false,
    isStarred: true,
    hasAttachments: true,
    labels: ["work", "meeting"],
    thread: "thread-1",
  },
  {
    id: "2",
    from: "notifications@github.com",
    fromName: "GitHub",
    avatar: null,
    subject: "Pull Request #234 has been merged",
    preview: "Your pull request 'Fix navigation bug' has been successfully merged into main branch...",
    body: "Your pull request 'Fix navigation bug' has been successfully merged into main branch by mike.chen@example.com.\n\nChanges:\n- Fixed navigation bug in mobile view\n- Updated tests\n- Updated documentation\n\nView the merged changes: https://github.com/...",
    date: "2024-12-26T08:15:00",
    isRead: true,
    isStarred: false,
    hasAttachments: false,
    labels: ["github", "development"],
    thread: "thread-2",
  },
  {
    id: "3",
    from: "mike.chen@example.com",
    fromName: "Mike Chen",
    avatar: "/avatars/mike.jpg",
    subject: "API Documentation Review",
    preview: "Could you please review the updated API documentation? I've made several changes based on our discussion...",
    body: "Hi,\n\nCould you please review the updated API documentation? I've made several changes based on our discussion yesterday.\n\nKey updates:\n- Added authentication examples\n- Updated error codes\n- Added rate limiting info\n\nThe docs are available at: https://api-docs.example.com\n\nThanks,\nMike",
    date: "2024-12-26T07:45:00",
    isRead: true,
    isStarred: false,
    hasAttachments: true,
    labels: ["work", "review"],
    thread: "thread-3",
  },
  {
    id: "4",
    from: "noreply@taskflow.com",
    fromName: "TaskFlow",
    avatar: null,
    subject: "Weekly Progress Report - Team Performance",
    preview: "Your team completed 87% of planned tasks this week. Here's your detailed report...",
    body: "Weekly Team Report\n\nTasks Completed: 23/26 (87%)\nTime Logged: 156 hours\nTop Performer: Emily Davis (8 tasks)\n\nUpcoming Deadlines:\n- Project Alpha: Dec 28\n- Client Demo: Dec 29\n\nGreat work this week!\n\nBest regards,\nTaskFlow Team",
    date: "2024-12-25T17:00:00",
    isRead: false,
    isStarred: false,
    hasAttachments: false,
    labels: ["report", "team"],
    thread: "thread-4",
  },
];

const folders = [
  { id: "inbox", name: "Inbox", count: 4, icon: Mail },
  { id: "starred", name: "Starred", count: 1, icon: Star },
  { id: "sent", name: "Sent", count: 12, icon: Send },
  { id: "archived", name: "Archived", count: 45, icon: Archive },
  { id: "trash", name: "Trash", count: 3, icon: Trash2 },
];

export default function EmailsPage() {
  const [emails, setEmails] = useState(mockEmails);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [selectedFolder, setSelectedFolder] = useState("inbox");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [isComposing, setIsComposing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [composeForm, setComposeForm] = useState({
    to: "",
    cc: "",
    bcc: "",
    subject: "",
    body: "",
  });

  const filteredEmails = emails.filter((email) => {
    if (searchQuery) {
      return (
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.fromName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.preview.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  const handleEmailSelect = (emailId: string) => {
    if (selectedEmail === emailId) {
      setSelectedEmail(null);
    } else {
      setSelectedEmail(emailId);
      // Mark as read
      setEmails(emails.map(email => 
        email.id === emailId ? { ...email, isRead: true } : email
      ));
    }
  };

  const handleStarEmail = (emailId: string) => {
    setEmails(emails.map(email =>
      email.id === emailId ? { ...email, isStarred: !email.isStarred } : email
    ));
    toast.success("Email starred");
  };

  const handleDeleteEmail = (emailId: string) => {
    setEmails(emails.filter(email => email.id !== emailId));
    if (selectedEmail === emailId) {
      setSelectedEmail(null);
    }
    toast.success("Email moved to trash");
  };

  const handleArchiveEmail = (emailId: string) => {
    setEmails(emails.filter(email => email.id !== emailId));
    if (selectedEmail === emailId) {
      setSelectedEmail(null);
    }
    toast.success("Email archived");
  };

  const handleSendEmail = () => {
    if (!composeForm.to || !composeForm.subject) {
      toast.error("Please fill in recipient and subject");
      return;
    }
    
    toast.success("Email sent successfully!");
    setIsComposing(false);
    setComposeForm({ to: "", cc: "", bcc: "", subject: "", body: "" });
  };

  const selectedEmailData = selectedEmail ? emails.find(e => e.id === selectedEmail) : null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r bg-muted/20">
        <div className="p-4 border-b">
          <Dialog open={isComposing} onOpenChange={setIsComposing}>
            <DialogTrigger asChild>
              <Button className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Compose
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Compose Email</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Input
                    placeholder="To"
                    value={composeForm.to}
                    onChange={(e) => setComposeForm({...composeForm, to: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="CC"
                      value={composeForm.cc}
                      onChange={(e) => setComposeForm({...composeForm, cc: e.target.value})}
                    />
                    <Input
                      placeholder="BCC"
                      value={composeForm.bcc}
                      onChange={(e) => setComposeForm({...composeForm, bcc: e.target.value})}
                    />
                  </div>
                  <Input
                    placeholder="Subject"
                    value={composeForm.subject}
                    onChange={(e) => setComposeForm({...composeForm, subject: e.target.value})}
                  />
                  <Textarea
                    placeholder="Write your email..."
                    rows={12}
                    value={composeForm.body}
                    onChange={(e) => setComposeForm({...composeForm, body: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Calendar className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" onClick={() => setIsComposing(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSendEmail}>
                      <Send className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                  </div>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="p-4">
          <nav className="space-y-2">
            {folders.map((folder) => {
              const Icon = folder.icon;
              return (
                <button
                  key={folder.id}
                  onClick={() => setSelectedFolder(folder.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors",
                    selectedFolder === folder.id
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="h-4 w-4" />
                    <span>{folder.name}</span>
                  </div>
                  {folder.count > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {folder.count}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Email List */}
      <div className="w-1/3 border-r bg-background">
        <div className="p-4 border-b space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {folders.find(f => f.id === selectedFolder)?.name}
            </h2>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search emails..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-y-auto">
          {filteredEmails.length === 0 ? (
            <div className="p-8 text-center">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No emails found</p>
            </div>
          ) : (
            filteredEmails.map((email) => (
              <div
                key={email.id}
                onClick={() => handleEmailSelect(email.id)}
                className={cn(
                  "p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors",
                  selectedEmail === email.id && "bg-muted",
                  !email.isRead && "bg-blue-50 dark:bg-blue-950/20"
                )}
              >
                <div className="flex items-start space-x-3">
                  <Checkbox
                    checked={selectedEmails.includes(email.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedEmails([...selectedEmails, email.id]);
                      } else {
                        setSelectedEmails(selectedEmails.filter(id => id !== email.id));
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={email.avatar || ""} />
                    <AvatarFallback>
                      {email.fromName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className={cn(
                        "text-sm truncate",
                        !email.isRead && "font-semibold"
                      )}>
                        {email.fromName}
                      </p>
                      <div className="flex items-center space-x-1">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(email.date)}
                        </span>
                        {email.isStarred && (
                          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                        )}
                        {email.hasAttachments && (
                          <Paperclip className="h-3 w-3 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                    <p className={cn(
                      "text-sm truncate mb-1",
                      !email.isRead && "font-medium"
                    )}>
                      {email.subject}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {email.preview}
                    </p>
                    {email.labels.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {email.labels.map((label) => (
                          <Badge key={label} variant="outline" className="text-xs px-1 py-0">
                            {label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Email Content */}
      <div className="flex-1 bg-background">
        {selectedEmailData ? (
          <div className="h-full flex flex-col">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedEmail(null)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <h1 className="text-xl font-semibold">{selectedEmailData.subject}</h1>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStarEmail(selectedEmailData.id)}
                  >
                    <Star className={cn(
                      "h-4 w-4",
                      selectedEmailData.isStarred 
                        ? "text-yellow-500 fill-yellow-500" 
                        : "text-muted-foreground"
                    )} />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleArchiveEmail(selectedEmailData.id)}>
                        <Archive className="mr-2 h-4 w-4" />
                        Archive
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Reply className="mr-2 h-4 w-4" />
                        Reply
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Forward className="mr-2 h-4 w-4" />
                        Forward
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDeleteEmail(selectedEmailData.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarImage src={selectedEmailData.avatar || ""} />
                  <AvatarFallback>
                    {selectedEmailData.fromName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedEmailData.fromName}</p>
                  <p className="text-sm text-muted-foreground">{selectedEmailData.from}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(selectedEmailData.date).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap font-sans">
                  {selectedEmailData.body}
                </pre>
              </div>
            </div>
            
            <div className="p-6 border-t bg-muted/20">
              <div className="flex items-center space-x-2">
                <Button>
                  <Reply className="h-4 w-4 mr-2" />
                  Reply
                </Button>
                <Button variant="outline">
                  <ReplyAll className="h-4 w-4 mr-2" />
                  Reply All
                </Button>
                <Button variant="outline">
                  <Forward className="h-4 w-4 mr-2" />
                  Forward
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Select an email to view its content</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}