import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { sampleAccessories, defaultAccessoryCategories } from '@/lib/accessoriesData';
import { formatCurrency, getUserCurrency } from '@/lib/utils';
import { Accessory, AccessoryCategory } from '@/types';
import { 
  Plus, 
  Search, 
  Filter, 
  Package, 
  Edit, 
  Trash2, 
  Eye,
  Cable,
  Battery,
  Mouse,
  HardDrive,
  Headphones,
  Wifi,
  AlertTriangle,
  CheckCircle,
  Minus,
  TrendingDown,
  Archive,
  MapPin,
  Grid3X3,
  List,
  FolderPlus,
  Settings
} from 'lucide-react';

const conditionColors: Record<string, string> = {
  new: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  good: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  fair: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  poor: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const categoryIcons: Record<string, any> = {
  'cables-adapters': Cable,
  'power-charging': Battery,
  'input-devices': Mouse,
  'storage-memory': HardDrive,
  'audio-video': Headphones,
  'network-connectivity': Wifi,
  'miscellaneous': Package,
};

const colorOptions = [
  '#3B82F6', '#14B8A6', '#F97316', '#8B5CF6', '#EF4444', 
  '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#84CC16'
];

export function AccessoryList() {
  const [accessories, setAccessories] = useState(sampleAccessories);
  const [accessoryCategories, setAccessoryCategories] = useState<AccessoryCategory[]>(defaultAccessoryCategories);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCondition, setSelectedCondition] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [viewingAccessory, setViewingAccessory] = useState<Accessory | null>(null);
  const [editingAccessory, setEditingAccessory] = useState<Accessory | null>(null);
  const [deleteAccessoryId, setDeleteAccessoryId] = useState<string | null>(null);
  const currency = getUserCurrency();

  const filteredAccessories = accessories.filter(accessory => {
    const matchesSearch = accessory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         accessory.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         accessory.model?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || accessory.category === selectedCategory;
    const matchesCondition = selectedCondition === 'all' || accessory.condition === selectedCondition;
    const matchesLocation = selectedLocation === 'all' || accessory.location === selectedLocation;
    return matchesSearch && matchesCategory && matchesCondition && matchesLocation;
  });

  const getAccessoriesByCategory = (categoryId: string) => {
    return accessories.filter(a => a.category === categoryId);
  };

  const getCategoryInfo = (categoryId: string) => {
    return accessoryCategories.find(c => c.id === categoryId);
  };

  const getCategoryColors = (categoryId: string) => {
    const category = getCategoryInfo(categoryId);
    return category ? `bg-opacity-20 text-opacity-80` : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  };

  const getTotalQuantity = () => {
    return accessories.reduce((total, accessory) => total + accessory.quantity, 0);
  };

  const getTotalValue = () => {
    return accessories.reduce((total, accessory) => total + (accessory.purchasePrice * accessory.quantity), 0);
  };

  const getLowStockItems = () => {
    return accessories.filter(accessory => accessory.quantity <= 1);
  };

  const getUniqueLocations = () => {
    return [...new Set(accessories.map(a => a.location))];
  };

  const handleAddAccessory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const compatibleDevicesString = formData.get('compatibleDevices') as string;
    const compatibleDevices = compatibleDevicesString 
      ? compatibleDevicesString.split(',').map(device => device.trim()).filter(Boolean)
      : [];
    
    const newAccessory: Accessory = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      brand: formData.get('brand') as string,
      model: formData.get('model') as string || undefined,
      category: formData.get('category') as string,
      quantity: parseInt(formData.get('quantity') as string),
      purchaseDate: formData.get('purchaseDate') as string,
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      location: formData.get('location') as string,
      condition: formData.get('condition') as Accessory['condition'],
      compatibleDevices: compatibleDevices.length > 0 ? compatibleDevices : undefined,
      notes: formData.get('notes') as string || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setAccessories([...accessories, newAccessory]);
    setIsAddDialogOpen(false);
  };

  const handleAddCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newCategory: AccessoryCategory = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      color: formData.get('color') as string,
      icon: formData.get('icon') as string,
      createdAt: new Date().toISOString(),
    };
    
    setAccessoryCategories([...accessoryCategories, newCategory]);
    setIsAddCategoryDialogOpen(false);
  };

  const handleEditAccessory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingAccessory) return;
    
    const formData = new FormData(event.currentTarget);
    const compatibleDevicesString = formData.get('compatibleDevices') as string;
    const compatibleDevices = compatibleDevicesString 
      ? compatibleDevicesString.split(',').map(device => device.trim()).filter(Boolean)
      : [];
    
    const updatedAccessory: Accessory = {
      ...editingAccessory,
      name: formData.get('name') as string,
      brand: formData.get('brand') as string,
      model: formData.get('model') as string || undefined,
      category: formData.get('category') as string,
      quantity: parseInt(formData.get('quantity') as string),
      purchaseDate: formData.get('purchaseDate') as string,
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      location: formData.get('location') as string,
      condition: formData.get('condition') as Accessory['condition'],
      compatibleDevices: compatibleDevices.length > 0 ? compatibleDevices : undefined,
      notes: formData.get('notes') as string || undefined,
      updatedAt: new Date().toISOString(),
    };
    
    setAccessories(accessories.map(a => a.id === editingAccessory.id ? updatedAccessory : a));
    setEditingAccessory(null);
  };

  const handleDeleteAccessory = (accessoryId: string) => {
    setAccessories(accessories.filter(a => a.id !== accessoryId));
    setDeleteAccessoryId(null);
  };

  const handleQuantityChange = (accessoryId: string, newQuantity: number) => {
    if (newQuantity < 0) return;
    
    setAccessories(accessories.map(a => 
      a.id === accessoryId 
        ? { ...a, quantity: newQuantity, updatedAt: new Date().toISOString() }
        : a
    ));
  };

  const openViewDialog = (accessory: Accessory) => {
    setViewingAccessory(accessory);
  };

  const openEditDialog = (accessory: Accessory) => {
    setEditingAccessory(accessory);
  };

  const renderTableView = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Brand</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Condition</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAccessories.map((accessory) => {
            const categoryInfo = getCategoryInfo(accessory.category);
            const CategoryIcon = categoryInfo ? categoryIcons[accessory.category] : Package;
            
            return (
              <TableRow key={accessory.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center space-x-2">
                    <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{accessory.name}</span>
                    {accessory.quantity <= 1 && (
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    )}
                  </div>
                </TableCell>
                <TableCell>{accessory.brand}</TableCell>
                <TableCell>{accessory.model || '-'}</TableCell>
                <TableCell>
                  <Badge 
                    variant="secondary"
                    style={{ backgroundColor: categoryInfo?.color + '20', color: categoryInfo?.color }}
                  >
                    {categoryInfo?.name || 'Unknown'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-6 w-6 p-0"
                      onClick={() => handleQuantityChange(accessory.id, accessory.quantity - 1)}
                      disabled={accessory.quantity <= 0}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="font-medium min-w-[2rem] text-center">{accessory.quantity}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-6 w-6 p-0"
                      onClick={() => handleQuantityChange(accessory.id, accessory.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {accessory.location}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge className={conditionColors[accessory.condition]} variant="secondary">
                    {accessory.condition}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openViewDialog(accessory)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openEditDialog(accessory)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setDeleteAccessoryId(accessory.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      
      {filteredAccessories.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No accessories found matching your criteria.</p>
        </div>
      )}
    </div>
  );

  const renderCardView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
      {filteredAccessories.map((accessory) => {
        const categoryInfo = getCategoryInfo(accessory.category);
        const CategoryIcon = categoryInfo ? categoryIcons[accessory.category] : Package;
        
        return (
          <Card key={accessory.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <CategoryIcon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">{accessory.name}</CardTitle>
                    <CardDescription>{accessory.brand} {accessory.model}</CardDescription>
                  </div>
                </div>
                <Badge 
                  variant="secondary"
                  style={{ backgroundColor: categoryInfo?.color + '20', color: categoryInfo?.color }}
                >
                  {categoryInfo?.name || 'Unknown'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Quantity:</span>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-6 w-6 p-0"
                      onClick={() => handleQuantityChange(accessory.id, accessory.quantity - 1)}
                      disabled={accessory.quantity <= 0}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="font-medium min-w-[2rem] text-center">{accessory.quantity}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-6 w-6 p-0"
                      onClick={() => handleQuantityChange(accessory.id, accessory.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Location:</span>
                  <span className="flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {accessory.location}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Condition:</span>
                  <Badge className={conditionColors[accessory.condition]} variant="secondary">
                    {accessory.condition}
                  </Badge>
                </div>
              </div>
              
              {accessory.quantity <= 1 && (
                <div className="flex items-center space-x-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm text-yellow-700 dark:text-yellow-300">Low stock</span>
                </div>
              )}
              
              <div className="flex justify-between pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => openViewDialog(accessory)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => openEditDialog(accessory)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setDeleteAccessoryId(accessory.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      {filteredAccessories.length === 0 && (
        <div className="col-span-full text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No accessories found matching your criteria.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accessories</h1>
          <p className="text-muted-foreground">Manage your cables, chargers, remotes, and other accessories</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FolderPlus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
                <DialogDescription>Create a new category for organizing accessories</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <Label htmlFor="category-name">Category Name</Label>
                  <Input id="category-name" name="name" placeholder="e.g., Gaming Accessories" required />
                </div>
                <div>
                  <Label htmlFor="category-description">Description</Label>
                  <Textarea 
                    id="category-description" 
                    name="description" 
                    placeholder="Describe what this category includes"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category-icon">Icon</Label>
                  <Select name="icon" defaultValue="Package">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Package">Package</SelectItem>
                      <SelectItem value="Cable">Cable</SelectItem>
                      <SelectItem value="Battery">Battery</SelectItem>
                      <SelectItem value="Mouse">Mouse</SelectItem>
                      <SelectItem value="HardDrive">Hard Drive</SelectItem>
                      <SelectItem value="Headphones">Headphones</SelectItem>
                      <SelectItem value="Wifi">WiFi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="category-color">Color</Label>
                  <div className="flex gap-2 mt-2">
                    {colorOptions.map((color) => (
                      <input
                        key={color}
                        type="radio"
                        name="color"
                        value={color}
                        required
                        className="hidden peer"
                        id={`category-color-${color}`}
                      />
                    ))}
                    {colorOptions.map((color) => (
                      <label
                        key={color}
                        htmlFor={`category-color-${color}`}
                        className="w-8 h-8 rounded-full cursor-pointer border-2 border-transparent peer-checked:border-gray-400 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddCategoryDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Category</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Accessory
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Accessory</DialogTitle>
                <DialogDescription>Add an accessory to your inventory</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddAccessory} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Accessory Name</Label>
                    <Input id="name" name="name" placeholder="e.g., USB-C Cable" required />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand</Label>
                    <Input id="brand" name="brand" placeholder="e.g., Apple, Anker" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="model">Model (Optional)</Label>
                    <Input id="model" name="model" placeholder="e.g., MX0K2ZM/A" />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select name="category" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {accessoryCategories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input 
                      id="quantity" 
                      name="quantity" 
                      type="number" 
                      min="1" 
                      defaultValue="1"
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="purchaseDate">Purchase Date</Label>
                    <Input id="purchaseDate" name="purchaseDate" type="date" required />
                  </div>
                  <div>
                    <Label htmlFor="purchasePrice">Price per Item</Label>
                    <Input 
                      id="purchasePrice" 
                      name="purchasePrice" 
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
                    <Label htmlFor="location">Location</Label>
                    <Input 
                      id="location" 
                      name="location" 
                      placeholder="e.g., Electronics Drawer"
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Select name="condition" defaultValue="new">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="compatibleDevices">Compatible Devices (Optional)</Label>
                  <Input 
                    id="compatibleDevices" 
                    name="compatibleDevices" 
                    placeholder="e.g., iPhone 14, MacBook Pro, iPad (comma-separated)"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    List devices this accessory works with, separated by commas
                  </p>
                </div>
                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea 
                    id="notes" 
                    name="notes" 
                    placeholder="Additional information, specifications, etc."
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Accessory</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalQuantity()}</div>
            <p className="text-xs text-muted-foreground">Across {accessories.length} types</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(getTotalValue(), currency)}</div>
            <p className="text-xs text-muted-foreground">Investment value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Archive className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accessoryCategories.length}</div>
            <p className="text-xs text-muted-foreground">Organized groups</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getLowStockItems().length}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="by-category">By Category</TabsTrigger>
          <TabsTrigger value="low-stock">Low Stock</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Filters and View Toggle */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search accessories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full lg:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {accessoryCategories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedCondition} onValueChange={setSelectedCondition}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Conditions</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="fair">Fair</SelectItem>
                <SelectItem value="poor">Poor</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {getUniqueLocations().map(location => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === 'cards' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
                className="rounded-r-none"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content based on view mode */}
          {viewMode === 'cards' ? renderCardView() : renderTableView()}
        </TabsContent>

        <TabsContent value="by-category" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {accessoryCategories.map(category => {
              const categoryAccessories = getAccessoriesByCategory(category.id);
              const CategoryIcon = categoryIcons[category.id] || Package;
              const totalItems = categoryAccessories.reduce((sum, acc) => sum + acc.quantity, 0);
              const totalValue = categoryAccessories.reduce((sum, acc) => sum + (acc.purchasePrice * acc.quantity), 0);
              
              return (
                <Card key={category.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CategoryIcon className="h-5 w-5" style={{ color: category.color }} />
                      {category.name}
                    </CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold">{categoryAccessories.length}</div>
                        <p className="text-xs text-muted-foreground">Types</p>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{totalItems}</div>
                        <p className="text-xs text-muted-foreground">Items</p>
                      </div>
                      <div>
                        <div className="text-lg font-bold">{formatCurrency(totalValue, currency)}</div>
                        <p className="text-xs text-muted-foreground">Value</p>
                      </div>
                    </div>
                    
                    {categoryAccessories.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Recent Items:</Label>
                        {categoryAccessories.slice(0, 3).map(accessory => (
                          <div key={accessory.id} className="flex justify-between text-sm">
                            <span className="truncate">{accessory.name}</span>
                            <span className="text-muted-foreground">×{accessory.quantity}</span>
                          </div>
                        ))}
                        {categoryAccessories.length > 3 && (
                          <p className="text-xs text-muted-foreground">
                            +{categoryAccessories.length - 3} more items
                          </p>
                        )}
                      </div>
                    )}
                    
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setActiveTab('overview');
                      }}
                    >
                      View All
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="low-stock" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Low Stock Alert
              </CardTitle>
              <CardDescription>Items with low quantity that may need restocking</CardDescription>
            </CardHeader>
            <CardContent>
              {getLowStockItems().length > 0 ? (
                <div className="space-y-4">
                  {getLowStockItems().map(accessory => (
                    <div key={accessory.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                        <div>
                          <p className="font-medium">{accessory.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {accessory.brand} • {accessory.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge variant="destructive">
                          {accessory.quantity} remaining
                        </Badge>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleQuantityChange(accessory.id, accessory.quantity + 1)}
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Restock
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openEditDialog(accessory)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <p className="text-muted-foreground">All accessories are well stocked!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Accessory Dialog */}
      <Dialog open={!!viewingAccessory} onOpenChange={() => setViewingAccessory(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {viewingAccessory?.name}
            </DialogTitle>
            <DialogDescription>Accessory details and specifications</DialogDescription>
          </DialogHeader>
          {viewingAccessory && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Brand</Label>
                  <p className="text-sm">{viewingAccessory.brand}</p>
                </div>
                {viewingAccessory.model && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Model</Label>
                    <p className="text-sm">{viewingAccessory.model}</p>
                  </div>
                )}
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Category</Label>
                  <Badge 
                    variant="secondary"
                    style={{ 
                      backgroundColor: getCategoryInfo(viewingAccessory.category)?.color + '20', 
                      color: getCategoryInfo(viewingAccessory.category)?.color 
                    }}
                  >
                    {getCategoryInfo(viewingAccessory.category)?.name || 'Unknown'}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Condition</Label>
                  <Badge className={conditionColors[viewingAccessory.condition]} variant="secondary">
                    {viewingAccessory.condition}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Quantity</Label>
                  <p className="text-sm font-medium">{viewingAccessory.quantity}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Unit Price</Label>
                  <p className="text-sm font-medium">{formatCurrency(viewingAccessory.purchasePrice, currency)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Total Value</Label>
                  <p className="text-sm font-medium">
                    {formatCurrency(viewingAccessory.purchasePrice * viewingAccessory.quantity, currency)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Purchase Date</Label>
                  <p className="text-sm">{new Date(viewingAccessory.purchaseDate).toLocaleDateString()}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-sm font-medium text-muted-foreground">Location</Label>
                  <p className="text-sm flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {viewingAccessory.location}
                  </p>
                </div>
              </div>
              
              {viewingAccessory.compatibleDevices && viewingAccessory.compatibleDevices.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Compatible Devices</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {viewingAccessory.compatibleDevices.map((device, index) => (
                      <Badge key={index} variant="outline">{device}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {viewingAccessory.notes && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
                  <p className="text-sm mt-1 p-3 bg-muted rounded-md">{viewingAccessory.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Accessory Dialog */}
      <Dialog open={!!editingAccessory} onOpenChange={() => setEditingAccessory(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Accessory</DialogTitle>
            <DialogDescription>Update accessory information</DialogDescription>
          </DialogHeader>
          {editingAccessory && (
            <form onSubmit={handleEditAccessory} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Accessory Name</Label>
                  <Input 
                    id="edit-name" 
                    name="name" 
                    defaultValue={editingAccessory.name}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-brand">Brand</Label>
                  <Input 
                    id="edit-brand" 
                    name="brand" 
                    defaultValue={editingAccessory.brand}
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-model">Model</Label>
                  <Input 
                    id="edit-model" 
                    name="model" 
                    defaultValue={editingAccessory.model}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-category">Category</Label>
                  <Select name="category" defaultValue={editingAccessory.category}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {accessoryCategories.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-quantity">Quantity</Label>
                  <Input 
                    id="edit-quantity" 
                    name="quantity" 
                    type="number" 
                    min="0" 
                    defaultValue={editingAccessory.quantity}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-purchaseDate">Purchase Date</Label>
                  <Input 
                    id="edit-purchaseDate" 
                    name="purchaseDate" 
                    type="date" 
                    defaultValue={editingAccessory.purchaseDate}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-purchasePrice">Price per Item</Label>
                  <Input 
                    id="edit-purchasePrice" 
                    name="purchasePrice" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    defaultValue={editingAccessory.purchasePrice}
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-location">Location</Label>
                  <Input 
                    id="edit-location" 
                    name="location" 
                    defaultValue={editingAccessory.location}
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="edit-condition">Condition</Label>
                  <Select name="condition" defaultValue={editingAccessory.condition}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-compatibleDevices">Compatible Devices</Label>
                <Input 
                  id="edit-compatibleDevices" 
                  name="compatibleDevices" 
                  defaultValue={editingAccessory.compatibleDevices?.join(', ')}
                  placeholder="e.g., iPhone 14, MacBook Pro, iPad (comma-separated)"
                />
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea 
                  id="edit-notes" 
                  name="notes" 
                  defaultValue={editingAccessory.notes}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingAccessory(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Accessory</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteAccessoryId} onOpenChange={() => setDeleteAccessoryId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the accessory and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteAccessoryId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteAccessoryId && handleDeleteAccessory(deleteAccessoryId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Accessory
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}