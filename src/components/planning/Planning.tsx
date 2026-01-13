import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { samplePlannedPurchases, sampleCategories } from '@/lib/settingsData';
import { PlannedPurchase } from '@/types';
import { 
  ShoppingCart, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  DollarSign,
  Target,
  TrendingUp,
  Edit,
  Trash2,
  CheckCircle,
  X,
  Star,
  AlertTriangle,
  Clock
} from 'lucide-react';

const priorityColors = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const statusColors = {
  researching: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  ready: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  purchased: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const priorityIcons = {
  low: Clock,
  medium: AlertTriangle,
  high: Target,
};

export function Planning() {
  const [plannedPurchases, setPlannedPurchases] = useState(samplePlannedPurchases);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<PlannedPurchase | null>(null);
  const [deletePurchaseId, setDeletePurchaseId] = useState<string | null>(null);

  const filteredPurchases = plannedPurchases.filter(purchase => {
    const matchesSearch = purchase.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         purchase.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || purchase.status === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || purchase.priority === selectedPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleAddPurchase = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newPurchase: PlannedPurchase = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      estimatedCost: parseFloat(formData.get('estimatedCost') as string),
      priority: formData.get('priority') as 'low' | 'medium' | 'high',
      targetDate: formData.get('targetDate') as string || undefined,
      research: formData.get('research') as string,
      status: 'researching',
      createdAt: new Date().toISOString(),
    };
    
    setPlannedPurchases([...plannedPurchases, newPurchase]);
    setIsAddDialogOpen(false);
  };

  const handleEditPurchase = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingPurchase) return;
    
    const formData = new FormData(event.currentTarget);
    
    const updatedPurchase: PlannedPurchase = {
      ...editingPurchase,
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      estimatedCost: parseFloat(formData.get('estimatedCost') as string),
      priority: formData.get('priority') as 'low' | 'medium' | 'high',
      targetDate: formData.get('targetDate') as string || undefined,
      research: formData.get('research') as string,
    };
    
    setPlannedPurchases(plannedPurchases.map(p => p.id === editingPurchase.id ? updatedPurchase : p));
    setEditingPurchase(null);
  };

  const handleUpdateStatus = (purchaseId: string, newStatus: PlannedPurchase['status']) => {
    setPlannedPurchases(plannedPurchases.map(p => 
      p.id === purchaseId ? { ...p, status: newStatus } : p
    ));
  };

  const handleDeletePurchase = (purchaseId: string) => {
    setPlannedPurchases(plannedPurchases.filter(p => p.id !== purchaseId));
    setDeletePurchaseId(null);
  };

  const getTotalBudget = () => {
    return plannedPurchases
      .filter(p => p.status !== 'cancelled' && p.status !== 'purchased')
      .reduce((total, purchase) => total + purchase.estimatedCost, 0);
  };

  const getHighPriorityCount = () => {
    return plannedPurchases.filter(p => p.priority === 'high' && p.status !== 'purchased' && p.status !== 'cancelled').length;
  };

  const getReadyToBuyCount = () => {
    return plannedPurchases.filter(p => p.status === 'ready').length;
  };

  const getThisMonthTargets = () => {
    const thisMonth = new Date();
    return plannedPurchases.filter(p => {
      if (!p.targetDate) return false;
      const targetDate = new Date(p.targetDate);
      return targetDate.getMonth() === thisMonth.getMonth() && 
             targetDate.getFullYear() === thisMonth.getFullYear();
    }).length;
  };

  const budgetByCategory = plannedPurchases.reduce((acc, purchase) => {
    if (purchase.status === 'cancelled' || purchase.status === 'purchased') return acc;
    acc[purchase.category] = (acc[purchase.category] || 0) + purchase.estimatedCost;
    return acc;
  }, {} as Record<string, number>);

  const priceComparisons = [
    { item: 'Samsung Washing Machine', stores: [
      { name: 'Best Buy', price: 899, rating: 4.5 },
      { name: 'Home Depot', price: 849, rating: 4.3 },
      { name: 'Amazon', price: 799, rating: 4.7 }
    ]},
    { item: 'Nest Thermostat', stores: [
      { name: 'Google Store', price: 249, rating: 4.8 },
      { name: 'Amazon', price: 229, rating: 4.6 },
      { name: 'Best Buy', price: 249, rating: 4.5 }
    ]}
  ];

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Purchase Planning</h1>
          <p className="text-muted-foreground">Plan future purchases and track research</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Planned Purchase
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Planned Purchase</DialogTitle>
              <DialogDescription>Add an item to your purchase wishlist</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddPurchase} className="space-y-4">
              <div>
                <Label htmlFor="name">Item Name</Label>
                <Input id="name" name="name" placeholder="e.g., New Washing Machine" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" placeholder="e.g., Appliances" required />
                </div>
                <div>
                  <Label htmlFor="estimatedCost">Estimated Cost ($)</Label>
                  <Input 
                    id="estimatedCost" 
                    name="estimatedCost" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    placeholder="0.00"
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select name="priority" defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="targetDate">Target Date (Optional)</Label>
                  <Input id="targetDate" name="targetDate" type="date" />
                </div>
              </div>
              <div>
                <Label htmlFor="research">Research Notes</Label>
                <Textarea 
                  id="research" 
                  name="research" 
                  placeholder="Model preferences, features needed, stores to check..."
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add to Wishlist</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="wishlist" className="space-y-6">
        <TabsList>
          <TabsTrigger value="wishlist">Wishlist ({plannedPurchases.length})</TabsTrigger>
          <TabsTrigger value="budget">Budget Analysis</TabsTrigger>
          <TabsTrigger value="research">Research & Compare</TabsTrigger>
        </TabsList>

        <TabsContent value="wishlist" className="space-y-6">
          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalBudget().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Planned spending</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                <Target className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{getHighPriorityCount()}</div>
                <p className="text-xs text-muted-foreground">Urgent items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ready to Buy</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{getReadyToBuyCount()}</div>
                <p className="text-xs text-muted-foreground">Research complete</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <Calendar className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{getThisMonthTargets()}</div>
                <p className="text-xs text-muted-foreground">Target dates</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search planned purchases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full lg:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="researching">Researching</SelectItem>
                <SelectItem value="ready">Ready to Buy</SelectItem>
                <SelectItem value="purchased">Purchased</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Purchase Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredPurchases.map((purchase) => {
              const PriorityIcon = priorityIcons[purchase.priority];
              const daysUntilTarget = purchase.targetDate ? 
                Math.ceil((new Date(purchase.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
              
              return (
                <Card key={purchase.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <PriorityIcon className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <CardTitle className="text-lg">{purchase.name}</CardTitle>
                          <CardDescription>{purchase.category}</CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        <Badge className={priorityColors[purchase.priority]} variant="secondary">
                          {purchase.priority}
                        </Badge>
                        <Badge className={statusColors[purchase.status]} variant="secondary">
                          {purchase.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Estimated Cost:</span>
                        <span className="font-medium">${purchase.estimatedCost.toLocaleString()}</span>
                      </div>
                      {purchase.targetDate && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Target Date:</span>
                          <span className={daysUntilTarget && daysUntilTarget < 30 ? 'text-yellow-600' : ''}>
                            {daysUntilTarget !== null ? 
                              (daysUntilTarget < 0 ? `${Math.abs(daysUntilTarget)} days ago` : 
                               daysUntilTarget === 0 ? 'Today' : `In ${daysUntilTarget} days`) :
                              new Date(purchase.targetDate).toLocaleDateString()
                            }
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Added:</span>
                        <span>{new Date(purchase.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground border-t pt-3 line-clamp-2">
                      {purchase.research}
                    </p>
                    
                    <div className="flex justify-between pt-4 border-t">
                      <div className="flex space-x-1">
                        {purchase.status === 'researching' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleUpdateStatus(purchase.id, 'ready')}
                            className="text-green-600"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Ready
                          </Button>
                        )}
                        {purchase.status === 'ready' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleUpdateStatus(purchase.id, 'purchased')}
                            className="text-blue-600"
                          >
                            <ShoppingCart className="h-4 w-4 mr-1" />
                            Bought
                          </Button>
                        )}
                      </div>
                      <div className="space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setEditingPurchase(purchase)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setDeletePurchaseId(purchase.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredPurchases.length === 0 && (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No planned purchases found matching your criteria.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="budget" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget by Category</CardTitle>
                <CardDescription>Planned spending breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(budgetByCategory).map(([category, amount]) => (
                  <div key={category}>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{category}</span>
                      <span className="font-medium">${amount.toLocaleString()}</span>
                    </div>
                    <Progress value={(amount / getTotalBudget()) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Budget Timeline</CardTitle>
                <CardDescription>Spending plan by month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">February 2024</p>
                      <p className="text-sm text-muted-foreground">Smart Thermostat</p>
                    </div>
                    <span className="font-medium">$250</span>
                  </div>
                  <div className="flex justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">March 2024</p>
                      <p className="text-sm text-muted-foreground">New Washing Machine</p>
                    </div>
                    <span className="font-medium">$800</span>
                  </div>
                  <div className="flex justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">June 2024</p>
                      <p className="text-sm text-muted-foreground">Kitchen Renovation</p>
                    </div>
                    <span className="font-medium">$15,000</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="research" className="space-y-6">
          <div className="space-y-6">
            {priceComparisons.map((comparison, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    {comparison.item}
                  </CardTitle>
                  <CardDescription>Price comparison across different stores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {comparison.stores.map((store, storeIndex) => (
                      <div key={storeIndex} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium">{store.name}</h4>
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-500 mr-1" />
                            <span className="text-sm">{store.rating}</span>
                          </div>
                        </div>
                        <p className="text-2xl font-bold">${store.price}</p>
                        {store.price === Math.min(...comparison.stores.map(s => s.price)) && (
                          <Badge className="mt-2" variant="secondary">Best Price</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Purchase Dialog */}
      <Dialog open={!!editingPurchase} onOpenChange={() => setEditingPurchase(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Planned Purchase</DialogTitle>
            <DialogDescription>Update purchase information</DialogDescription>
          </DialogHeader>
          {editingPurchase && (
            <form onSubmit={handleEditPurchase} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Item Name</Label>
                <Input 
                  id="edit-name" 
                  name="name" 
                  defaultValue={editingPurchase.name}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-category">Category</Label>
                  <Input 
                    id="edit-category" 
                    name="category" 
                    defaultValue={editingPurchase.category}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-estimatedCost">Estimated Cost ($)</Label>
                  <Input 
                    id="edit-estimatedCost" 
                    name="estimatedCost" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    defaultValue={editingPurchase.estimatedCost}
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select name="priority" defaultValue={editingPurchase.priority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-targetDate">Target Date</Label>
                  <Input 
                    id="edit-targetDate" 
                    name="targetDate" 
                    type="date" 
                    defaultValue={editingPurchase.targetDate}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-research">Research Notes</Label>
                <Textarea 
                  id="edit-research" 
                  name="research" 
                  defaultValue={editingPurchase.research}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingPurchase(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Purchase</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletePurchaseId} onOpenChange={() => setDeletePurchaseId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the planned purchase and all associated research.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletePurchaseId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deletePurchaseId && handleDeletePurchase(deletePurchaseId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Purchase
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}