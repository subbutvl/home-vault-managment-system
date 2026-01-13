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
import { sampleWarranties, sampleProducts } from '@/lib/data';
import { Warranty } from '@/types';
import { Plus, Search, Filter, Shield, Calendar, Edit, Trash2, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  expiring: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const statusIcons = {
  active: CheckCircle,
  expiring: AlertTriangle,
  expired: Clock,
};

export function WarrantyList() {
  const [warranties, setWarranties] = useState(sampleWarranties);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingWarranty, setEditingWarranty] = useState<Warranty | null>(null);
  const [deleteWarrantyId, setDeleteWarrantyId] = useState<string | null>(null);

  const filteredWarranties = warranties.filter(warranty => {
    const product = sampleProducts.find(p => p.id === warranty.productId);
    const matchesSearch = product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         warranty.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || warranty.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getProductName = (productId: string) => {
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const calculateWarrantyStatus = (endDate: string): Warranty['status'] => {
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

  const handleAddWarranty = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const endDate = formData.get('endDate') as string;
    
    const newWarranty: Warranty = {
      id: Date.now().toString(),
      productId: formData.get('productId') as string,
      provider: formData.get('provider') as string,
      startDate: formData.get('startDate') as string,
      endDate: endDate,
      notes: formData.get('notes') as string,
      status: calculateWarrantyStatus(endDate),
    };
    
    setWarranties([...warranties, newWarranty]);
    setIsAddSheetOpen(false);
  };

  const handleEditWarranty = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingWarranty) return;
    
    const formData = new FormData(event.currentTarget);
    const endDate = formData.get('endDate') as string;
    
    const updatedWarranty: Warranty = {
      ...editingWarranty,
      productId: formData.get('productId') as string,
      provider: formData.get('provider') as string,
      startDate: formData.get('startDate') as string,
      endDate: endDate,
      notes: formData.get('notes') as string,
      status: calculateWarrantyStatus(endDate),
    };
    
    setWarranties(warranties.map(w => w.id === editingWarranty.id ? updatedWarranty : w));
    setEditingWarranty(null);
  };

  const handleDeleteWarranty = (warrantyId: string) => {
    setWarranties(warranties.filter(w => w.id !== warrantyId));
    setDeleteWarrantyId(null);
  };

  const openEditSheet = (warranty: Warranty) => {
    setEditingWarranty(warranty);
  };

  const getTotalWarrantyValue = () => {
    const coveredProducts = warranties
      .filter(w => w.status === 'active')
      .map(w => sampleProducts.find(p => p.id === w.productId))
      .filter(Boolean);
    
    return coveredProducts.reduce((total, product) => total + (product?.purchasePrice || 0), 0);
  };

  const getActiveWarrantiesCount = () => {
    return warranties.filter(w => w.status === 'active').length;
  };

  const getExpiringWarrantiesCount = () => {
    return warranties.filter(w => w.status === 'expiring').length;
  };

  const getExpiredWarrantiesCount = () => {
    return warranties.filter(w => w.status === 'expired').length;
  };

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Warranties</h1>
          <p className="text-muted-foreground">Track product warranties and expiration dates</p>
        </div>
        <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Warranty
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Add New Warranty</SheetTitle>
              <SheetDescription>Add warranty information for a product</SheetDescription>
            </SheetHeader>
            <form onSubmit={handleAddWarranty} className="space-y-4 mt-6">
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
                <Label htmlFor="provider">Warranty Provider</Label>
                <Input 
                  id="provider" 
                  name="provider" 
                  placeholder="e.g., Samsung, Best Buy, Extended Warranty Co." 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" name="startDate" type="date" required />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input id="endDate" name="endDate" type="date" required />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes" 
                  name="notes" 
                  placeholder="Coverage details, terms and conditions, contact information..."
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Warranty</Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Warranties</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{warranties.length}</div>
            <p className="text-xs text-muted-foreground">All warranty records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveWarrantiesCount()}</div>
            <p className="text-xs text-muted-foreground">Currently valid</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getExpiringWarrantiesCount()}</div>
            <p className="text-xs text-muted-foreground">Action needed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coverage Value</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalWarrantyValue().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Protected value</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search warranties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-full sm:w-48">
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredWarranties.map((warranty) => {
          const daysRemaining = getDaysRemaining(warranty.endDate);
          const StatusIcon = statusIcons[warranty.status];
          
          return (
            <Card key={warranty.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <StatusIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{getProductName(warranty.productId)}</CardTitle>
                      <CardDescription>{warranty.provider}</CardDescription>
                    </div>
                  </div>
                  <Badge className={statusColors[warranty.status]} variant="secondary">
                    {warranty.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Start Date:</span>
                    <span>{new Date(warranty.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">End Date:</span>
                    <span>{new Date(warranty.endDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {warranty.status === 'expired' ? 'Expired:' : 
                       warranty.status === 'expiring' ? 'Expires in:' : 'Valid for:'}
                    </span>
                    <span className={warranty.status === 'expired' ? 'text-red-600' : 
                                   warranty.status === 'expiring' ? 'text-yellow-600' : 'text-green-600'}>
                      {warranty.status === 'expired' ? 
                        `${Math.abs(daysRemaining)} days ago` : 
                        `${daysRemaining} days`}
                    </span>
                  </div>
                </div>
                
                {warranty.notes && (
                  <p className="text-sm text-muted-foreground border-t pt-3 line-clamp-2">
                    {warranty.notes}
                  </p>
                )}
                
                <div className="flex justify-between pt-4 border-t">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => openEditSheet(warranty)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setDeleteWarrantyId(warranty.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredWarranties.length === 0 && (
        <div className="text-center py-12">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No warranties found matching your criteria.</p>
        </div>
      )}

      {/* Edit Warranty Sheet */}
      <Sheet open={!!editingWarranty} onOpenChange={() => setEditingWarranty(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Warranty</SheetTitle>
            <SheetDescription>Update warranty information</SheetDescription>
          </SheetHeader>
          {editingWarranty && (
            <form onSubmit={handleEditWarranty} className="space-y-4 mt-6">
              <div>
                <Label htmlFor="edit-productId">Product</Label>
                <Select name="productId" defaultValue={editingWarranty.productId} required>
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
                <Label htmlFor="edit-provider">Warranty Provider</Label>
                <Input 
                  id="edit-provider" 
                  name="provider" 
                  defaultValue={editingWarranty.provider}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-startDate">Start Date</Label>
                  <Input 
                    id="edit-startDate" 
                    name="startDate" 
                    type="date" 
                    defaultValue={editingWarranty.startDate}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-endDate">End Date</Label>
                  <Input 
                    id="edit-endDate" 
                    name="endDate" 
                    type="date" 
                    defaultValue={editingWarranty.endDate}
                    required 
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea 
                  id="edit-notes" 
                  name="notes" 
                  defaultValue={editingWarranty.notes}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditingWarranty(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Warranty</Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteWarrantyId} onOpenChange={() => setDeleteWarrantyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the warranty record and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteWarrantyId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteWarrantyId && handleDeleteWarranty(deleteWarrantyId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Warranty
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}