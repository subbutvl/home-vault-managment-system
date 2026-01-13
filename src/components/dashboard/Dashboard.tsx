import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getDashboardStats, sampleProducts, sampleWarranties, sampleAMCs, sampleServiceLogs, sampleDocuments, sampleCategories } from '@/lib/data';
import { sampleNotifications, samplePlannedPurchases, sampleInsurancePolicies, sampleLocations } from '@/lib/settingsData';
import { sampleAccessories, defaultAccessoryCategories } from '@/lib/accessoriesData';
import { sampleDigitalProducts, defaultDigitalProductCategories } from '@/lib/digitalProductsData';
import { sampleSubscriptions, defaultSubscriptionCategories } from '@/lib/subscriptionData';
import { formatCurrency, getUserCurrency } from '@/lib/utils';
import { 
  Package, 
  DollarSign, 
  Shield, 
  AlertTriangle, 
  Calendar, 
  Wrench,
  FileText,
  Bell,
  MapPin,
  ShoppingCart,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle,
  Plus,
  Eye,
  Edit,
  ArrowRight,
  Home,
  Zap,
  Target,
  Activity,
  Bookmark,
  Settings,
  Cable,
  Repeat,
  RefreshCw,
  Star,
  Users,
  Smartphone,
  Laptop,
  PlayCircle
} from 'lucide-react';

