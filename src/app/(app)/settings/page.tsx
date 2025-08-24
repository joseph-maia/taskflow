"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Mail,
  Shield,
  Bell,
  Palette,
  Globe,
  Key,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Link,
  Unlink,
  Settings as SettingsIcon,
  Chrome,
  Smartphone,
  Monitor,
} from "lucide-react";
import { toast } from "sonner";

// Mock data
const mockEmailAccounts = [
  {
    id: "1",
    provider: "GMAIL",
    email: "user@gmail.com",
    displayName: "Personal Gmail",
    isDefault: true,
    syncEnabled: true,
    lastSyncAt: "2024-12-26T10:30:00",
  },
  {
    id: "2",
    provider: "OUTLOOK",
    email: "user@outlook.com",
    displayName: "Work Outlook",
    isDefault: false,
    syncEnabled: true,
    lastSyncAt: "2024-12-26T09:15:00",
  },
];

const providerConfig = {
  GMAIL: {
    name: "Gmail",
    icon: "📧",
    color: "#EA4335",
    authUrl: "/api/auth/google",
  },
  OUTLOOK: {
    name: "Outlook",
    icon: "📨",
    color: "#0078D4",
    authUrl: "/api/auth/microsoft",
  },
  YAHOO: {
    name: "Yahoo Mail",
    icon: "📮",
    color: "#6001D2",
    authUrl: "/api/auth/yahoo",
  },
  ICLOUD: {
    name: "iCloud Mail",
    icon: "☁️",
    color: "#000000",
    authUrl: "/api/auth/apple",
  },
  CUSTOM: {
    name: "Custom IMAP/SMTP",
    icon: "⚙️",
    color: "#6B7280",
    authUrl: null,
  },
};

