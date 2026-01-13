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
import { sampleServiceLogs, sampleProducts } from '@/lib/data';
import { ServiceLog } from '@/types';
import { Plus, Search, Filter, Wrench, Edit, Trash2, Calendar, DollarSign, Clock, AlertTriangle, CheckCircle, PenTool as Tool } from 'lucide-react';

const serviceTypeColors = {
  maintenance: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  repair: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  installation: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  cleaning: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  inspection: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
};

const serviceTypeIcons = {
  maintenance: Wrench,
  repair: Tool,
  installation: CheckCircle,
  cleaning: CheckCircle,
  inspection: Clock,
};

export function ServiceHistory() {
  const [serviceLogs, setServiceLogs] = useState(sampleServiceLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceLog | null>(null);
  const [viewingService, setViewingService] = useState<ServiceLog | null>(null);
  const [deleteServiceId, setDeleteServiceId] = useState<string | null>(null);

  const filteredServices = serviceLogs.filter(service => {
    const product = sampleProducts.find(p => p.id === service.productId);
    const matchesSearch = product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || service.type === selectedType;
    const matchesProduct = selectedProduct === 'all' || service.productId === selectedProduct;
    const matchesProvider = selectedProvider === 'all' || service.provider === selectedProvider;
    return matchesSearch && matchesType && matchesProduct && matchesProvider;
  });

  const getProductName = (productId: string) => {
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const getServiceStatus = (service: ServiceLog) => {
    if (!service.nextServiceDate) return 'completed';
    
    const nextDate = new Date(service.nextServiceDate);
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    if (nextDate < now) return 'overdue';
    if (nextDate <= thirtyDaysFromNow) return 'upcoming';
    return 'scheduled';
  };

  const getServiceStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'upcoming': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getDaysUntilNextService = (nextServiceDate: string): number => {
    const nextDate = new Date(nextServiceDate);
    const now = new Date();
    const diffTime = nextDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleAddService = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newService: ServiceLog = {
      id: Date.now().toString(),
      productId: formData.get('productId') as string,
      date: formData.get('date') as string,
      type: formData.get('type') as ServiceLog['type'],
      provider: formData.get('provider') as string,
      cost: parseFloat(formData.get('cost') as string),
      description: formData.get('description') as string,
      nextServiceDate: formData.get('nextServiceDate') as string || undefined,
    };
    
    setServiceLogs([...serviceLogs, newService]);
    setIsAddDialogOpen(false);
  };

  const handleEditService = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingService) return;
    
    const formData = new FormData(event.currentTarget);
    
    const updatedService: ServiceLog = {
      ...editingService,
      productId: formData.get('productId') as string,
      date: formData.get('date') as string,
      type: formData.get('type') as ServiceLog['type'],
      provider: formData.get('provider') as string,
      cost: parseFloat(formData.get('cost') as string),
      description: formData.get('description') as string,
      nextServiceDate: formData.get('nextServiceDate') as string || undefined,
    };
    
    setServiceLogs(serviceLogs.map(s => s.id === editingService.id ? updatedService : s));
    setEditingService(null);
  };

  const handleDeleteService = (serviceId: string) => {
    setServiceLogs(serviceLogs.filter(s => s.id !== serviceId));
    setDeleteServiceId(null);
  };

  const getTotalServiceCosts = () => {
    return serviceLogs.reduce((total, service) => total + service.cost, 0);
  };

  const getThisYearServiceCosts = () => {
    const currentYear = new Date().getFullYear();
    return serviceLogs
      .filter(service => new Date(service.date).getFullYear() === currentYear)
      .reduce((total, service) => total + service.cost, 0);
  };

  const getUpcomingServicesCount = () => {
    return serviceLogs.filter(service => getServiceStatus(service) === 'upcoming').length;
  };

  const getOverdueServicesCount = () => {
    return serviceLogs.filter(service => getServiceStatus(service) === 'overdue').length;
  };

  const getUniqueProviders = () => {
    return [...new Set(serviceLogs.map(service => service.provider))];
  };

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Service History</h1>
          <p className="text-muted-foreground">Track maintenance, repairs, and service activities</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Service Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Service Record</DialogTitle>
              <DialogDescription>Record a new service or maintenance activity</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddService} className="space-y-4">
              <div>
                <Label htmlFor="productId">Product</Label>
                <Select name="productId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleProducts.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Service Date</Label>
                  <Input id="date" name="date" type="date" required />
                </div>
                <div>
                  <Label htmlFor="type">Service Type</Label>
                  <Select name="type" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="repair">Repair</SelectItem>
                      <SelectItem value="installation">Installation</SelectItem>
                      <SelectItem value="cleaning">Cleaning</SelectItem>
                      <SelectItem value="inspection">Inspection</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="provider">Service Provider</Label>
                <Input 
                  id="provider" 
                  name="provider" 
                  placeholder="e.g., ABC Repair Services, Self" 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cost">Service Cost ($)</Label>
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
                  <Label htmlFor="nextServiceDate">Next Service Date (Optional)</Label>
                  <Input id="nextServiceDate" name="nextServiceDate" type="date" />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Service Description</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  placeholder="Detailed description of work performed..."
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Service Record</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Services</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{serviceLogs.length}</div>
            <p className="text-xs text-muted-foreground">Service records</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalServiceCosts().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time spending</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Year</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getThisYearServiceCosts().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">2024 spending</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getUpcomingServicesCount()}</div>
            <p className="text-xs text-muted-foreground">Services due soon</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverdueServicesCount()}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search services by product, provider, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-full lg:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="repair">Repair</SelectItem>
            <SelectItem value="installation">Installation</SelectItem>
            <SelectItem value="cleaning">Cleaning</SelectItem>
            <SelectItem value="inspection">Inspection</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
          <SelectTrigger className="w-full lg:w-48">
            <SelectValue placeholder="Filter by product" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Products</SelectItem>
            {sampleProducts.map(product => (
              <SelectItem key={product.id} value={product.id}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedProvider} onValueChange={setSelectedProvider}>
          <SelectTrigger className="w-full lg:w-48">
            <SelectValue placeholder="Filter by provider" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Providers</SelectItem>
            {getUniqueProviders().map(provider => (
              <SelectItem key={provider} value={provider}>
                {provider}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredServices
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .map((service) => {
            const status = getServiceStatus(service);
            const ServiceIcon = serviceTypeIcons[service.type];
            const daysUntilNext = service.nextServiceDate ? getDaysUntilNextService(service.nextServiceDate) : null;
            
            return (
              <Card key={service.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <ServiceIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{getProductName(service.productId)}</CardTitle>
                        <CardDescription>{service.provider}</CardDescription>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <Badge className={serviceTypeColors[service.type]} variant="secondary">
                        {service.type}
                      </Badge>
                      {service.nextServiceDate && (
                        <Badge className={getServiceStatusColor(status)} variant="secondary">
                          {status}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Service Date:</span>
                      <span>{new Date(service.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Cost:</span>
                      <span className="font-medium">${service.cost.toLocaleString()}</span>
                    </div>
                    {service.nextServiceDate && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Next Service:</span>
                        <span className={status === 'overdue' ? 'text-red-600' : 
                                       status === 'upcoming' ? 'text-yellow-600' : 'text-green-600'}>
                          {status === 'overdue' ? 
                            `${Math.abs(daysUntilNext!)} days overdue` :
                            status === 'upcoming' ?
                            `In ${daysUntilNext} days` :
                            new Date(service.nextServiceDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground border-t pt-3 line-clamp-2">
                    {service.description}
                  </p>
                  
                  <div className="flex justify-between pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setViewingService(service)}
                    >
                      View Details
                    </Button>
                    <div className="space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setEditingService(service)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDeleteServiceId(service.id)}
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

      {filteredServices.length === 0 && (
        <div className="text-center py-12">
          <Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No service records found matching your criteria.</p>
        </div>
      )}

      {/* View Service Details Dialog */}
      <Dialog open={!!viewingService} onOpenChange={() => setViewingService(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Service Details</DialogTitle>
            <DialogDescription>Complete service record information</DialogDescription>
          </DialogHeader>
          {viewingService && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Product</Label>
                  <p className="text-sm">{getProductName(viewingService.productId)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Service Type</Label>
                  <Badge className={serviceTypeColors[viewingService.type]} variant="secondary">
                    {viewingService.type}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Service Date</Label>
                  <p className="text-sm">{new Date(viewingService.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Service Provider</Label>
                  <p className="text-sm">{viewingService.provider}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Cost</Label>
                  <p className="text-sm font-medium">${viewingService.cost.toLocaleString()}</p>
                </div>
                {viewingService.nextServiceDate && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Next Service Date</Label>
                    <p className="text-sm">{new Date(viewingService.nextServiceDate).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Service Description</Label>
                <p className="text-sm mt-1 p-3 bg-muted rounded-md">{viewingService.description}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Service Dialog */}
      <Dialog open={!!editingService} onOpenChange={() => setEditingService(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Service Record</DialogTitle>
            <DialogDescription>Update service information</DialogDescription>
          </DialogHeader>
          {editingService && (
            <form onSubmit={handleEditService} className="space-y-4">
              <div>
                <Label htmlFor="edit-productId">Product</Label>
                <Select name="productId" defaultValue={editingService.productId} required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleProducts.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-date">Service Date</Label>
                  <Input 
                    id="edit-date" 
                    name="date" 
                    type="date" 
                    defaultValue={editingService.date}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-type">Service Type</Label>
                  <Select name="type" defaultValue={editingService.type} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="repair">Repair</SelectItem>
                      <SelectItem value="installation">Installation</SelectItem>
                      <SelectItem value="cleaning">Cleaning</SelectItem>
                      <SelectItem value="inspection">Inspection</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-provider">Service Provider</Label>
                <Input 
                  id="edit-provider" 
                  name="provider" 
                  defaultValue={editingService.provider}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-cost">Service Cost ($)</Label>
                  <Input 
                    id="edit-cost" 
                    name="cost" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    defaultValue={editingService.cost}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-nextServiceDate">Next Service Date (Optional)</Label>
                  <Input 
                    id="edit-nextServiceDate" 
                    name="nextServiceDate" 
                    type="date" 
                    defaultValue={editingService.nextServiceDate}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-description">Service Description</Label>
                <Textarea 
                  id="edit-description" 
                  name="description" 
                  defaultValue={editingService.description}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingService(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Service Record</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteServiceId} onOpenChange={() => setDeleteServiceId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the service record and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteServiceId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteServiceId && handleDeleteService(deleteServiceId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Service Record
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}