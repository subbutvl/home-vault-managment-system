import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { sampleAMCs, sampleProducts } from '@/lib/data';
import { AMC } from '@/types';
import { Plus, Search, Filter, Calendar, Edit, Trash2, RefreshCw, DollarSign, Clock, AlertTriangle } from 'lucide-react';

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  expiring: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const statusIcons = {
  active: Clock,
  expiring: AlertTriangle,
  expired: RefreshCw,
};

export function AMCList() {
  const [amcs, setAMCs] = useState(sampleAMCs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingAMC, setEditingAMC] = useState<AMC | null>(null);
  const [deleteAMCId, setDeleteAMCId] = useState<string | null>(null);

  const filteredAMCs = amcs.filter(amc => {
    const product = sampleProducts.find(p => p.id === amc.productId);
    const matchesSearch = product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         amc.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || amc.status === selectedStatus;
    const matchesProduct = selectedProduct === 'all' || amc.productId === selectedProduct;
    return matchesSearch && matchesStatus && matchesProduct;
  });

  const getProductName = (productId: string) => {
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const calculateAMCStatus = (endDate: string): AMC['status'] => {
    const end = new Date(endDate);
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    if (end < now) return 'expired';
    if (end <= thirtyDaysFromNow) return 'expiring';
    return 'active';
  };

  const getDaysRemaining = (endDate: string): number => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleAddAMC = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const endDate = formData.get('endDate') as string;
    
    const newAMC: AMC = {
      id: Date.now().toString(),
      productId: formData.get('productId') as string,
      provider: formData.get('provider') as string,
      startDate: formData.get('startDate') as string,
      endDate: endDate,
      renewalPrice: parseFloat(formData.get('renewalPrice') as string),
      notes: formData.get('notes') as string,
      status: calculateAMCStatus(endDate),
    };
    
    setAMCs([...amcs, newAMC]);
    setIsAddSheetOpen(false);
  };

  const handleEditAMC = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingAMC) return;
    
    const formData = new FormData(event.currentTarget);
    const endDate = formData.get('endDate') as string;
    
    const updatedAMC: AMC = {
      ...editingAMC,
      productId: formData.get('productId') as string,
      provider: formData.get('provider') as string,
      startDate: formData.get('startDate') as string,
      endDate: endDate,
      renewalPrice: parseFloat(formData.get('renewalPrice') as string),
      notes: formData.get('notes') as string,
      status: calculateAMCStatus(endDate),
    };
    
    setAMCs(amcs.map(a => a.id === editingAMC.id ? updatedAMC : a));
    setEditingAMC(null);
  };

  const handleDeleteAMC = (amcId: string) => {
    setAMCs(amcs.filter(a => a.id !== amcId));
    setDeleteAMCId(null);
  };

  const handleRenewAMC = (amc: AMC) => {
    const startDate = new Date(amc.endDate);
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    
    const renewedAMC: AMC = {
      ...amc,
      id: Date.now().toString(),
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      status: 'active',
    };
    
    setAMCs([...amcs, renewedAMC]);
  };

  const openEditSheet = (amc: AMC) => {
    setEditingAMC(amc);
  };

  const getTotalAMCValue = () => {
    return amcs.reduce((total, amc) => total + amc.renewalPrice, 0);
  };

  const getActiveAMCsCount = () => {
    return amcs.filter(amc => amc.status === 'active').length;
  };

  const getExpiringAMCsCount = () => {
    return amcs.filter(amc => amc.status === 'expiring').length;
  };

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Annual Maintenance Contracts</h1>
          <p className="text-muted-foreground">Manage AMCs and track renewal dates</p>
        </div>
        <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add AMC
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Add New AMC</SheetTitle>
              <SheetDescription>Add a new Annual Maintenance Contract</SheetDescription>
            </SheetHeader>
            <form onSubmit={handleAddAMC} className="space-y-4 mt-6">
              <div>
                <Label htmlFor="productId">Product</Label>
                <Select name="productId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleProducts.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} - {product.brand} {product.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="provider">Service Provider</Label>
                <Input 
                  id="provider" 
                  name="provider" 
                  placeholder="e.g., ABC Maintenance Services" 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Contract Start Date</Label>
                  <Input id="startDate" name="startDate" type="date" required />
                </div>
                <div>
                  <Label htmlFor="endDate">Contract End Date</Label>
                  <Input id="endDate" name="endDate" type="date" required />
                </div>
              </div>
              <div>
                <Label htmlFor="renewalPrice">Renewal Price ($)</Label>
                <Input 
                  id="renewalPrice" 
                  name="renewalPrice" 
                  type="number" 
                  step="0.01" 
                  min="0"
                  placeholder="0.00"
                  required 
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes" 
                  name="notes" 
                  placeholder="Contract details, services included, contact information..."
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add AMC</Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total AMCs</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{amcs.length}</div>
            <p className="text-xs text-muted-foreground">Active contracts</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active AMCs</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveAMCsCount()}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getExpiringAMCsCount()}</div>
            <p className="text-xs text-muted-foreground">Renewal required</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalAMCValue().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Annual cost</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search AMCs by product or provider..."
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
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expiring">Expiring Soon</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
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
      </div>

      {/* AMC Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredAMCs.map((amc) => {
          const daysRemaining = getDaysRemaining(amc.endDate);
          const StatusIcon = statusIcons[amc.status];
          
          return (
            <Card key={amc.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <StatusIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{getProductName(amc.productId)}</CardTitle>
                      <CardDescription>{amc.provider}</CardDescription>
                    </div>
                  </div>
                  <Badge className={statusColors[amc.status]} variant="secondary">
                    {amc.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Start Date:</span>
                    <span>{new Date(amc.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">End Date:</span>
                    <span>{new Date(amc.endDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Renewal Cost:</span>
                    <span className="font-medium">${amc.renewalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {amc.status === 'expired' ? 'Expired:' : 
                       amc.status === 'expiring' ? 'Expires in:' : 'Valid for:'}
                    </span>
                    <span className={amc.status === 'expired' ? 'text-red-600' : 
                                   amc.status === 'expiring' ? 'text-yellow-600' : 'text-green-600'}>
                      {amc.status === 'expired' ? 
                        `${Math.abs(daysRemaining)} days ago` : 
                        `${daysRemaining} days`}
                    </span>
                  </div>
                </div>
                
                {amc.notes && (
                  <p className="text-sm text-muted-foreground border-t pt-3 line-clamp-2">
                    {amc.notes}
                  </p>
                )}
                
                <div className="flex justify-between pt-4 border-t">
                  <div className="space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openEditSheet(amc)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    {(amc.status === 'expired' || amc.status === 'expiring') && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleRenewAMC(amc)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Renew
                      </Button>
                    )}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setDeleteAMCId(amc.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredAMCs.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No AMCs found matching your criteria.</p>
        </div>
      )}

      {/* Edit AMC Sheet */}
      <Sheet open={!!editingAMC} onOpenChange={() => setEditingAMC(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit AMC</SheetTitle>
            <SheetDescription>Update AMC information</SheetDescription>
          </SheetHeader>
          {editingAMC && (
            <form onSubmit={handleEditAMC} className="space-y-4 mt-6">
              <div>
                <Label htmlFor="edit-productId">Product</Label>
                <Select name="productId" defaultValue={editingAMC.productId} required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleProducts.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} - {product.brand} {product.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-provider">Service Provider</Label>
                <Input 
                  id="edit-provider" 
                  name="provider" 
                  defaultValue={editingAMC.provider}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-startDate">Contract Start Date</Label>
                  <Input 
                    id="edit-startDate" 
                    name="startDate" 
                    type="date" 
                    defaultValue={editingAMC.startDate}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-endDate">Contract End Date</Label>
                  <Input 
                    id="edit-endDate" 
                    name="endDate" 
                    type="date" 
                    defaultValue={editingAMC.endDate}
                    required 
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-renewalPrice">Renewal Price ($)</Label>
                <Input 
                  id="edit-renewalPrice" 
                  name="renewalPrice" 
                  type="number" 
                  step="0.01" 
                  min="0"
                  defaultValue={editingAMC.renewalPrice}
                  required 
                />
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea 
                  id="edit-notes" 
                  name="notes" 
                  defaultValue={editingAMC.notes}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditingAMC(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update AMC</Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteAMCId} onOpenChange={() => setDeleteAMCId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the AMC record and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteAMCId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteAMCId && handleDeleteAMC(deleteAMCId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete AMC
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}