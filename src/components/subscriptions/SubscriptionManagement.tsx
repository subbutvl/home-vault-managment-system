import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { sampleSubscriptions, defaultSubscriptionCategories } from '@/lib/subscriptionData';
import { Subscription, SubscriptionCategory } from '@/types';
import { formatCurrency, getUserCurrency } from '@/lib/utils';
import { 
  Plus, 
  Search, 
  Filter, 
  CreditCard, 
  Calendar, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Play,
  Pause,
  X,
  Edit,
  Trash2,
  Eye,
  Grid3X3,
  List,
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  Zap,
  RotateCcw,
  ExternalLink,
  Copy,
  Smartphone,
  Globe,
  Laptop
} from 'lucide-react';

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  paused: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  expired: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

const statusIcons = {
  active: CheckCircle,
  cancelled: X,
  paused: Pause,
  expired: Clock,
};

const billingCycleColors = {
  monthly: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  quarterly: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  yearly: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  'one-time': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

export function SubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState(sampleSubscriptions);
  const [categories, setCategories] = useState(defaultSubscriptionCategories);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<string>('all');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAddCategorySheetOpen, setIsAddCategorySheetOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [viewingSubscription, setViewingSubscription] = useState<Subscription | null>(null);
  const [deleteSubscriptionId, setDeleteSubscriptionId] = useState<string | null>(null);
  
  const currency = getUserCurrency();

  const filteredSubscriptions = subscriptions.filter(subscription => {
    const matchesSearch = subscription.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subscription.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subscription.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || subscription.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || subscription.status === selectedStatus;
    const matchesBillingCycle = selectedBillingCycle === 'all' || subscription.billingCycle === selectedBillingCycle;
    return matchesSearch && matchesCategory && matchesStatus && matchesBillingCycle;
  });

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown Category';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || '#6B7280';
  };

  const getDaysUntilNextBilling = (nextBillingDate: string): number => {
    const nextDate = new Date(nextBillingDate);
    const now = new Date();
    const diffTime = nextDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getSubscriptionStats = () => {
    const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
    const totalMonthlySpend = activeSubscriptions.reduce((total, sub) => {
      switch (sub.billingCycle) {
        case 'monthly': return total + sub.cost;
        case 'quarterly': return total + (sub.cost / 3);
        case 'yearly': return total + (sub.cost / 12);
        default: return total;
      }
    }, 0);

    const upcomingRenewals = activeSubscriptions.filter(s => {
      const daysUntil = getDaysUntilNextBilling(s.nextBillingDate);
      return daysUntil <= 7 && daysUntil >= 0;
    });

    const expensiveSubscriptions = activeSubscriptions.filter(s => {
      const monthlyCost = s.billingCycle === 'monthly' ? s.cost :
                         s.billingCycle === 'quarterly' ? s.cost / 3 :
                         s.billingCycle === 'yearly' ? s.cost / 12 : 0;
      return monthlyCost > 1000;
    });

    return {
      totalSubscriptions: subscriptions.length,
      activeSubscriptions: activeSubscriptions.length,
      totalMonthlySpend,
      totalYearlySpend: totalMonthlySpend * 12,
      upcomingRenewals: upcomingRenewals.length,
      cancelledSubscriptions: subscriptions.filter(s => s.status === 'cancelled').length,
      pausedSubscriptions: subscriptions.filter(s => s.status === 'paused').length,
      expensiveSubscriptions: expensiveSubscriptions.length,
    };
  };

  const handleAddSubscription = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newSubscription: Subscription = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      provider: formData.get('provider') as string,
      category: formData.get('category') as string,
      type: formData.get('type') as Subscription['type'],
      cost: parseFloat(formData.get('cost') as string),
      billingCycle: formData.get('billingCycle') as Subscription['billingCycle'],
      nextBillingDate: formData.get('nextBillingDate') as string,
      autoRenewal: formData.get('autoRenewal') === 'on',
      paymentMethod: formData.get('paymentMethod') as string,
      status: 'active',
      startDate: formData.get('startDate') as string,
      description: formData.get('description') as string,
      website: formData.get('website') as string,
      contactInfo: formData.get('contactInfo') as string,
      notes: formData.get('notes') as string,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setSubscriptions([...subscriptions, newSubscription]);
    setIsAddSheetOpen(false);
  };

  const handleEditSubscription = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingSubscription) return;
    
    const formData = new FormData(event.currentTarget);
    
    const updatedSubscription: Subscription = {
      ...editingSubscription,
      name: formData.get('name') as string,
      provider: formData.get('provider') as string,
      category: formData.get('category') as string,
      type: formData.get('type') as Subscription['type'],
      cost: parseFloat(formData.get('cost') as string),
      billingCycle: formData.get('billingCycle') as Subscription['billingCycle'],
      nextBillingDate: formData.get('nextBillingDate') as string,
      autoRenewal: formData.get('autoRenewal') === 'on',
      paymentMethod: formData.get('paymentMethod') as string,
      startDate: formData.get('startDate') as string,
      description: formData.get('description') as string,
      website: formData.get('website') as string,
      contactInfo: formData.get('contactInfo') as string,
      notes: formData.get('notes') as string,
      updatedAt: new Date().toISOString(),
    };
    
    setSubscriptions(subscriptions.map(s => s.id === editingSubscription.id ? updatedSubscription : s));
    setEditingSubscription(null);
  };

  const handleAddCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newCategory: SubscriptionCategory = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      color: formData.get('color') as string,
      icon: formData.get('icon') as string,
      createdAt: new Date().toISOString(),
    };
    
    setCategories([...categories, newCategory]);
    setIsAddCategorySheetOpen(false);
  };

  const handleDeleteSubscription = (subscriptionId: string) => {
    setSubscriptions(subscriptions.filter(s => s.id !== subscriptionId));
    setDeleteSubscriptionId(null);
  };

  const handleToggleAutoRenewal = (subscriptionId: string) => {
    setSubscriptions(subscriptions.map(s => 
      s.id === subscriptionId ? { ...s, autoRenewal: !s.autoRenewal, updatedAt: new Date().toISOString() } : s
    ));
  };

  const handleUpdateStatus = (subscriptionId: string, newStatus: Subscription['status']) => {
    setSubscriptions(subscriptions.map(s => 
      s.id === subscriptionId ? { 
        ...s, 
        status: newStatus, 
        updatedAt: new Date().toISOString(),
        cancellationDate: newStatus === 'cancelled' ? new Date().toISOString() : s.cancellationDate
      } : s
    ));
  };

  const stats = getSubscriptionStats();

  const renderTableView = () => (
    <Card>
      <CardHeader>
        <CardTitle>All Subscriptions</CardTitle>
        <CardDescription>Comprehensive view of all your subscriptions</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">Service</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Billing Cycle</TableHead>
              <TableHead>Next Billing</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Auto Renewal</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubscriptions.map((subscription) => {
              const daysUntilBilling = getDaysUntilNextBilling(subscription.nextBillingDate);
              const StatusIcon = statusIcons[subscription.status];
              
              return (
                <TableRow key={subscription.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getCategoryColor(subscription.category) }}
                      />
                      <div>
                        <p className="font-medium">{subscription.name}</p>
                        <p className="text-sm text-muted-foreground">{subscription.provider}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      style={{ 
                        borderColor: getCategoryColor(subscription.category) + '40',
                        color: getCategoryColor(subscription.category)
                      }}
                    >
                      {getCategoryName(subscription.category)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(subscription.cost, currency)}
                  </TableCell>
                  <TableCell>
                    <Badge className={billingCycleColors[subscription.billingCycle]} variant="secondary">
                      {subscription.billingCycle}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{new Date(subscription.nextBillingDate).toLocaleDateString()}</p>
                      <p className={`text-xs ${daysUntilBilling <= 7 ? 'text-yellow-600' : 'text-muted-foreground'}`}>
                        {daysUntilBilling < 0 ? 'Overdue' : 
                         daysUntilBilling === 0 ? 'Today' : 
                         `${daysUntilBilling} days`}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <StatusIcon className="h-4 w-4" />
                      <Badge className={statusColors[subscription.status]} variant="secondary">
                        {subscription.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleAutoRenewal(subscription.id)}
                      className={subscription.autoRenewal ? 'text-green-600' : 'text-gray-600'}
                    >
                      {subscription.autoRenewal ? <CheckCircle className="h-4 w-4" /> : <X className="h-4 w-4" />}
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setViewingSubscription(subscription)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEditingSubscription(subscription)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setDeleteSubscriptionId(subscription.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        
        {filteredSubscriptions.length === 0 && (
          <div className="text-center py-12">
            <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No subscriptions found matching your criteria.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderCardView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
      {filteredSubscriptions.map((subscription) => {
        const daysUntilBilling = getDaysUntilNextBilling(subscription.nextBillingDate);
        const StatusIcon = statusIcons[subscription.status];
        const monthlyCost = subscription.billingCycle === 'monthly' ? subscription.cost :
                           subscription.billingCycle === 'quarterly' ? subscription.cost / 3 :
                           subscription.billingCycle === 'yearly' ? subscription.cost / 12 : 0;
        
        return (
          <Card key={subscription.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: getCategoryColor(subscription.category) }}
                  />
                  <div>
                    <CardTitle className="text-lg">{subscription.name}</CardTitle>
                    <CardDescription>{subscription.provider}</CardDescription>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <Badge className={statusColors[subscription.status]} variant="secondary">
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {subscription.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cost:</span>
                  <span className="font-medium">{formatCurrency(subscription.cost, currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Billing:</span>
                  <Badge className={billingCycleColors[subscription.billingCycle]} variant="secondary">
                    {subscription.billingCycle}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Monthly Cost:</span>
                  <span className="font-medium">{formatCurrency(monthlyCost, currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Next Billing:</span>
                  <span className={daysUntilBilling <= 7 ? 'text-yellow-600 font-medium' : ''}>
                    {daysUntilBilling < 0 ? 'Overdue' : 
                     daysUntilBilling === 0 ? 'Today' : 
                     `${daysUntilBilling} days`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Auto Renewal:</span>
                  <span className={subscription.autoRenewal ? 'text-green-600' : 'text-red-600'}>
                    {subscription.autoRenewal ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
              
              {subscription.description && (
                <p className="text-sm text-muted-foreground border-t pt-3 line-clamp-2">
                  {subscription.description}
                </p>
              )}
              
              <div className="flex justify-between pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setViewingSubscription(subscription)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingSubscription(subscription)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  {subscription.status === 'active' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(subscription.id, 'paused')}
                      className="text-yellow-600"
                    >
                      <Pause className="h-4 w-4" />
                    </Button>
                  )}
                  {subscription.status === 'paused' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(subscription.id, 'active')}
                      className="text-green-600"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      {filteredSubscriptions.length === 0 && (
        <div className="col-span-full text-center py-12">
          <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No subscriptions found matching your criteria.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Subscription Management</h1>
          <p className="text-muted-foreground">Manage all your recurring subscriptions and services</p>
        </div>
        <div className="flex space-x-2">
          <Sheet open={isAddCategorySheetOpen} onOpenChange={setIsAddCategorySheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[500px] sm:max-w-[500px]">
              <SheetHeader>
                <SheetTitle>Add Subscription Category</SheetTitle>
                <SheetDescription>Create a new category for organizing subscriptions</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleAddCategory} className="space-y-4 mt-6">
                <div>
                  <Label htmlFor="cat-name">Category Name</Label>
                  <Input id="cat-name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="cat-description">Description</Label>
                  <Textarea id="cat-description" name="description" />
                </div>
                <div>
                  <Label htmlFor="cat-color">Color</Label>
                  <Input id="cat-color" name="color" type="color" defaultValue="#3B82F6" required />
                </div>
                <div>
                  <Label htmlFor="cat-icon">Icon Name</Label>
                  <Input id="cat-icon" name="icon" placeholder="e.g., CreditCard, Shield, Play" required />
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAddCategorySheetOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Category</Button>
                </div>
              </form>
            </SheetContent>
          </Sheet>
          <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
            <SheetTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Subscription
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Add New Subscription</SheetTitle>
                <SheetDescription>Add a recurring subscription or service</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleAddSubscription} className="space-y-4 mt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Service Name</Label>
                    <Input id="name" name="name" placeholder="e.g., Netflix, Spotify" required />
                  </div>
                  <div>
                    <Label htmlFor="provider">Provider</Label>
                    <Input id="provider" name="provider" placeholder="e.g., Netflix Inc." required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select name="category" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select name="type" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="digital-service">Digital Service</SelectItem>
                        <SelectItem value="entertainment">Entertainment</SelectItem>
                        <SelectItem value="utility">Utility</SelectItem>
                        <SelectItem value="insurance">Insurance</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cost">Cost ({currency})</Label>
                    <Input 
                      id="cost" 
                      name="cost" 
                      type="number" 
                      step="0.01" 
                      min="0"
                      placeholder="0.00"
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="billingCycle">Billing Cycle</Label>
                    <Select name="billingCycle" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select cycle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                        <SelectItem value="one-time">One-time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input id="startDate" name="startDate" type="date" required />
                  </div>
                  <div>
                    <Label htmlFor="nextBillingDate">Next Billing Date</Label>
                    <Input id="nextBillingDate" name="nextBillingDate" type="date" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Input 
                    id="paymentMethod" 
                    name="paymentMethod" 
                    placeholder="e.g., HDFC Credit Card (**** 4532)"
                    required 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input id="website" name="website" type="url" placeholder="https://..." />
                  </div>
                  <div>
                    <Label htmlFor="contactInfo">Contact Info (Optional)</Label>
                    <Input id="contactInfo" name="contactInfo" placeholder="support@example.com" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    name="description" 
                    placeholder="Brief description of the service"
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Additional notes" />
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="autoRenewal" name="autoRenewal" defaultChecked />
                  <Label htmlFor="autoRenewal">Enable Auto Renewal</Label>
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Subscription</Button>
                </div>
              </form>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscriptions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSubscriptions}</div>
            <p className="text-xs text-muted-foreground">All services</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalMonthlySpend, currency)}</div>
            <p className="text-xs text-muted-foreground">Recurring monthly</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yearly Spend</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalYearlySpend, currency)}</div>
            <p className="text-xs text-muted-foreground">Annual projection</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingRenewals}</div>
            <p className="text-xs text-muted-foreground">Next 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <X className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.cancelledSubscriptions}</div>
            <p className="text-xs text-muted-foreground">No longer active</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and View Toggle */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search subscriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedBillingCycle} onValueChange={setSelectedBillingCycle}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Billing Cycle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cycles</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
              <SelectItem value="one-time">One-time</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <List className="h-4 w-4 mr-2" />
            Table
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('card')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Cards
          </Button>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'table' ? renderTableView() : renderCardView()}

      {/* Edit Subscription Sheet */}
      <Sheet open={!!editingSubscription} onOpenChange={() => setEditingSubscription(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Subscription</SheetTitle>
            <SheetDescription>Update subscription information</SheetDescription>
          </SheetHeader>
          {editingSubscription && (
            <form onSubmit={handleEditSubscription} className="space-y-4 mt-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Service Name</Label>
                  <Input 
                    id="edit-name" 
                    name="name" 
                    defaultValue={editingSubscription.name}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-provider">Provider</Label>
                  <Input 
                    id="edit-provider" 
                    name="provider" 
                    defaultValue={editingSubscription.provider}
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-category">Category</Label>
                  <Select name="category" defaultValue={editingSubscription.category} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-type">Type</Label>
                  <Select name="type" defaultValue={editingSubscription.type} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="digital-service">Digital Service</SelectItem>
                      <SelectItem value="entertainment">Entertainment</SelectItem>
                      <SelectItem value="utility">Utility</SelectItem>
                      <SelectItem value="insurance">Insurance</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-cost">Cost ({currency})</Label>
                  <Input 
                    id="edit-cost" 
                    name="cost" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    defaultValue={editingSubscription.cost}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-billingCycle">Billing Cycle</Label>
                  <Select name="billingCycle" defaultValue={editingSubscription.billingCycle} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                      <SelectItem value="one-time">One-time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-startDate">Start Date</Label>
                  <Input 
                    id="edit-startDate" 
                    name="startDate" 
                    type="date" 
                    defaultValue={editingSubscription.startDate}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-nextBillingDate">Next Billing Date</Label>
                  <Input 
                    id="edit-nextBillingDate" 
                    name="nextBillingDate" 
                    type="date" 
                    defaultValue={editingSubscription.nextBillingDate}
                    required 
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-paymentMethod">Payment Method</Label>
                <Input 
                  id="edit-paymentMethod" 
                  name="paymentMethod" 
                  defaultValue={editingSubscription.paymentMethod}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-website">Website (Optional)</Label>
                  <Input 
                    id="edit-website" 
                    name="website" 
                    type="url" 
                    defaultValue={editingSubscription.website}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-contactInfo">Contact Info (Optional)</Label>
                  <Input 
                    id="edit-contactInfo" 
                    name="contactInfo" 
                    defaultValue={editingSubscription.contactInfo}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea 
                  id="edit-description" 
                  name="description" 
                  defaultValue={editingSubscription.description}
                />
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea 
                  id="edit-notes" 
                  name="notes" 
                  defaultValue={editingSubscription.notes}
                />
              </div>
              <div className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  id="edit-autoRenewal" 
                  name="autoRenewal" 
                  defaultChecked={editingSubscription.autoRenewal} 
                />
                <Label htmlFor="edit-autoRenewal">Enable Auto Renewal</Label>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditingSubscription(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Subscription</Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* View Subscription Details Sheet */}
      <Sheet open={!!viewingSubscription} onOpenChange={() => setViewingSubscription(null)}>
        <SheetContent className="w-[700px] sm:max-w-[700px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              {viewingSubscription?.name}
            </SheetTitle>
            <SheetDescription>
              Detailed subscription information and management
            </SheetDescription>
          </SheetHeader>
          
          {viewingSubscription && (
            <div className="mt-6 space-y-6">
              {/* Subscription Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Subscription Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Provider</Label>
                      <p className="text-sm">{viewingSubscription.provider}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Category</Label>
                      <Badge 
                        variant="outline"
                        style={{ 
                          borderColor: getCategoryColor(viewingSubscription.category) + '40',
                          color: getCategoryColor(viewingSubscription.category)
                        }}
                      >
                        {getCategoryName(viewingSubscription.category)}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Cost</Label>
                      <p className="text-sm font-medium">{formatCurrency(viewingSubscription.cost, currency)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Billing Cycle</Label>
                      <Badge className={billingCycleColors[viewingSubscription.billingCycle]} variant="secondary">
                        {viewingSubscription.billingCycle}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                      <Badge className={statusColors[viewingSubscription.status]} variant="secondary">
                        {viewingSubscription.status}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Auto Renewal</Label>
                      <div className="flex items-center space-x-2">
                        <Badge variant={viewingSubscription.autoRenewal ? 'default' : 'secondary'}>
                          {viewingSubscription.autoRenewal ? 'Enabled' : 'Disabled'}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleAutoRenewal(viewingSubscription.id)}
                        >
                          {viewingSubscription.autoRenewal ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                  {viewingSubscription.description && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                      <p className="text-sm">{viewingSubscription.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Billing Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Billing Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                      <p className="text-sm">{new Date(viewingSubscription.startDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Next Billing</Label>
                      <p className="text-sm">{new Date(viewingSubscription.nextBillingDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Payment Method</Label>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm">{viewingSubscription.paymentMethod}</p>
                        <Button variant="outline" size="sm">
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Days Until Next Billing</Label>
                      <p className="text-sm font-medium">
                        {getDaysUntilNextBilling(viewingSubscription.nextBillingDate)} days
                      </p>
                    </div>
                  </div>
                  
                  {/* Cost Breakdown */}
                  <div className="border-t pt-4">
                    <Label className="text-sm font-medium text-muted-foreground">Cost Breakdown</Label>
                    <div className="grid grid-cols-3 gap-4 mt-2">
                      <div className="text-center">
                        <p className="text-lg font-bold">
                          {formatCurrency(
                            viewingSubscription.billingCycle === 'monthly' ? viewingSubscription.cost :
                            viewingSubscription.billingCycle === 'quarterly' ? viewingSubscription.cost / 3 :
                            viewingSubscription.billingCycle === 'yearly' ? viewingSubscription.cost / 12 : 0,
                            currency
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">Monthly</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold">
                          {formatCurrency(
                            viewingSubscription.billingCycle === 'monthly' ? viewingSubscription.cost * 3 :
                            viewingSubscription.billingCycle === 'quarterly' ? viewingSubscription.cost :
                            viewingSubscription.billingCycle === 'yearly' ? viewingSubscription.cost / 4 : 0,
                            currency
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">Quarterly</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold">
                          {formatCurrency(
                            viewingSubscription.billingCycle === 'monthly' ? viewingSubscription.cost * 12 :
                            viewingSubscription.billingCycle === 'quarterly' ? viewingSubscription.cost * 4 :
                            viewingSubscription.billingCycle === 'yearly' ? viewingSubscription.cost : 0,
                            currency
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">Yearly</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact & Links */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contact & Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {viewingSubscription.website && (
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-muted-foreground">Website</Label>
                      <Button variant="outline" size="sm" onClick={() => window.open(viewingSubscription.website, '_blank')}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Visit
                      </Button>
                    </div>
                  )}
                  {viewingSubscription.contactInfo && (
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-muted-foreground">Contact</Label>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm">{viewingSubscription.contactInfo}</p>
                        <Button variant="outline" size="sm">
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  {viewingSubscription.notes && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                      <p className="text-sm mt-1 p-3 bg-muted rounded-md">{viewingSubscription.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {viewingSubscription.status === 'active' && (
                      <Button 
                        variant="outline" 
                        onClick={() => handleUpdateStatus(viewingSubscription.id, 'paused')}
                        className="text-yellow-600"
                      >
                        <Pause className="h-4 w-4 mr-2" />
                        Pause Subscription
                      </Button>
                    )}
                    {viewingSubscription.status === 'paused' && (
                      <Button 
                        variant="outline" 
                        onClick={() => handleUpdateStatus(viewingSubscription.id, 'active')}
                        className="text-green-600"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Resume Subscription
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      onClick={() => setEditingSubscription(viewingSubscription)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Details
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => handleUpdateStatus(viewingSubscription.id, 'cancelled')}
                      className="text-red-600"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel Subscription
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => handleToggleAutoRenewal(viewingSubscription.id)}
                    >
                      {viewingSubscription.autoRenewal ? <Pause className="h-4 w-4 mr-2" /> : <RotateCcw className="h-4 w-4 mr-2" />}
                      {viewingSubscription.autoRenewal ? 'Disable' : 'Enable'} Auto-Renewal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteSubscriptionId} onOpenChange={() => setDeleteSubscriptionId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the subscription record and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteSubscriptionId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteSubscriptionId && handleDeleteSubscription(deleteSubscriptionId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}