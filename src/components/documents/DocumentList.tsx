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
import { sampleDocuments, sampleProducts } from '@/lib/data';
import { Document } from '@/types';
import { Plus, Search, Filter, FileText, Download, Eye, Trash2, ExternalLink } from 'lucide-react';

const documentTypeColors = {
  bill: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  warranty: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  manual: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  service: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  other: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

export function DocumentList() {
  const [documents, setDocuments] = useState(sampleDocuments);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null);
  const [deleteDocumentId, setDeleteDocumentId] = useState<string | null>(null);

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    const matchesProduct = selectedProduct === 'all' || doc.productId === selectedProduct;
    return matchesSearch && matchesType && matchesProduct;
  });

  const getProductName = (productId: string) => {
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const handleAddDocument = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get('file') as File;
    
    const newDocument: Document = {
      id: Date.now().toString(),
      productId: formData.get('productId') as string,
      name: formData.get('name') as string,
      type: formData.get('type') as Document['type'],
      description: formData.get('description') as string,
      fileUrl: file ? `/documents/${file.name}` : 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploadDate: new Date().toISOString(),
      billDate: formData.get('billDate') as string || undefined,
      billNumber: formData.get('billNumber') as string || undefined,
      billAmount: formData.get('billAmount') ? parseFloat(formData.get('billAmount') as string) : undefined,
    };
    
    setDocuments([...documents, newDocument]);
    setIsAddSheetOpen(false);
  };

  const handleDeleteDocument = (documentId: string) => {
    setDocuments(documents.filter(d => d.id !== documentId));
    setDeleteDocumentId(null);
  };

  const handleViewDocument = (document: Document) => {
    setViewingDocument(document);
  };

  const isImageFile = (url: string) => {
    return url.includes('picsum.photos') || url.match(/\.(jpg|jpeg|png|gif|webp)$/i);
  };

  const isPdfFile = (url: string) => {
    return url.includes('.pdf') || url.includes('dummy.pdf');
  };

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Documents</h1>
          <p className="text-muted-foreground">Manage product documents and files</p>
        </div>
        <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Document
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Add New Document</SheetTitle>
              <SheetDescription>Upload a document and link it to a product</SheetDescription>
            </SheetHeader>
            <form onSubmit={handleAddDocument} className="space-y-4 mt-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Document Name</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="type">Document Type</Label>
                  <Select name="type" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bill">Bill/Receipt</SelectItem>
                      <SelectItem value="warranty">Warranty</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="service">Service Report</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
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
              <div>
                <Label htmlFor="file">File</Label>
                <Input id="file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                <p className="text-xs text-muted-foreground mt-1">
                  Supported formats: PDF, JPG, PNG, DOC, DOCX (max 10MB)
                </p>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" />
              </div>
              
              {/* Bill Information Section */}
              <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-3">Bill Information (Optional)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billDate">Bill Date</Label>
                    <Input id="billDate" name="billDate" type="date" />
                  </div>
                  <div>
                    <Label htmlFor="billNumber">Bill Number</Label>
                    <Input id="billNumber" name="billNumber" placeholder="e.g., INV-2024-001" />
                  </div>
                </div>
                <div className="mt-4">
                  <Label htmlFor="billAmount">Bill Amount ($)</Label>
                  <Input 
                    id="billAmount" 
                    name="billAmount" 
                    type="number" 
                    step="0.01" 
                    min="0"
                    placeholder="0.00"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Document</Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.length}</div>
            <p className="text-xs text-muted-foreground">Stored files</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bills/Receipts</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.filter(d => d.type === 'bill').length}</div>
            <p className="text-xs text-muted-foreground">Purchase records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warranties</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.filter(d => d.type === 'warranty').length}</div>
            <p className="text-xs text-muted-foreground">Warranty docs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Manuals</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.filter(d => d.type === 'manual').length}</div>
            <p className="text-xs text-muted-foreground">User guides</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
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
            <SelectItem value="bill">Bills/Receipts</SelectItem>
            <SelectItem value="warranty">Warranties</SelectItem>
            <SelectItem value="manual">Manuals</SelectItem>
            <SelectItem value="service">Service Reports</SelectItem>
            <SelectItem value="other">Other</SelectItem>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredDocuments.map((document) => (
          <Card key={document.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">{document.name}</CardTitle>
                    <CardDescription>{getProductName(document.productId)}</CardDescription>
                  </div>
                </div>
                <Badge className={documentTypeColors[document.type]} variant="secondary">
                  {document.type}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {document.description && (
                <p className="text-sm text-muted-foreground">{document.description}</p>
              )}
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uploaded:</span>
                  <span>{new Date(document.uploadDate).toLocaleDateString()}</span>
                </div>
                {document.billDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Bill Date:</span>
                    <span>{new Date(document.billDate).toLocaleDateString()}</span>
                  </div>
                )}
                {document.billNumber && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Bill Number:</span>
                    <span className="font-mono text-xs">{document.billNumber}</span>
                  </div>
                )}
                {document.billAmount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-medium">${document.billAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>
              
              <div className="flex justify-between pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleViewDocument(document)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(document.fileUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setDeleteDocumentId(document.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No documents found matching your criteria.</p>
        </div>
      )}

      {/* View Document Sheet */}
      <Sheet open={!!viewingDocument} onOpenChange={() => setViewingDocument(null)}>
        <SheetContent className="w-[800px] sm:max-w-[800px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {viewingDocument?.name}
            </SheetTitle>
            <SheetDescription>
              {viewingDocument?.description || 'Document preview and details'}
            </SheetDescription>
          </SheetHeader>
          
          {viewingDocument && (
            <div className="mt-6 space-y-6">
              {/* Document Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Document Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Product</Label>
                      <p className="text-sm">{getProductName(viewingDocument.productId)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Type</Label>
                      <Badge className={documentTypeColors[viewingDocument.type]} variant="secondary">
                        {viewingDocument.type}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Upload Date</Label>
                      <p className="text-sm">{new Date(viewingDocument.uploadDate).toLocaleDateString()}</p>
                    </div>
                    {viewingDocument.billDate && (
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Bill Date</Label>
                        <p className="text-sm">{new Date(viewingDocument.billDate).toLocaleDateString()}</p>
                      </div>
                    )}
                    {viewingDocument.billNumber && (
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Bill Number</Label>
                        <p className="text-sm font-mono">{viewingDocument.billNumber}</p>
                      </div>
                    )}
                    {viewingDocument.billAmount && (
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Bill Amount</Label>
                        <p className="text-sm font-medium">${viewingDocument.billAmount.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                  {viewingDocument.description && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                      <p className="text-sm">{viewingDocument.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Document Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    Document Preview
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => window.open(viewingDocument.fileUrl, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg p-4 bg-muted/50">
                    {isImageFile(viewingDocument.fileUrl) ? (
                      <div className="flex justify-center">
                        <img 
                          src={viewingDocument.fileUrl} 
                          alt={viewingDocument.name}
                          className="max-w-full max-h-96 object-contain rounded-lg shadow-sm"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                          }}
                        />
                      </div>
                    ) : isPdfFile(viewingDocument.fileUrl) ? (
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 mx-auto bg-red-100 rounded-lg flex items-center justify-center">
                          <FileText className="h-8 w-8 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">PDF Document</p>
                          <p className="text-sm text-muted-foreground">Click "Open in New Tab" to view the PDF</p>
                        </div>
                        <iframe 
                          src={viewingDocument.fileUrl}
                          className="w-full h-96 border rounded-lg"
                          title="PDF Preview"
                        />
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 mx-auto bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="h-8 w-8 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">Document File</p>
                          <p className="text-sm text-muted-foreground">Preview not available for this file type</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDocumentId} onOpenChange={() => setDeleteDocumentId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the document and remove it from your records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDocumentId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteDocumentId && handleDeleteDocument(deleteDocumentId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}