export function Dashboard() {
  const [activeQuickTool, setActiveQuickTool] = useState<string | null>(null);
  const currency = getUserCurrency();
  
  const stats = getDashboardStats();
  const recentProducts = sampleProducts.slice(0, 3);
  const recentAccessories = sampleAccessories.slice(0, 3);
  const recentDigitalProducts = sampleDigitalProducts.slice(0, 3);
  const activeSubscriptions = sampleSubscriptions.filter(s => s.status === 'active');
  const expiringWarranties = sampleWarranties.filter(w => w.status === 'expiring');
  const expiringAMCs = sampleAMCs.filter(a => a.status === 'expiring');
  const recentServices = sampleServiceLogs.slice(0, 3);
  const unreadNotifications = sampleNotifications.filter(n => !n.read);
  const highPriorityPlanned = samplePlannedPurchases.filter(p => p.priority === 'high' && p.status !== 'purchased');
  const activePolicies = sampleInsurancePolicies.filter(p => p.status === 'active');
  const recentDocuments = sampleDocuments.slice(0, 3);

  // Calculate additional statistics for new features
  const totalAccessoriesValue = sampleAccessories.reduce((sum, acc) => sum + (acc.purchasePrice * acc.quantity), 0);
  const totalDigitalProductsValue = sampleDigitalProducts.reduce((sum, dp) => sum + dp.purchasePrice, 0);
  const monthlySubscriptionCost = activeSubscriptions
    .filter(s => s.billingCycle === 'monthly')
    .reduce((sum, s) => sum + s.cost, 0);
  const yearlySubscriptionCost = activeSubscriptions
    .filter(s => s.billingCycle === 'yearly')
    .reduce((sum, s) => sum + s.cost, 0);
  const totalMonthlySubscriptionCost = monthlySubscriptionCost + (yearlySubscriptionCost / 12);

  // Get subscriptions expiring in next 30 days
  const upcomingSubscriptionRenewals = activeSubscriptions.filter(s => {
    const renewalDate = new Date(s.nextBillingDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return renewalDate <= thirtyDaysFromNow;
  });

  // Calculate category distribution including all product types
  const totalInventoryValue = stats.totalValue + totalAccessoriesValue + totalDigitalProductsValue;
  const allCategoriesStats = [
    {
      name: 'Physical Products',
      count: sampleProducts.length,
      value: stats.totalValue,
      color: '#3B82F6'
    },
    {
      name: 'Accessories',
      count: sampleAccessories.length,
      value: totalAccessoriesValue,
      color: '#10B981'
    },
    {
      name: 'Digital Products',
      count: sampleDigitalProducts.length,
      value: totalDigitalProductsValue,
      color: '#8B5CF6'
    }
  ];

  const quickTools = [
    { id: 'add-product', label: 'Add Product', icon: Package, color: 'bg-blue-500' },
    { id: 'add-accessory', label: 'Add Accessory', icon: Cable, color: 'bg-green-500' },
    { id: 'add-digital', label: 'Add Digital Product', icon: Zap, color: 'bg-purple-500' },
    { id: 'add-subscription', label: 'Add Subscription', icon: Repeat, color: 'bg-pink-500' },
    { id: 'add-document', label: 'Add Document', icon: FileText, color: 'bg-orange-500' },
    { id: 'add-warranty', label: 'Add Warranty', icon: Shield, color: 'bg-indigo-500' },
    { id: 'add-service', label: 'Log Service', icon: Wrench, color: 'bg-red-500' },
    { id: 'plan-purchase', label: 'Plan Purchase', icon: ShoppingCart, color: 'bg-yellow-500' },
  ];

  const criticalAlerts = [
    ...expiringWarranties.map(w => ({
      id: `warranty-${w.id}`,
      type: 'warranty' as const,
      message: `${sampleProducts.find(p => p.id === w.productId)?.name} warranty expires soon`,
      severity: 'high' as const,
      daysLeft: Math.ceil((new Date(w.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    })),
    ...expiringAMCs.map(a => ({
      id: `amc-${a.id}`,
      type: 'amc' as const,
      message: `${sampleProducts.find(p => p.id === a.productId)?.name} AMC needs renewal`,
      severity: 'medium' as const,
      daysLeft: Math.ceil((new Date(a.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    })),
    ...upcomingSubscriptionRenewals.slice(0, 3).map(s => ({
      id: `subscription-${s.id}`,
      type: 'subscription' as const,
      message: `${s.name} subscription renews soon`,
      severity: 'medium' as const,
      daysLeft: Math.ceil((new Date(s.nextBillingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    }))
  ];

  const upcomingServices = sampleServiceLogs
    .filter(s => s.nextServiceDate && new Date(s.nextServiceDate) > new Date())
    .sort((a, b) => new Date(a.nextServiceDate!).getTime() - new Date(b.nextServiceDate!).getTime())
    .slice(0, 3);

  // Digital products expiring soon
  const expiringDigitalProducts = sampleDigitalProducts.filter(dp => {
    if (dp.licenseType !== 'subscription' || !dp.subscriptionDetails) return false;
    const renewalDate = new Date(dp.subscriptionDetails.renewalDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return renewalDate <= thirtyDaysFromNow;
  });

  return (
    <div className="w-full p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your complete household overview.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-green-600 border-green-600">
            {sampleProducts.filter(p => p.status === 'active').length + sampleAccessories.length + sampleDigitalProducts.filter(dp => dp.status === 'active').length} Active Items
          </Badge>
          <Badge variant="outline" className="text-blue-600 border-blue-600">
            {unreadNotifications.length} Notifications
          </Badge>
          <Badge variant="outline" className="text-purple-600 border-purple-600">
            {activeSubscriptions.length} Subscriptions
          </Badge>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20">
          <CardHeader>
            <CardTitle className="text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Critical Alerts ({criticalAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {criticalAlerts.slice(0, 4).map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    {alert.type === 'warranty' ? <Shield className="h-4 w-4 text-yellow-600" /> : 
                     alert.type === 'subscription' ? <Repeat className="h-4 w-4 text-purple-600" /> :
                     <Calendar className="h-4 w-4 text-orange-600" />}
                    <span className="text-sm">{alert.message}</span>
                  </div>
                  <Badge variant={alert.severity === 'high' ? 'destructive' : 'secondary'}>
                    {alert.daysLeft} days
                  </Badge>
                </div>
              ))}
              {criticalAlerts.length > 4 && (
                <Button variant="outline" size="sm" className="w-full">
                  View {criticalAlerts.length - 4} More Alerts
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-8 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">Physical items</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accessories</CardTitle>
            <Cable className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleAccessories.length}</div>
            <p className="text-xs text-muted-foreground">
              {sampleAccessories.reduce((sum, acc) => sum + acc.quantity, 0)} total units
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Digital Products</CardTitle>
            <Zap className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleDigitalProducts.length}</div>
            <p className="text-xs text-muted-foreground">
              {sampleDigitalProducts.filter(dp => dp.licenseType === 'subscription').length} subscriptions
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Repeat className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSubscriptions.length}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(totalMonthlySubscriptionCost, currency)}/month
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalInventoryValue, currency)}</div>
            <p className="text-xs text-muted-foreground">All inventory</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Warranties</CardTitle>
            <Shield className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeWarranties}</div>
            <p className="text-xs text-muted-foreground">
              {stats.expiringWarranties} expiring soon
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleDocuments.length}</div>
            <p className="text-xs text-muted-foreground">
              {sampleDocuments.filter(d => d.type === 'bill').length} bills stored
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadNotifications.length}</div>
            <p className="text-xs text-muted-foreground">Unread alerts</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Tools Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Actions
          </CardTitle>
          <CardDescription>Quickly add new items or perform common actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {quickTools.map(tool => (
              <Button
                key={tool.id}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:scale-105 transition-transform"
                onClick={() => setActiveQuickTool(tool.id)}
              >
                <div className={`p-2 rounded-lg ${tool.color} text-white`}>
                  <tool.icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium text-center">{tool.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="recent" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Recent Activity
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enhanced Inventory Distribution */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Inventory Distribution</CardTitle>
                <CardDescription>Value breakdown across all product types</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {allCategoriesStats.map(category => (
                  <div key={category.name} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium">{category.count} items</span>
                        <div className="text-xs text-muted-foreground">{formatCurrency(category.value, currency)}</div>
                      </div>
                    </div>
                    <Progress 
                      value={(category.value / totalInventoryValue) * 100} 
                      className="h-2"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Subscription Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Subscription Overview</CardTitle>
                <CardDescription>Monthly recurring costs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {formatCurrency(totalMonthlySubscriptionCost, currency)}
                  </div>
                  <p className="text-sm text-muted-foreground">Monthly Cost</p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Active:</span>
                    <span className="font-medium">{activeSubscriptions.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Renewing Soon:</span>
                    <span className="font-medium">{upcomingSubscriptionRenewals.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Categories:</span>
                    <span className="font-medium">{new Set(activeSubscriptions.map(s => s.category)).size}</span>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <h4 className="text-sm font-medium mb-2">Top Categories</h4>
                  {defaultSubscriptionCategories.slice(0, 3).map(category => {
                    const count = activeSubscriptions.filter(s => s.category === category.id).length;
                    return count > 0 ? (
                      <div key={category.id} className="flex justify-between text-xs mb-1">
                        <span>{category.name}</span>
                        <span>{count}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Overall status indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Data Integrity</span>
                    </div>
                    <Badge variant="secondary" className="text-green-600">Excellent</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">Warranty Coverage</span>
                    </div>
                    <Badge variant="secondary" className="text-blue-600">
                      {Math.round((stats.activeWarranties / stats.totalProducts) * 100)}%
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-purple-600" />
                    <span className="text-sm">Documentation</span>
                  </div>
                  <Progress value={85} className="h-2" />
                  
                  <div className="flex items-center space-x-2">
                    <Repeat className="h-4 w-4 text-pink-600" />
                    <span className="text-sm">Subscription Health</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats Grid */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <CardDescription>Key metrics at a glance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{sampleLocations.length}</div>
                    <p className="text-xs text-muted-foreground">Locations</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{activePolicies.length}</div>
                    <p className="text-xs text-muted-foreground">Insurance Policies</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{highPriorityPlanned.length}</div>
                    <p className="text-xs text-muted-foreground">Planned Purchases</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {Math.round((sampleDocuments.length / (stats.totalProducts + sampleAccessories.length + sampleDigitalProducts.length)) * 100)}%
                    </div>
                    <p className="text-xs text-muted-foreground">Documented</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* Recent Products */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Recent Products
                  </span>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.brand}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">{formatCurrency(product.purchasePrice, currency)}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Accessories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Cable className="h-5 w-5" />
                    Recent Accessories
                  </span>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentAccessories.map((accessory) => (
                  <div key={accessory.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Cable className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{accessory.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {accessory.quantity}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">{formatCurrency(accessory.purchasePrice, currency)}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Digital Products */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Recent Digital
                  </span>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentDigitalProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.licenseType}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">{formatCurrency(product.purchasePrice, currency)}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities Combined */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Service History</CardTitle>
              <CardDescription>Latest maintenance and service activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentServices.map((service) => (
                  <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Wrench className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{service.type.charAt(0).toUpperCase() + service.type.slice(1)}</p>
                        <p className="text-sm text-muted-foreground">{service.provider} • {new Date(service.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(service.cost, currency)}</p>
                      <p className="text-sm text-muted-foreground">Service Cost</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Subscription Renewals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Repeat className="h-5 w-5" />
                  Subscription Renewals
                </CardTitle>
                <CardDescription>Upcoming billing dates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingSubscriptionRenewals.slice(0, 5).map((subscription) => {
                  const daysUntil = Math.ceil((new Date(subscription.nextBillingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={subscription.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{subscription.name}</p>
                        <p className="text-sm text-muted-foreground">{subscription.provider}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={daysUntil <= 7 ? 'destructive' : 'secondary'}>
                          {daysUntil} days
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{formatCurrency(subscription.cost, currency)}</p>
                      </div>
                    </div>
                  );
                })}
                {upcomingSubscriptionRenewals.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No renewals in next 30 days</p>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Services */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Upcoming Services
                </CardTitle>
                <CardDescription>Scheduled maintenance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingServices.map((service) => {
                  const daysUntil = Math.ceil((new Date(service.nextServiceDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{sampleProducts.find(p => p.id === service.productId)?.name}</p>
                        <p className="text-sm text-muted-foreground">{service.provider}</p>
                      </div>
                      <Badge variant={daysUntil <= 7 ? 'destructive' : 'secondary'}>
                        {daysUntil} days
                      </Badge>
                    </div>
                  );
                })}
                {upcomingServices.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No services scheduled</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Expiring Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Expiring Soon
              </CardTitle>
              <CardDescription>Items requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Warranties
                  </h4>
                  <div className="space-y-2">
                    {expiringWarranties.map((warranty) => (
                      <div key={warranty.id} className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                        <p className="text-sm font-medium">{sampleProducts.find(p => p.id === warranty.productId)?.name}</p>
                        <p className="text-xs text-muted-foreground">{warranty.provider}</p>
                      </div>
                    ))}
                    {expiringWarranties.length === 0 && (
                      <p className="text-center text-muted-foreground py-2 text-sm">None expiring</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    AMCs
                  </h4>
                  <div className="space-y-2">
                    {expiringAMCs.map((amc) => (
                      <div key={amc.id} className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                        <p className="text-sm font-medium">{sampleProducts.find(p => p.id === amc.productId)?.name}</p>
                        <p className="text-xs text-muted-foreground">{amc.provider}</p>
                      </div>
                    ))}
                    {expiringAMCs.length === 0 && (
                      <p className="text-center text-muted-foreground py-2 text-sm">None due</p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Digital Products
                  </h4>
                  <div className="space-y-2">
                    {expiringDigitalProducts.map((product) => (
                      <div key={product.id} className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.vendor}</p>
                      </div>
                    ))}
                    {expiringDigitalProducts.length === 0 && (
                      <p className="text-center text-muted-foreground py-2 text-sm">None expiring</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Spending Insights */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Spending Insights</CardTitle>
                <CardDescription>Analysis of your inventory investments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalValue, currency)}</div>
                    <p className="text-sm text-muted-foreground">Physical Products</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(totalAccessoriesValue, currency)}</div>
                    <p className="text-sm text-muted-foreground">Accessories</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{formatCurrency(totalDigitalProductsValue, currency)}</div>
                    <p className="text-sm text-muted-foreground">Digital Products</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Monthly Recurring Costs</h4>
                  <div className="text-3xl font-bold text-pink-600 mb-2">
                    {formatCurrency(totalMonthlySubscriptionCost, currency)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Annual cost: {formatCurrency(totalMonthlySubscriptionCost * 12, currency)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Smart Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>Smart Recommendations</CardTitle>
                <CardDescription>AI-powered insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 text-sm">Subscription Optimization</h4>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    You could save {formatCurrency(500, currency)}/month by switching to annual billing.
                  </p>
                </div>
                
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100 text-sm">Documentation</h4>
                  <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                    85% of items documented. Add receipts for recent purchases.
                  </p>
                </div>
                
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <h4 className="font-medium text-yellow-900 dark:text-yellow-100 text-sm">Warranty Planning</h4>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                    {expiringWarranties.length} warranties need attention this month.
                  </p>
                </div>

                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <h4 className="font-medium text-purple-900 dark:text-purple-100 text-sm">Accessory Audit</h4>
                  <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                    Consider organizing accessories by compatibility.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Category Performance */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
                <CardDescription>Investment and utilization metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round((stats.activeWarranties / stats.totalProducts) * 100)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Warranty Coverage</p>
                    <Progress value={(stats.activeWarranties / stats.totalProducts) * 100} className="h-2" />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round((sampleDocuments.length / (stats.totalProducts + sampleAccessories.length)) * 100)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Documentation Rate</p>
                    <Progress value={(sampleDocuments.length / (stats.totalProducts + sampleAccessories.length)) * 100} className="h-2" />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-bold text-purple-600">
                      {activeSubscriptions.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Active Subscriptions</p>
                    <Progress value={(activeSubscriptions.length / (activeSubscriptions.length + 5)) * 100} className="h-2" />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.round((sampleAccessories.reduce((sum, acc) => sum + acc.quantity, 0) / sampleAccessories.length) * 10)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Accessory Utilization</p>
                    <Progress value={(sampleAccessories.reduce((sum, acc) => sum + acc.quantity, 0) / sampleAccessories.length) * 10} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}