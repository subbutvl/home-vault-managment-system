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
import { sampleLocations } from '@/lib/settingsData';
import { sampleProducts } from '@/lib/data';
import { Location } from '@/types';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Home, 
  Building, 
  Archive,
  Move,
  Camera,
  Eye
} from 'lucide-react';

const locationTypeColors = {
  room: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  area: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  storage: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
};

const locationTypeIcons = {
  room: Home,
  area: Building,
  storage: Archive,
};

export function Locations() {
  const [locations, setLocations] = useState(sampleLocations);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [viewingLocation, setViewingLocation] = useState<Location | null>(null);
  const [deleteLocationId, setDeleteLocationId] = useState<string | null>(null);

  const filteredLocations = locations.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || location.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getProductsInLocation = (locationName: string) => {
    return sampleProducts.filter(product => product.location === locationName);
  };

  const getTotalValueInLocation = (locationName: string) => {
    const products = getProductsInLocation(locationName);
    return products.reduce((total, product) => total + product.purchasePrice, 0);
  };

  const handleAddLocation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newLocation: Location = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as 'room' | 'area' | 'storage',
      parentLocationId: formData.get('parentLocationId') as string || undefined,
      createdAt: new Date().toISOString(),
    };
    
    setLocations([...locations, newLocation]);
    setIsAddDialogOpen(false);
  };

  const handleEditLocation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingLocation) return;
    
    const formData = new FormData(event.currentTarget);
    
    const updatedLocation: Location = {
      ...editingLocation,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as 'room' | 'area' | 'storage',
      parentLocationId: formData.get('parentLocationId') as string || undefined,
    };
    
    setLocations(locations.map(l => l.id === editingLocation.id ? updatedLocation : l));
    setEditingLocation(null);
  };

  const handleDeleteLocation = (locationId: string) => {
    const location = locations.find(l => l.id === locationId);
    if (!location) return;
    
    const productsInLocation = getProductsInLocation(location.name);
    if (productsInLocation.length > 0) {
      return; // This will be handled by the confirmation dialog
    }
    
    setLocations(locations.filter(l => l.id !== locationId));
    setDeleteLocationId(null);
  };

  const attemptDeleteLocation = (locationId: string) => {
    const location = locations.find(l => l.id === locationId);
    if (!location) return;
    
    const productsInLocation = getProductsInLocation(location.name);
    if (productsInLocation.length > 0) {
      alert(`Cannot delete location. It contains ${productsInLocation.length} product(s).`);
      return;
    }
    
    setDeleteLocationId(locationId);
  };

  const getLocationStats = () => {
    const totalLocations = locations.length;
    const roomCount = locations.filter(l => l.type === 'room').length;
    const areaCount = locations.filter(l => l.type === 'area').length;
    const storageCount = locations.filter(l => l.type === 'storage').length;
    
    return { totalLocations, roomCount, areaCount, storageCount };
  };

  const stats = getLocationStats();

  const recentMoves = [
    { product: 'Gaming Console', from: 'Basement', to: 'Living Room', date: '2024-01-15' },
    { product: 'Office Chair', from: 'Living Room', to: 'Home Office', date: '2024-01-10' },
  ];

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Locations</h1>
          <p className="text-muted-foreground">Manage rooms, areas, and storage spaces</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Location
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Location</DialogTitle>
              <DialogDescription>Create a new room, area, or storage space</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddLocation} className="space-y-4">
              <div>
                <Label htmlFor="name">Location Name</Label>
                <Input id="name" name="name" placeholder="e.g., Master Bedroom, Garage" required />
              </div>
              <div>
                <Label htmlFor="type">Location Type</Label>
                <Select name="type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="room">Room</SelectItem>
                    <SelectItem value="area">Area</SelectItem>
                    <SelectItem value="storage">Storage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="parentLocationId">Parent Location (Optional)</Label>
                <Select name="parentLocationId">
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map(location => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Brief description of the location" />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Location</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLocations}</div>
            <p className="text-xs text-muted-foreground">Defined spaces</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rooms</CardTitle>
            <Home className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.roomCount}</div>
            <p className="text-xs text-muted-foreground">Living spaces</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Areas</CardTitle>
            <Building className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.areaCount}</div>
            <p className="text-xs text-muted-foreground">General areas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage</CardTitle>
            <Archive className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.storageCount}</div>
            <p className="text-xs text-muted-foreground">Storage spaces</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="room">Rooms</SelectItem>
            <SelectItem value="area">Areas</SelectItem>
            <SelectItem value="storage">Storage</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Location Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredLocations.map((location) => {
          const products = getProductsInLocation(location.name);
          const totalValue = getTotalValueInLocation(location.name);
          const LocationIcon = locationTypeIcons[location.type];
          
          return (
            <Card key={location.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <LocationIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{location.name}</CardTitle>
                      {location.description && (
                        <CardDescription>{location.description}</CardDescription>
                      )}
                    </div>
                  </div>
                  <Badge className={locationTypeColors[location.type]} variant="secondary">
                    {location.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Products:</span>
                    <span className="font-medium">{products.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Value:</span>
                    <span className="font-medium">${totalValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Created:</span>
                    <span>{new Date(location.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                {products.length > 0 && (
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground mb-2">Recent items:</p>
                    <div className="space-y-1">
                      {products.slice(0, 2).map((product) => (
                        <p key={product.id} className="text-xs truncate">
                          • {product.name}
                        </p>
                      ))}
                      {products.length > 2 && (
                        <p className="text-xs text-muted-foreground">
                          +{products.length - 2} more items
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between pt-4 border-t">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setViewingLocation(location)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <div className="space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingLocation(location)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => attemptDeleteLocation(location.id)}
                      disabled={products.length > 0}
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

      {filteredLocations.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No locations found matching your criteria.</p>
        </div>
      )}

      {/* Recent Moves Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Move className="h-5 w-5" />
            Recent Moves
          </CardTitle>
          <CardDescription>Track when items were moved between locations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentMoves.map((move, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{move.product}</p>
                  <p className="text-sm text-muted-foreground">
                    From {move.from} to {move.to}
                  </p>
                </div>
                <Badge variant="outline">{new Date(move.date).toLocaleDateString()}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* View Location Dialog */}
      <Dialog open={!!viewingLocation} onOpenChange={() => setViewingLocation(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{viewingLocation?.name}</DialogTitle>
            <DialogDescription>Location details and inventory</DialogDescription>
          </DialogHeader>
          {viewingLocation && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Type</Label>
                  <Badge className={locationTypeColors[viewingLocation.type]} variant="secondary">
                    {viewingLocation.type}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Created</Label>
                  <p className="text-sm">{new Date(viewingLocation.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              {viewingLocation.description && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                  <p className="text-sm mt-1">{viewingLocation.description}</p>
                </div>
              )}
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Products in this location</Label>
                <div className="mt-2 space-y-2">
                  {getProductsInLocation(viewingLocation.name).map((product) => (
                    <div key={product.id} className="flex justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{product.name}</span>
                      <span className="text-sm font-medium">${product.purchasePrice.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Location Dialog */}
      <Dialog open={!!editingLocation} onOpenChange={() => setEditingLocation(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Location</DialogTitle>
            <DialogDescription>Update location information</DialogDescription>
          </DialogHeader>
          {editingLocation && (
            <form onSubmit={handleEditLocation} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Location Name</Label>
                <Input 
                  id="edit-name" 
                  name="name" 
                  defaultValue={editingLocation.name}
                  required 
                />
              </div>
              <div>
                <Label htmlFor="edit-type">Location Type</Label>
                <Select name="type" defaultValue={editingLocation.type} required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="room">Room</SelectItem>
                    <SelectItem value="area">Area</SelectItem>
                    <SelectItem value="storage">Storage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-parentLocationId">Parent Location</Label>
                <Select name="parentLocationId" defaultValue={editingLocation.parentLocationId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.filter(l => l.id !== editingLocation.id).map(location => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea 
                  id="edit-description" 
                  name="description" 
                  defaultValue={editingLocation.description}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingLocation(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Location</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteLocationId} onOpenChange={() => setDeleteLocationId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the location.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteLocationId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteLocationId && handleDeleteLocation(deleteLocationId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Location
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}