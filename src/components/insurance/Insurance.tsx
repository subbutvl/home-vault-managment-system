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
import { sampleInsurancePolicies, sampleInsuranceClaims } from '@/lib/settingsData';
import { sampleProducts } from '@/lib/data';
import { InsurancePolicy, InsuranceClaim } from '@/types';
import { 
  Shield, 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Edit,
  Trash2,
  Eye,
  TrendingUp
} from 'lucide-react';

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const claimStatusColors = {
  filed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  processing: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  denied: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  paid: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

export function Insurance() {
  const [policies, setPolicies] = useState(sampleInsurancePolicies);
  const [claims, setClaims] = useState(sampleInsuranceClaims);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddPolicyDialogOpen, setIsAddPolicyDialogOpen] = useState(false);
  const [isAddClaimDialogOpen, setIsAddClaimDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<InsurancePolicy | null>(null);
  const [deletePolicyId, setDeletePolicyId] = useState<string | null>(null);

  const filteredPolicies = policies.filter(policy => {
    const matchesSearch = policy.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         policy.policyNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || policy.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getProductName = (productId: string) => {
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const getCoveredProducts = () => {
    // In a real app, this would check which products are covered by which policies
    return sampleProducts.filter(product => product.purchasePrice > 500).length;
  };

  const getUncoveredProducts = () => {
    return sampleProducts.length - getCoveredProducts();
  };

  const getTotalCoverage = () => {
    return policies.reduce((total, policy) => total + policy.coverageLimit, 0);
  };

  const getActiveClaims = () => {
    return claims.filter(claim => claim.status === 'filed' || claim.status === 'processing').length;
  };

  const handleAddPolicy = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newPolicy: InsurancePolicy = {
      id: Date.now().toString(),
      provider: formData.get('provider') as string,
      policyNumber: formData.get('policyNumber') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      premiumAmount: parseFloat(formData.get('premiumAmount') as string),
      deductible: parseFloat(formData.get('deductible') as string),
      coverageLimit: parseFloat(formData.get('coverageLimit') as string),
      notes: formData.get('notes') as string,
      status: new Date(formData.get('endDate') as string) > new Date() ? 'active' : 'expired',
    };
    
    setPolicies([...policies, newPolicy]);
    setIsAddPolicyDialogOpen(false);
  };

  const handleAddClaim = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newClaim: InsuranceClaim = {
      id: Date.now().toString(),
      policyId: formData.get('policyId') as string,
      productId: formData.get('productId') as string,
      claimNumber: formData.get('claimNumber') as string,
      claimDate: formData.get('claimDate') as string,
      amount: parseFloat(formData.get('amount') as string),
      status: 'filed',
      description: formData.get('description') as string,
    };
    
    setClaims([...claims, newClaim]);
    setIsAddClaimDialogOpen(false);
  };

  const handleDeletePolicy = (policyId: string) => {
    setPolicies(policies.filter(p => p.id !== policyId));
    setDeletePolicyId(null);
  };

  const coverageGaps = sampleProducts.filter(product => {
    // Simulate checking if product has adequate insurance coverage
    return product.purchasePrice > 1000 && !policies.some(policy => 
      policy.status === 'active' && policy.coverageLimit >= product.purchasePrice
    );
  });

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Insurance Management</h1>
          <p className="text-muted-foreground">Track insurance policies and claims</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isAddClaimDialogOpen} onOpenChange={setIsAddClaimDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                File Claim
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>File Insurance Claim</DialogTitle>
                <DialogDescription>Submit a new insurance claim</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddClaim} className="space-y-4">
                <div>
                  <Label htmlFor="policyId">Insurance Policy</Label>
                  <Select name="policyId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select policy" />
                    </SelectTrigger>
                    <SelectContent>
                      {policies.filter(p => p.status === 'active').map(policy => (
                        <SelectItem key={policy.id} value={policy.id}>
                          {policy.provider} - {policy.policyNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="productId">Affected Product</Label>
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
                    <Label htmlFor="claimNumber">Claim Number</Label>
                    <Input id="claimNumber" name="claimNumber" required />
                  </div>
                  <div>
                    <Label htmlFor="claimDate">Claim Date</Label>
                    <Input id="claimDate" name="claimDate" type="date" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="amount">Claim Amount ($)</Label>
                  <Input 
                    id="amount" 
                    name="amount" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    name="description" 
                    placeholder="Describe the incident and damage"
                    required 
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddClaimDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">File Claim</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddPolicyDialogOpen} onOpenChange={setIsAddPolicyDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Policy
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Insurance Policy</DialogTitle>
                <DialogDescription>Add a new insurance policy to track</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddPolicy} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="provider">Insurance Provider</Label>
                    <Input id="provider" name="provider" placeholder="e.g., State Farm" required />
                  </div>
                  <div>
                    <Label htmlFor="policyNumber">Policy Number</Label>
                    <Input id="policyNumber" name="policyNumber" required />
                  </div>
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
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="premiumAmount">Annual Premium ($)</Label>
                    <Input 
                      id="premiumAmount" 
                      name="premiumAmount" 
                      type="number" 
                      step="0.01" 
                      min="0"
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="deductible">Deductible ($)</Label>
                    <Input 
                      id="deductible" 
                      name="deductible" 
                      type="number" 
                      step="0.01" 
                      min="0"
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="coverageLimit">Coverage Limit ($)</Label>
                    <Input 
                      id="coverageLimit" 
                      name="coverageLimit" 
                      type="number" 
                      step="0.01" 
                      min="0"
                      required 
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Additional policy details" />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddPolicyDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Policy</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="policies" className="space-y-6">
        <TabsList>
          <TabsTrigger value="policies">Policies ({policies.length})</TabsTrigger>
          <TabsTrigger value="claims">Claims ({claims.length})</TabsTrigger>
          <TabsTrigger value="coverage">Coverage Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="policies" className="space-y-6">
          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
                <Shield className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{policies.filter(p => p.status === 'active').length}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Coverage</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalCoverage().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Coverage limit</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Covered Items</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{getCoveredProducts()}</div>
                <p className="text-xs text-muted-foreground">Protected products</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Coverage Gaps</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{coverageGaps.length}</div>
                <p className="text-xs text-muted-foreground">Need attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search policies..."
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
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Policy Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPolicies.map((policy) => (
              <Card key={policy.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{policy.provider}</CardTitle>
                        <CardDescription>{policy.policyNumber}</CardDescription>
                      </div>
                    </div>
                    <Badge className={statusColors[policy.status]} variant="secondary">
                      {policy.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Coverage Limit:</span>
                      <span className="font-medium">${policy.coverageLimit.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Deductible:</span>
                      <span>${policy.deductible.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Annual Premium:</span>
                      <span>${policy.premiumAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Expires:</span>
                      <span>{new Date(policy.endDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {policy.notes && (
                    <p className="text-sm text-muted-foreground border-t pt-3">
                      {policy.notes}
                    </p>
                  )}
                  
                  <div className="flex justify-between pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingPolicy(policy)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setDeletePolicyId(policy.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredPolicies.length === 0 && (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No insurance policies found matching your criteria.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="claims" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{claims.length}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Claims</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{getActiveClaims()}</div>
                <p className="text-xs text-muted-foreground">In progress</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Paid Claims</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{claims.filter(c => c.status === 'paid').length}</div>
                <p className="text-xs text-muted-foreground">Completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Claimed</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${claims.reduce((total, claim) => total + claim.amount, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Claim amounts</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            {claims.map((claim) => (
              <Card key={claim.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium">Claim #{claim.claimNumber}</h3>
                        <Badge className={claimStatusColors[claim.status]} variant="secondary">
                          {claim.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Product: {getProductName(claim.productId)}
                      </p>
                      <p className="text-sm">{claim.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>Filed: {new Date(claim.claimDate).toLocaleDateString()}</span>
                        <span>Amount: ${claim.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {claims.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No insurance claims filed yet.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="coverage" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  Coverage Gaps
                </CardTitle>
                <CardDescription>High-value items without adequate coverage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {coverageGaps.map((product) => (
                  <div key={product.id} className="flex justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.brand} • {product.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${product.purchasePrice.toLocaleString()}</p>
                      <Badge variant="destructive" className="text-xs">Uninsured</Badge>
                    </div>
                  </div>
                ))}
                {coverageGaps.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    All high-value items appear to have adequate coverage
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Coverage Recommendations
                </CardTitle>
                <CardDescription>Suggestions to improve your insurance coverage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">Increase Coverage Limit</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    Your total inventory value exceeds current coverage limits by $15,000.
                  </p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100">Electronics Coverage</h4>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    Consider specialized electronics insurance for your high-value devices.
                  </p>
                </div>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <h4 className="font-medium text-yellow-900 dark:text-yellow-100">Policy Review</h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    Schedule annual policy reviews to ensure adequate coverage as you acquire new items.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletePolicyId} onOpenChange={() => setDeletePolicyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the insurance policy and all associated information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletePolicyId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deletePolicyId && handleDeletePolicy(deletePolicyId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Policy
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}