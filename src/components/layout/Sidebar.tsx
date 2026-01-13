import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  Package, 
  FolderOpen, 
  FileText, 
  Shield, 
  Calendar, 
  Wrench, 
  BarChart3, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Bell,
  MapPin,
  ShoppingCart,
  CreditCard,
  CalendarDays,
  Cable,
  Zap,
  Repeat
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isDark: boolean;
  onThemeToggle: () => void;
}

const navigation = [
  { id: 'dashboard', name: 'Dashboard', icon: Home },
  { id: 'products', name: 'Products', icon: Package },
  { id: 'accessories', name: 'Accessories', icon: Cable },
  { id: 'digital-products', name: 'Digital Products', icon: Zap },
  { id: 'categories', name: 'Categories', icon: FolderOpen },
  { id: 'documents', name: 'Documents', icon: FileText },
  { id: 'warranties', name: 'Warranties', icon: Shield },
  { id: 'amcs', name: 'AMCs', icon: Calendar },
  { id: 'services', name: 'Service History', icon: Wrench },
  { id: 'reports', name: 'Reports', icon: BarChart3 },
];

const additionalFeatures = [
  { id: 'subscriptions', name: 'Subscriptions', icon: Repeat, badge: 5 },
  { id: 'notifications', name: 'Notifications', icon: Bell, badge: 3 },
  { id: 'locations', name: 'Locations', icon: MapPin },
  { id: 'planning', name: 'Purchase Planning', icon: ShoppingCart },
  { id: 'insurance', name: 'Insurance', icon: CreditCard },
  { id: 'calendar', name: 'Calendar', icon: CalendarDays },
  { id: 'settings', name: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, onTabChange, isDark, onThemeToggle }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={cn(
      "bg-card border-r border-border transition-all duration-300 flex flex-col",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <h1 className="text-xl font-bold text-foreground">HouseholdDoc Hub</h1>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1 px-2 py-4">
        <nav className="space-y-1">
          {!collapsed && (
            <div className="px-3 py-2">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Core Features
              </h2>
            </div>
          )}
          {navigation.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 h-10",
                collapsed && "justify-center px-2"
              )}
              onClick={() => onTabChange(item.id)}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </Button>
          ))}
          
          {!collapsed && (
            <div className="px-3 py-2 mt-6">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Additional Features
              </h2>
            </div>
          )}
          {additionalFeatures.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 h-10",
                collapsed && "justify-center px-2"
              )}
              onClick={() => onTabChange(item.id)}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {!collapsed && (
                <div className="flex items-center justify-between w-full">
                  <span>{item.name}</span>
                  {item.badge && (
                    <Badge variant="destructive" className="h-5 w-5 p-0 text-xs flex items-center justify-center">
                      {item.badge}
                    </Badge>
                  )}
                </div>
              )}
              {collapsed && item.badge && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center">
                  {item.badge}
                </Badge>
              )}
            </Button>
          ))}
        </nav>
      </ScrollArea>
      
      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-10",
            collapsed && "justify-center px-2"
          )}
          onClick={onThemeToggle}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {!collapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
        </Button>
      </div>
    </div>
  );
}