export default function SettingsPage() {
  const [emailAccounts, setEmailAccounts] = useState(mockEmailAccounts);
  const [isAddingEmail, setIsAddingEmail] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [customEmail, setCustomEmail] = useState({
    email: "",
    password: "",
    imapHost: "",
    imapPort: "993",
    smtpHost: "",
    smtpPort: "587",
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    taskAssigned: true,
    taskDue: true,
    taskCommented: true,
    teamInvite: true,
    weeklyReport: false,
  });

  const handleConnectEmail = async (provider: string) => {
    if (provider === "CUSTOM") {
      // Handle custom IMAP/SMTP setup
      toast.info("Custom email setup dialog would open here");
      return;
    }

    const config = providerConfig[provider as keyof typeof providerConfig];
    if (config.authUrl) {
      // In a real app, this would redirect to OAuth flow
      toast.success(`Connecting to ${config.name}...`);
      
      // Mock adding an account
      setTimeout(() => {
        const newAccount = {
          id: String(emailAccounts.length + 1),
          provider,
          email: `user@${provider.toLowerCase()}.com`,
          displayName: `${config.name} Account`,
          isDefault: emailAccounts.length === 0,
          syncEnabled: true,
          lastSyncAt: new Date().toISOString(),
        };
        setEmailAccounts([...emailAccounts, newAccount]);
        toast.success(`${config.name} account connected successfully!`);
        setIsAddingEmail(false);
      }, 2000);
    }
  };

  const handleDisconnectEmail = (accountId: string) => {
    setEmailAccounts(emailAccounts.filter(acc => acc.id !== accountId));
    toast.success("Email account disconnected");
  };

  const handleSetDefault = (accountId: string) => {
    setEmailAccounts(
      emailAccounts.map(acc => ({
        ...acc,
        isDefault: acc.id === accountId,
      }))
    );
    toast.success("Default email account updated");
  };

  const handleSyncToggle = (accountId: string, enabled: boolean) => {
    setEmailAccounts(
      emailAccounts.map(acc =>
        acc.id === accountId ? { ...acc, syncEnabled: enabled } : acc
      )
    );
    toast.success(enabled ? "Email sync enabled" : "Email sync disabled");
  };

  const handleSyncNow = (accountId: string) => {
    toast.info("Syncing emails...");
    setTimeout(() => {
      setEmailAccounts(
        emailAccounts.map(acc =>
          acc.id === accountId
            ? { ...acc, lastSyncAt: new Date().toISOString() }
            : acc
        )
      );
      toast.success("Email sync completed!");
    }, 2000);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <Tabs defaultValue="email" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-fit">
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="h-4 w-4 mr-2" />
            Email
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Palette className="h-4 w-4 mr-2" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information and profile picture
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src="/avatar.jpg" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button variant="outline">Change Avatar</Button>
                  <p className="text-sm text-muted-foreground">
                    JPG, PNG or GIF. Max 2MB.
                  </p>
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" defaultValue="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="john@example.com" disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select defaultValue="utc-5">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc-8">Pacific Time (UTC-8)</SelectItem>
                      <SelectItem value="utc-5">Eastern Time (UTC-5)</SelectItem>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="utc+1">Central European Time (UTC+1)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Tab */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Email Accounts</CardTitle>
                  <CardDescription>
                    Connect your email accounts to send and receive emails directly from TaskFlow
                  </CardDescription>
                </div>
                <Dialog open={isAddingEmail} onOpenChange={setIsAddingEmail}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Email Account
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Connect Email Account</DialogTitle>
                      <DialogDescription>
                        Choose your email provider to connect your account
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                      {Object.entries(providerConfig).map(([key, config]) => (
                        <Button
                          key={key}
                          variant="outline"
                          className="h-auto p-4 justify-start"
                          onClick={() => handleConnectEmail(key)}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-2xl">{config.icon}</span>
                            <div className="text-left">
                              <p className="font-medium">{config.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {key === "CUSTOM" 
                                  ? "Configure IMAP/SMTP" 
                                  : `Connect with ${config.name}`}
                              </p>
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {emailAccounts.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No email accounts connected</h3>
                  <p className="text-muted-foreground mb-4">
                    Connect your email accounts to manage emails within TaskFlow
                  </p>
                  <Button onClick={() => setIsAddingEmail(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Connect Your First Email
                  </Button>
                </div>
              ) : (
                emailAccounts.map((account) => {
                  const config = providerConfig[account.provider as keyof typeof providerConfig];
                  return (
                    <Card key={account.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div 
                              className="h-12 w-12 rounded-lg flex items-center justify-center text-2xl"
                              style={{ backgroundColor: `${config.color}20` }}
                            >
                              {config.icon}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <p className="font-medium">{account.displayName || account.email}</p>
                                {account.isDefault && (
                                  <Badge variant="secondary">Default</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{account.email}</p>
                              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                <span className="flex items-center">
                                  {account.syncEnabled ? (
                                    <>
                                      <CheckCircle className="h-3 w-3 mr-1 text-green-600" />
                                      Sync enabled
                                    </>
                                  ) : (
                                    <>
                                      <AlertCircle className="h-3 w-3 mr-1 text-orange-600" />
                                      Sync disabled
                                    </>
                                  )}
                                </span>
                                <span>
                                  Last synced: {new Date(account.lastSyncAt).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSyncNow(account.id)}
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetDefault(account.id)}
                              disabled={account.isDefault}
                            >
                              Set Default
                            </Button>
                            <Switch
                              checked={account.syncEnabled}
                              onCheckedChange={(checked) => handleSyncToggle(account.id, checked)}
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDisconnectEmail(account.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
              
              {/* Email Sync Settings */}
              {emailAccounts.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Sync Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Auto-sync emails</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically sync emails every 5 minutes
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Sync attachments</Label>
                        <p className="text-sm text-muted-foreground">
                          Download and sync email attachments
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Create tasks from emails</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically create tasks from starred emails
                        </p>
                      </div>
                      <Switch />
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose how and when you want to be notified
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.email}
                    onCheckedChange={(checked) => 
                      setNotifications({...notifications, email: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive browser push notifications
                    </p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) => 
                      setNotifications({...notifications, push: checked})
                    }
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Notification Types</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Task Assigned</Label>
                    <Switch
                      checked={notifications.taskAssigned}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, taskAssigned: checked})
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Task Due Soon</Label>
                    <Switch
                      checked={notifications.taskDue}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, taskDue: checked})
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Task Commented</Label>
                    <Switch
                      checked={notifications.taskCommented}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, taskCommented: checked})
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Team Invitations</Label>
                    <Switch
                      checked={notifications.teamInvite}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, teamInvite: checked})
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Weekly Report</Label>
                    <Switch
                      checked={notifications.weeklyReport}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, weeklyReport: checked})
                      }
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage your account security and authentication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Button variant="outline">Enable</Button>
                </div>
                <Separator />
                <div>
                  <Label>Change Password</Label>
                  <div className="mt-2 space-y-2">
                    <Input type="password" placeholder="Current password" />
                    <Input type="password" placeholder="New password" />
                    <Input type="password" placeholder="Confirm new password" />
                    <Button>Update Password</Button>
                  </div>
                </div>
                <Separator />
                <div>
                  <Label>Active Sessions</Label>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage your active sessions on different devices
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Chrome className="h-5 w-5" />
                        <div>
                          <p className="text-sm font-medium">Chrome on MacOS</p>
                          <p className="text-xs text-muted-foreground">Current session</p>
                        </div>
                      </div>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Smartphone className="h-5 w-5" />
                        <div>
                          <p className="text-sm font-medium">TaskFlow Mobile</p>
                          <p className="text-xs text-muted-foreground">Last active 2 hours ago</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Revoke</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Preferences</CardTitle>
              <CardDescription>
                Customize your TaskFlow experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date Format</Label>
                  <Select defaultValue="mdy">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Week Starts On</Label>
                  <Select defaultValue="monday">
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sunday">Sunday</SelectItem>
                      <SelectItem value="monday">Monday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}