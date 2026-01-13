import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { defaultDigitalProductCategories, sampleDigitalProducts } from '@/lib/digitalProductsData';
import { DigitalProduct, DigitalProductCategory } from '@/types';
import { formatCurrency, getUserCurrency } from '@/lib/utils';
import { 
  Plus, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Edit, 
  Trash2, 
  Eye,
  ExternalLink,
  Key,
  Calendar,
  Users,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  DollarSign,
  TrendingUp,
  Monitor,
  FileText,
  Palette,
  Code,
  Shield,
  Gamepad2,
  Cloud,
  GraduationCap,
  Play,
  Settings,
  Copy,
  X
} from 'lucide-react';

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  trial: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

const licenseTypeColors = {
  perpetual: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  subscription: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  trial: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  free: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

const iconMap = {
  Monitor,
  FileText,
  Palette,
  Code,
  Shield,
  Gamepad2,
  Cloud,
  GraduationCap,
  Play,
  Settings,
};

const colorOptions = [
  '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#14B8A6',
  '#06B6D4', '#84CC16', '#EC4899', '#6B7280'
];

const iconOptions = [
  'Monitor', 'FileText', 'Palette', 'Code', 'Shield', 'Gamepad2',
  'Cloud', 'GraduationCap', 'Play', 'Settings'
];

export function DigitalProductList() {
  const [digitalProducts, setDigitalProducts] = useState(sampleDigitalProducts);
  const [categories, setCategories] = useState<DigitalProductCategory[]>(defaultDigitalProductCategories);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedLicenseType, setSelectedLicenseType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table'); // Default to table view
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DigitalProduct | null>(null);
  const [viewingProduct, setViewingProduct] = useState<DigitalProduct | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
  const [copiedLicense, setCopiedLicense] = useState<string | null>(null);

  const currency = getUserCurrency();

  const filteredProducts = digitalProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.platform.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || product.status === selectedStatus;
    const matchesLicenseType = selectedLicenseType === 'all' || product.licenseType === selectedLicenseType;
    return matchesSearch && matchesCategory && matchesStatus && matchesLicenseType;
  });

  const getCategoryInfo = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category || { name: 'Unknown', color: '#6B7280', icon: 'Settings' };
  };

  const getExpiryStatus = (product: DigitalProduct) => {
    if (product.licenseType === 'perpetual' || product.licenseType === 'free') return null;
    
    const expiryDate = product.subscriptionDetails?.renewalDate || product.expiryDate;
    if (!expiryDate) return null;
    
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'expired', days: Math.abs(diffDays) };
    if (diffDays <= 30) return { status: 'expiring', days: diffDays };
    return { status: 'active', days: diffDays };
  };

  const handleAddProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const licenseType = formData.get('licenseType') as DigitalProduct['licenseType'];
    const isSubscription = licenseType === 'subscription';
    
    const newProduct: DigitalProduct = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      vendor: formData.get('vendor') as string,
      version: formData.get('version') as string,
      platform: formData.get('platform') as string,
      category: formData.get('category') as string,
      purchaseDate: formData.get('purchaseDate') as string,
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      purchasePlatform: formData.get('purchasePlatform') as string,
      licenseType,
      licenseKey: formData.get('licenseKey') as string,
      maxUsers: parseInt(formData.get('maxUsers') as string),
      currentUsers: parseInt(formData.get('currentUsers') as string),
      subscriptionDetails: isSubscription ? {
        renewalDate: formData.get('renewalDate') as string,
        billingCycle: formData.get('billingCycle') as 'monthly' | 'quarterly' | 'yearly' | 'lifetime',
        autoRenewal: formData.get('autoRenewal') === 'on',
        nextBillingAmount: formData.get('nextBillingAmount') ? parseFloat(formData.get('nextBillingAmount') as string) : undefined,
      } : undefined,
      downloadUrl: formData.get('downloadUrl') as string,
      systemRequirements: formData.get('systemRequirements') as string,
      installationNotes: formData.get('installationNotes') as string,
      status: 'active',
      expiryDate: formData.get('expiryDate') as string,
      notes: formData.get('notes') as string,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setDigitalProducts([...digitalProducts, newProduct]);
    setIsAddSheetOpen(false);
  };

  const handleEditProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProduct) return;
    
    const formData = new FormData(event.currentTarget);
    const licenseType = formData.get('licenseType') as DigitalProduct['licenseType'];
    const isSubscription = licenseType === 'subscription';
    
    const updatedProduct: DigitalProduct = {
      ...editingProduct,
      name: formData.get('name') as string,
      vendor: formData.get('vendor') as string,
      version: formData.get('version') as string,
      platform: formData.get('platform') as string,
      category: formData.get('category') as string,
      purchaseDate: formData.get('purchaseDate') as string,
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      purchasePlatform: formData.get('purchasePlatform') as string,
      licenseType,
      licenseKey: formData.get('licenseKey') as string,
      maxUsers: parseInt(formData.get('maxUsers') as string),
      currentUsers: parseInt(formData.get('currentUsers') as string),
      subscriptionDetails: isSubscription ? {
        renewalDate: formData.get('renewalDate') as string,
        billingCycle: formData.get('billingCycle') as 'monthly' | 'quarterly' | 'yearly' | 'lifetime',
        autoRenewal: formData.get('autoRenewal') === 'on',
        nextBillingAmount: formData.get('nextBillingAmount') ? parseFloat(formData.get('nextBillingAmount') as string) : undefined,
      } : undefined,
      downloadUrl: formData.get('downloadUrl') as string,
      systemRequirements: formData.get('systemRequirements') as string,
      installationNotes: formData.get('installationNotes') as string,
      expiryDate: formData.get('expiryDate') as string,
      notes: formData.get('notes') as string,
      updatedAt: new Date().toISOString(),
    };
    
    setDigitalProducts(digitalProducts.map(p => p.id === editingProduct.id ? updatedProduct : p));
    setEditingProduct(null);
  };

  const handleDeleteProduct = (productId: string) => {
    setDigitalProducts(digitalProducts.filter(p => p.id !== productId));
    setDeleteProductId(null);
  };

  const handleAddCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newCategory: DigitalProductCategory = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      color: formData.get('color') as string,
      icon: formData.get('icon') as string,
      createdAt: new Date().toISOString(),
    };
    
    setCategories([...categories, newCategory]);
    setIsAddCategoryDialogOpen(false);
  };

  const copyLicenseKey = (licenseKey: string, productId: string) => {
    navigator.clipboard.writeText(licenseKey);
    setCopiedLicense(productId);
    setTimeout(() => setCopiedLicense(null), 2000);
  };

  const getTotalValue = () => digitalProducts.reduce((sum, product) => sum + product.purchasePrice, 0);
  const getActiveSubscriptions = () => digitalProducts.filter(p => p.licenseType === 'subscription' && p.status === 'active').length;
  const getExpiringCount = () => digitalProducts.filter(p => {
    const expiry = getExpiryStatus(p);
    return expiry?.status === 'expiring';
  }).length;
  const getMonthlySubscriptionCost = () => {
    return digitalProducts
      .filter(p => p.licenseType === 'subscription' && p.status === 'active')
      .reduce((sum, product) => {
        if (!product.subscriptionDetails) return sum;
        const { billingCycle, nextBillingAmount } = product.subscriptionDetails;
        const amount = nextBillingAmount || product.purchasePrice;
        
        switch (billingCycle) {
          case 'monthly': return sum + amount;
          case 'quarterly': return sum + (amount / 3);
          case 'yearly': return sum + (amount / 12);
          default: return sum;
        }
      }, 0);
  };

  const renderCardView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
      {filteredProducts.map((product) => {
        const categoryInfo = getCategoryInfo(product.category);
        const IconComponent = iconMap[categoryInfo.icon as keyof typeof iconMap] || Settings;
        const expiryStatus = getExpiryStatus(product);
        
        return (
          <Card key={product.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div 
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: categoryInfo.color + '20', color: categoryInfo.color }}
                  >
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <CardDescription>{product.vendor} • {product.platform}</CardDescription>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <Badge className={licenseTypeColors[product.licenseType]} variant="secondary">
                    {product.licenseType}
                  </Badge>
                  <Badge className={statusColors[product.status]} variant="secondary">
                    {product.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Version:</span>
                  <span>{product.version || 'N/A'}</span>
                </div>
                {product.licenseType === 'subscription' && product.subscriptionDetails && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Next Renewal:</span>
                    <span className={expiryStatus?.status === 'expiring' ? 'text-yellow-600' : ''}>
                      {new Date(product.subscriptionDetails.renewalDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Users:</span>
                  <span>{product.currentUsers}/{product.maxUsers}</span>
                </div>
                {product.currentUsers < product.maxUsers && (
                  <Progress value={(product.currentUsers / product.maxUsers) * 100} className="h-2" />
                )}
              </div>
              
              {expiryStatus && expiryStatus.status === 'expiring' && (
                <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-700 dark:text-yellow-300">
                      Expires in {expiryStatus.days} days
                    </span>
                  </div>
                </div>
              )}
              
              <div className="flex justify-between pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setViewingProduct(product)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingProduct(product)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setDeleteProductId(product.id)}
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
  );

  const renderTableView = () => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Vendor</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>License Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Users</TableHead>
            <TableHead>Renewal/Expiry</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredProducts.map((product) => {
            const categoryInfo = getCategoryInfo(product.category);
            const IconComponent = iconMap[categoryInfo.icon as keyof typeof iconMap] || Settings;
            const expiryStatus = getExpiryStatus(product);
            
            return (
              <TableRow key={product.id} className="hover:bg-muted/50">
                <TableCell>
                  <div className="flex items-center space-x-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: categoryInfo.color + '20', color: categoryInfo.color }}
                    >
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground">{product.version || 'N/A'} • {product.platform}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{product.vendor}</TableCell>
                <TableCell>
                  <Badge 
                    variant="secondary" 
                    style={{ backgroundColor: categoryInfo.color + '20', color: categoryInfo.color }}
                  >
                    {categoryInfo.name}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={licenseTypeColors[product.licenseType]} variant="secondary">
                    {product.licenseType}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[product.status]} variant="secondary">
                    {product.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{product.currentUsers}/{product.maxUsers}</span>
                    {product.currentUsers < product.maxUsers && (
                      <div className="w-16">
                        <Progress value={(product.currentUsers / product.maxUsers) * 100} className="h-2" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {product.licenseType === 'subscription' && product.subscriptionDetails ? (
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm ${expiryStatus?.status === 'expiring' ? 'text-yellow-600' : ''}`}>
                        {new Date(product.subscriptionDetails.renewalDate).toLocaleDateString()}
                      </span>
                      {expiryStatus?.status === 'expiring' && (
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>
                  ) : product.expiryDate ? (
                    <span className="text-sm">{new Date(product.expiryDate).toLocaleDateString()}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">N/A</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setViewingProduct(product)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingProduct(product)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setDeleteProductId(product.id)}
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
    </div>
  );

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Digital Products</h1>
          <p className="text-muted-foreground">Manage software, subscriptions, and digital purchases</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
                <DialogDescription>Create a custom category for digital products</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <Label htmlFor="name">Category Name</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" />
                </div>
                <div>
                  <Label htmlFor="color">Color</Label>
                  <div className="flex gap-2 mt-2">
                    {colorOptions.map((color) => (
                      <label key={color} className="cursor-pointer">
                        <input
                          type="radio"
                          name="color"
                          value={color}
                          required
                          className="hidden peer"
                        />
                        <div
                          className="w-8 h-8 rounded-full border-2 border-transparent peer-checked:border-gray-400 hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                        />
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="icon">Icon</Label>
                  <Select name="icon" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map(icon => (
                        <SelectItem key={icon} value={icon}>
                          {icon}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
          <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
            <SheetTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Digital Product
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[800px] sm:max-w-[800px] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Add New Digital Product</SheetTitle>
                <SheetDescription>Add software, subscription, or digital purchase</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleAddProduct} className="space-y-4 mt-6">
                <Tabs defaultValue="basic" className="space-y-4">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="license">License & Access</TabsTrigger>
                    <TabsTrigger value="additional">Additional Details</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Product Name</Label>
                        <Input id="name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="vendor">Vendor/Developer</Label>
                        <Input id="vendor" name="vendor" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="version">Version</Label>
                        <Input id="version" name="version" placeholder="e.g., 2023, v1.5.2" />
                      </div>
                      <div>
                        <Label htmlFor="platform">Platform</Label>
                        <Input id="platform" name="platform" placeholder="e.g., Windows, macOS, Web" required />
                      </div>
                    </div>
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
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="purchaseDate">Purchase Date</Label>
                        <Input id="purchaseDate" name="purchaseDate" type="date" required />
                      </div>
                      <div>
                        <Label htmlFor="purchasePrice">Purchase Price ({currency})</Label>
                        <Input 
                          id="purchasePrice" 
                          name="purchasePrice" 
                          type="number" 
                          step="0.01" 
                          min="0"
                          required 
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="purchasePlatform">Purchase Platform</Label>
                      <Input id="purchasePlatform" name="purchasePlatform" placeholder="e.g., Steam, App Store, Direct" required />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="license" className="space-y-4">
                    <div>
                      <Label htmlFor="licenseType">License Type</Label>
                      <Select name="licenseType" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select license type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="perpetual">Perpetual License</SelectItem>
                          <SelectItem value="subscription">Subscription</SelectItem>
                          <SelectItem value="trial">Trial</SelectItem>
                          <SelectItem value="free">Free</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="licenseKey">License Key</Label>
                      <Input id="licenseKey" name="licenseKey" placeholder="Product license key or activation code" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="maxUsers">Maximum Users</Label>
                        <Input id="maxUsers" name="maxUsers" type="number" min="1" defaultValue="1" required />
                      </div>
                      <div>
                        <Label htmlFor="currentUsers">Current Users</Label>
                        <Input id="currentUsers" name="currentUsers" type="number" min="0" defaultValue="1" required />
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <h3 className="text-lg font-medium mb-3">Subscription Details (if applicable)</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="renewalDate">Renewal/Expiry Date</Label>
                          <Input id="renewalDate" name="renewalDate" type="date" />
                        </div>
                        <div>
                          <Label htmlFor="billingCycle">Billing Cycle</Label>
                          <Select name="billingCycle">
                            <SelectTrigger>
                              <SelectValue placeholder="Select cycle" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="quarterly">Quarterly</SelectItem>
                              <SelectItem value="yearly">Yearly</SelectItem>
                              <SelectItem value="lifetime">Lifetime</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <Label htmlFor="nextBillingAmount">Next Billing Amount</Label>
                          <Input id="nextBillingAmount" name="nextBillingAmount" type="number" step="0.01" min="0" />
                        </div>
                        <div className="flex items-center space-x-2 mt-6">
                          <input type="checkbox" id="autoRenewal" name="autoRenewal" />
                          <Label htmlFor="autoRenewal">Auto Renewal Enabled</Label>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="additional" className="space-y-4">
                    <div>
                      <Label htmlFor="downloadUrl">Download URL</Label>
                      <Input id="downloadUrl" name="downloadUrl" placeholder="https://..." />
                    </div>
                    <div>
                      <Label htmlFor="systemRequirements">System Requirements</Label>
                      <Textarea id="systemRequirements" name="systemRequirements" placeholder="Minimum system requirements..." />
                    </div>
                    <div>
                      <Label htmlFor="installationNotes">Installation Notes</Label>
                      <Textarea id="installationNotes" name="installationNotes" placeholder="Installation instructions, tips..." />
                    </div>
                    <div>
                      <Label htmlFor="expiryDate">Expiry Date (for trials)</Label>
                      <Input id="expiryDate" name="expiryDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea id="notes" name="notes" placeholder="Any additional information..." />
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Product</Button>
                </div>
              </form>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{digitalProducts.length}</div>
            <p className="text-xs text-muted-foreground">Digital assets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(getTotalValue(), currency)}</div>
            <p className="text-xs text-muted-foreground">Investment value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <RefreshCw className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveSubscriptions()}</div>
            <p className="text-xs text-muted-foreground">Recurring payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(getMonthlySubscriptionCost(), currency)}</div>
            <p className="text-xs text-muted-foreground">Subscription costs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getExpiringCount()}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and View Toggle */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search digital products..."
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
            {categories.map(category => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-full lg:w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedLicenseType} onValueChange={setSelectedLicenseType}>
          <SelectTrigger className="w-full lg:w-36">
            <SelectValue placeholder="License" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="perpetual">Perpetual</SelectItem>
            <SelectItem value="subscription">Subscription</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="free">Free</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex border rounded-lg">
          <Button
            variant={viewMode === 'table' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('table')}
            className="rounded-r-none"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('card')}
            className="rounded-l-none"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Products Display */}
      {viewMode === 'table' ? renderTableView() : renderCardView()}

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No digital products found matching your criteria.</p>
        </div>
      )}

      {/* View Product Sheet */}
      <Sheet open={!!viewingProduct} onOpenChange={() => setViewingProduct(null)}>
        <SheetContent className="w-[800px] sm:max-w-[800px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              {viewingProduct?.name}
            </SheetTitle>
            <SheetDescription>
              Digital product details and information
            </SheetDescription>
          </SheetHeader>
          
          {viewingProduct && (
            <div className="mt-6 space-y-6">
              {/* Product Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Product Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Vendor</Label>
                      <p className="text-sm">{viewingProduct.vendor}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Version</Label>
                      <p className="text-sm">{viewingProduct.version || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Platform</Label>
                      <p className="text-sm">{viewingProduct.platform}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Category</Label>
                      <Badge 
                        variant="secondary" 
                        style={{ 
                          backgroundColor: getCategoryInfo(viewingProduct.category).color + '20', 
                          color: getCategoryInfo(viewingProduct.category).color 
                        }}
                      >
                        {getCategoryInfo(viewingProduct.category).name}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Purchase Date</Label>
                      <p className="text-sm">{new Date(viewingProduct.purchaseDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Purchase Price</Label>
                      <p className="text-sm font-medium">{formatCurrency(viewingProduct.purchasePrice, currency)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Purchase Platform</Label>
                      <p className="text-sm">{viewingProduct.purchasePlatform}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                      <Badge className={statusColors[viewingProduct.status]} variant="secondary">
                        {viewingProduct.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* License Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    License & Access
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">License Type</Label>
                      <Badge className={licenseTypeColors[viewingProduct.licenseType]} variant="secondary">
                        {viewingProduct.licenseType}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Users</Label>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{viewingProduct.currentUsers}/{viewingProduct.maxUsers}</span>
                        <Progress value={(viewingProduct.currentUsers / viewingProduct.maxUsers) * 100} className="h-2 flex-1" />
                      </div>
                    </div>
                  </div>
                  
                  {viewingProduct.licenseKey && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">License Key</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <code className="text-sm bg-muted px-2 py-1 rounded">{viewingProduct.licenseKey}</code>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => copyLicenseKey(viewingProduct.licenseKey!, viewingProduct.id)}
                        >
                          {copiedLicense === viewingProduct.id ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {viewingProduct.downloadUrl && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Download URL</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <a 
                          href={viewingProduct.downloadUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline truncate"
                        >
                          {viewingProduct.downloadUrl}
                        </a>
                        <Button variant="outline" size="sm" asChild>
                          <a href={viewingProduct.downloadUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Subscription Details */}
              {viewingProduct.subscriptionDetails && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <RefreshCw className="h-5 w-5" />
                      Subscription Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Renewal Date</Label>
                        <p className="text-sm">{new Date(viewingProduct.subscriptionDetails.renewalDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Billing Cycle</Label>
                        <p className="text-sm">{viewingProduct.subscriptionDetails.billingCycle}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Auto Renewal</Label>
                        <Badge variant={viewingProduct.subscriptionDetails.autoRenewal ? 'secondary' : 'destructive'}>
                          {viewingProduct.subscriptionDetails.autoRenewal ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </div>
                      {viewingProduct.subscriptionDetails.nextBillingAmount && (
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Next Billing Amount</Label>
                          <p className="text-sm font-medium">{formatCurrency(viewingProduct.subscriptionDetails.nextBillingAmount, currency)}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Technical Details */}
              {(viewingProduct.systemRequirements || viewingProduct.installationNotes) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Technical Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {viewingProduct.systemRequirements && (
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">System Requirements</Label>
                        <p className="text-sm mt-1 p-3 bg-muted rounded-md">{viewingProduct.systemRequirements}</p>
                      </div>
                    )}
                    {viewingProduct.installationNotes && (
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Installation Notes</Label>
                        <p className="text-sm mt-1 p-3 bg-muted rounded-md">{viewingProduct.installationNotes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Additional Notes */}
              {viewingProduct.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm p-3 bg-muted rounded-md">{viewingProduct.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Product Sheet */}
      <Sheet open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
        <SheetContent className="w-[800px] sm:max-w-[800px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Digital Product</SheetTitle>
            <SheetDescription>Update product information</SheetDescription>
          </SheetHeader>
          {editingProduct && (
            <form onSubmit={handleEditProduct} className="space-y-4 mt-6">
              <Tabs defaultValue="basic" className="space-y-4">
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="license">License & Access</TabsTrigger>
                  <TabsTrigger value="additional">Additional Details</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-name">Product Name</Label>
                      <Input 
                        id="edit-name" 
                        name="name" 
                        defaultValue={editingProduct.name}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-vendor">Vendor/Developer</Label>
                      <Input 
                        id="edit-vendor" 
                        name="vendor" 
                        defaultValue={editingProduct.vendor}
                        required 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-version">Version</Label>
                      <Input 
                        id="edit-version" 
                        name="version" 
                        defaultValue={editingProduct.version}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-platform">Platform</Label>
                      <Input 
                        id="edit-platform" 
                        name="platform" 
                        defaultValue={editingProduct.platform}
                        required 
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="edit-category">Category</Label>
                    <Select name="category" defaultValue={editingProduct.category}>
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
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-purchaseDate">Purchase Date</Label>
                      <Input 
                        id="edit-purchaseDate" 
                        name="purchaseDate" 
                        type="date" 
                        defaultValue={editingProduct.purchaseDate}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-purchasePrice">Purchase Price ({currency})</Label>
                      <Input 
                        id="edit-purchasePrice" 
                        name="purchasePrice" 
                        type="number" 
                        step="0.01" 
                        min="0"
                        defaultValue={editingProduct.purchasePrice}
                        required 
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="edit-purchasePlatform">Purchase Platform</Label>
                    <Input 
                      id="edit-purchasePlatform" 
                      name="purchasePlatform" 
                      defaultValue={editingProduct.purchasePlatform}
                      required 
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="license" className="space-y-4">
                  <div>
                    <Label htmlFor="edit-licenseType">License Type</Label>
                    <Select name="licenseType" defaultValue={editingProduct.licenseType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="perpetual">Perpetual License</SelectItem>
                        <SelectItem value="subscription">Subscription</SelectItem>
                        <SelectItem value="trial">Trial</SelectItem>
                        <SelectItem value="free">Free</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="edit-licenseKey">License Key</Label>
                    <Input 
                      id="edit-licenseKey" 
                      name="licenseKey" 
                      defaultValue={editingProduct.licenseKey}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-maxUsers">Maximum Users</Label>
                      <Input 
                        id="edit-maxUsers" 
                        name="maxUsers" 
                        type="number" 
                        min="1" 
                        defaultValue={editingProduct.maxUsers}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-currentUsers">Current Users</Label>
                      <Input 
                        id="edit-currentUsers" 
                        name="currentUsers" 
                        type="number" 
                        min="0" 
                        defaultValue={editingProduct.currentUsers}
                        required 
                      />
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h3 className="text-lg font-medium mb-3">Subscription Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-renewalDate">Renewal/Expiry Date</Label>
                        <Input 
                          id="edit-renewalDate" 
                          name="renewalDate" 
                          type="date" 
                          defaultValue={editingProduct.subscriptionDetails?.renewalDate}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-billingCycle">Billing Cycle</Label>
                        <Select name="billingCycle" defaultValue={editingProduct.subscriptionDetails?.billingCycle}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select cycle" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                            <SelectItem value="lifetime">Lifetime</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <Label htmlFor="edit-nextBillingAmount">Next Billing Amount</Label>
                        <Input 
                          id="edit-nextBillingAmount" 
                          name="nextBillingAmount" 
                          type="number" 
                          step="0.01" 
                          min="0" 
                          defaultValue={editingProduct.subscriptionDetails?.nextBillingAmount}
                        />
                      </div>
                      <div className="flex items-center space-x-2 mt-6">
                        <input 
                          type="checkbox" 
                          id="edit-autoRenewal" 
                          name="autoRenewal" 
                          defaultChecked={editingProduct.subscriptionDetails?.autoRenewal}
                        />
                        <Label htmlFor="edit-autoRenewal">Auto Renewal Enabled</Label>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="additional" className="space-y-4">
                  <div>
                    <Label htmlFor="edit-downloadUrl">Download URL</Label>
                    <Input 
                      id="edit-downloadUrl" 
                      name="downloadUrl" 
                      defaultValue={editingProduct.downloadUrl}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-systemRequirements">System Requirements</Label>
                    <Textarea 
                      id="edit-systemRequirements" 
                      name="systemRequirements" 
                      defaultValue={editingProduct.systemRequirements}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-installationNotes">Installation Notes</Label>
                    <Textarea 
                      id="edit-installationNotes" 
                      name="installationNotes" 
                      defaultValue={editingProduct.installationNotes}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-expiryDate">Expiry Date</Label>
                    <Input 
                      id="edit-expiryDate" 
                      name="expiryDate" 
                      type="date" 
                      defaultValue={editingProduct.expiryDate}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-notes">Additional Notes</Label>
                    <Textarea 
                      id="edit-notes" 
                      name="notes" 
                      defaultValue={editingProduct.notes}
                    />
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setEditingProduct(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Product</Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteProductId} onOpenChange={() => setDeleteProductId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the digital product and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteProductId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteProductId && handleDeleteProduct(deleteProductId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}