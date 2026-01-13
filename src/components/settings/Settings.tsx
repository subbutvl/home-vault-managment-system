import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { defaultUserSettings } from '@/lib/settingsData';
import { UserSettings } from '@/types';
import { 
  User, 
  Bell, 
  Database, 
  Palette, 
  Download, 
  Upload, 
  Trash2, 
  Settings as SettingsIcon,
  Shield,
  Globe,
  Smartphone
} from 'lucide-react';

export function Settings() {
  const [settings, setSettings] = useState<UserSettings>(defaultUserSettings);
  const [isLoading, setIsLoading] = useState(false);

  const handleSettingsChange = (key: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      setIsLoading(false);
      // Trigger a page reload to apply currency changes throughout the app
      window.location.reload();
    }, 1000);
  };

  const handleExportData = () => {
    const data = {
      settings,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `household-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.settings) {
            setSettings(data.settings);
          }
        } catch (error) {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your application preferences and data</p>
        </div>
        <Button onClick={handleSaveSettings} disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Data
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>Manage your personal and household information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    value={settings.name}
                    onChange={(e) => handleSettingsChange('name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleSettingsChange('email', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="household">Household Name</Label>
                <Input 
                  id="household" 
                  value={settings.householdName}
                  onChange={(e) => handleSettingsChange('householdName', e.target.value)}
                />
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select 
                    value={settings.defaultCurrency}
                    onValueChange={(value) => handleSettingsChange('defaultCurrency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR (₹) - Indian Rupee</SelectItem>
                      <SelectItem value="USD">USD ($) - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR (€) - Euro</SelectItem>
                      <SelectItem value="GBP">GBP (£) - British Pound</SelectItem>
                      <SelectItem value="JPY">JPY (¥) - Japanese Yen</SelectItem>
                      <SelectItem value="CAD">CAD (C$) - Canadian Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Changes will apply after saving settings
                  </p>
                </div>
                <div>
                  <Label htmlFor="dateFormat">Date Format</Label>
                  <Select 
                    value={settings.dateFormat}
                    onValueChange={(value) => handleSettingsChange('dateFormat', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Currency Preview */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <Label className="text-sm font-medium">Currency Preview</Label>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Sample Amount:</span>
                    <span className="font-mono">
                      {settings.defaultCurrency === 'INR' ? '₹1,25,000' :
                       settings.defaultCurrency === 'USD' ? '$1,500' :
                       settings.defaultCurrency === 'EUR' ? '€1,275' :
                       settings.defaultCurrency === 'GBP' ? '£1,095' :
                       settings.defaultCurrency === 'JPY' ? '¥165,000' :
                       settings.defaultCurrency === 'CAD' ? 'C$1,875' : '₹1,25,000'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Large Amount:</span>
                    <span className="font-mono">
                      {settings.defaultCurrency === 'INR' ? '₹12.5L' :
                       settings.defaultCurrency === 'USD' ? '$150,000' :
                       settings.defaultCurrency === 'EUR' ? '€127,500' :
                       settings.defaultCurrency === 'GBP' ? '£109,500' :
                       settings.defaultCurrency === 'JPY' ? '¥16,500,000' :
                       settings.defaultCurrency === 'CAD' ? 'C$187,500' : '₹12.5L'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Control how and when you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="reminderDays">Reminder Days Before Expiration</Label>
                <Select 
                  value={settings.reminderDays.toString()}
                  onValueChange={(value) => handleSettingsChange('reminderDays', parseInt(value))}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="14">14 days</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Globe className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                    </div>
                  </div>
                  <Switch 
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => handleSettingsChange('emailNotifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                    </div>
                  </div>
                  <Switch 
                    checked={settings.pushNotifications}
                    onCheckedChange={(checked) => handleSettingsChange('pushNotifications', checked)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Notification Types</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Badge variant="secondary" className="justify-center py-2">Warranty Expiration</Badge>
                  <Badge variant="secondary" className="justify-center py-2">AMC Renewal</Badge>
                  <Badge variant="secondary" className="justify-center py-2">Service Reminders</Badge>
                  <Badge variant="secondary" className="justify-center py-2">Budget Alerts</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Data
                </CardTitle>
                <CardDescription>Download your data for backup or transfer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Complete Inventory</span>
                    <Button variant="outline" size="sm" onClick={handleExportData}>
                      Export JSON
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Product List (CSV)</span>
                    <Button variant="outline" size="sm">
                      Export CSV
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Service History</span>
                    <Button variant="outline" size="sm">
                      Export PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Data
                </CardTitle>
                <CardDescription>Restore data from a backup file</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="import-file">Select Backup File</Label>
                  <Input 
                    id="import-file" 
                    type="file" 
                    accept=".json"
                    onChange={handleImportData}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Supports JSON backup files
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Auto Backup
                </CardTitle>
                <CardDescription>Automatically backup your data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Auto Backup</Label>
                    <p className="text-sm text-muted-foreground">Daily automatic backups to cloud</p>
                  </div>
                  <Switch 
                    checked={settings.autoBackup}
                    onCheckedChange={(checked) => handleSettingsChange('autoBackup', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5 text-red-600" />
                  Danger Zone
                </CardTitle>
                <CardDescription>Irreversible data operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="destructive" className="w-full">
                  Clear All Data
                </Button>
                <p className="text-xs text-muted-foreground">
                  This will permanently delete all your data. This action cannot be undone.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance Settings
              </CardTitle>
              <CardDescription>Customize the look and feel of the application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="theme">Theme Preference</Label>
                <Select 
                  value={settings.theme}
                  onValueChange={(value) => handleSettingsChange('theme', value)}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Choose your preferred theme or follow system settings
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-4">
                <div className="border rounded-lg p-4 bg-background">
                  <div className="space-y-2">
                    <div className="h-3 bg-primary rounded w-1/2"></div>
                    <div className="h-2 bg-muted rounded w-3/4"></div>
                    <div className="h-2 bg-muted rounded w-1/2"></div>
                  </div>
                  <p className="text-xs mt-2 text-center">Light Theme</p>
                </div>
                <div className="border rounded-lg p-4 bg-gray-900 text-white">
                  <div className="space-y-2">
                    <div className="h-3 bg-blue-400 rounded w-1/2"></div>
                    <div className="h-2 bg-gray-600 rounded w-3/4"></div>
                    <div className="h-2 bg-gray-600 rounded w-1/2"></div>
                  </div>
                  <p className="text-xs mt-2 text-center">Dark Theme</p>
                </div>
                <div className="border rounded-lg p-4 bg-gradient-to-br from-background to-muted">
                  <div className="space-y-2">
                    <div className="h-3 bg-primary rounded w-1/2"></div>
                    <div className="h-2 bg-muted-foreground/30 rounded w-3/4"></div>
                    <div className="h-2 bg-muted-foreground/30 rounded w-1/2"></div>
                  </div>
                  <p className="text-xs mt-2 text-center">Auto</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Privacy
              </CardTitle>
              <CardDescription>Manage your account security and privacy settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" />
                </div>
                <div>
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" />
                </div>
                <div>
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" />
                </div>
                <Button>Update Password</Button>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                  </div>
                  <Button variant="outline">Enable 2FA</Button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Login Activity</Label>
                    <p className="text-sm text-muted-foreground">View recent login activity</p>
                  </div>
                  <Button variant="outline">View Activity</Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Data Privacy</Label>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Your data is stored locally and encrypted</p>
                  <p>• We don't share your information with third parties</p>
                  <p>• You can export or delete your data at any time</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}