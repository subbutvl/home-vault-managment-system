export interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  serialNumber?: string;
  purchaseDate: string;
  purchasePrice: number;
  location: string;
  categoryId: string;
  description?: string;
  status: 'active' | 'disposed' | 'under-repair';
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  productId: string;
  name: string;
  type: 'bill' | 'warranty' | 'manual' | 'service' | 'other';
  description?: string;
  fileUrl: string;
  uploadDate: string;
  billDate?: string;
  billNumber?: string;
  billAmount?: number;
}

export interface Warranty {
  id: string;
  productId: string;
  provider: string;
  startDate: string;
  endDate: string;
  notes?: string;
  status: 'active' | 'expiring' | 'expired';
}

export interface AMC {
  id: string;
  productId: string;
  provider: string;
  startDate: string;
  endDate: string;
  renewalPrice: number;
  notes?: string;
  status: 'active' | 'expiring' | 'expired';
}

export interface ServiceLog {
  id: string;
  productId: string;
  date: string;
  type: 'maintenance' | 'repair' | 'installation' | 'cleaning' | 'inspection';
  provider: string;
  cost: number;
  description: string;
  nextServiceDate?: string;
  documents?: string[];
}

export interface DashboardStats {
  totalProducts: number;
  totalValue: number;
  activeWarranties: number;
  expiringWarranties: number;
  activeAMCs: number;
  expiringAMCs: number;
  recentServices: number;
}

// Accessory interface
export interface Accessory {
  id: string;
  name: string;
  brand: string;
  model?: string;
  category: string;
  quantity: number;
  purchaseDate: string;
  purchasePrice: number;
  location: string;
  condition: 'new' | 'good' | 'fair' | 'poor';
  compatibleDevices?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// AccessoryCategory interface
export interface AccessoryCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
}

// Digital Product interfaces
export interface DigitalProduct {
  id: string;
  name: string;
  vendor: string;
  version?: string;
  platform: string; // Windows, macOS, Web, iOS, Android, etc.
  category: string;
  purchaseDate: string;
  purchasePrice: number;
  purchasePlatform: string; // Steam, App Store, Direct, etc.
  licenseType: 'perpetual' | 'subscription' | 'trial' | 'free';
  licenseKey?: string;
  maxUsers: number;
  currentUsers: number;
  subscriptionDetails?: {
    renewalDate: string;
    billingCycle: 'monthly' | 'quarterly' | 'yearly' | 'lifetime';
    autoRenewal: boolean;
    nextBillingAmount?: number;
  };
  downloadUrl?: string;
  systemRequirements?: string;
  installationNotes?: string;
  status: 'active' | 'expired' | 'cancelled' | 'trial';
  expiryDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalProductCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
}

// Subscription Management interfaces
export interface Subscription {
  id: string;
  name: string;
  provider: string;
  category: string;
  type: 'digital-service' | 'insurance' | 'maintenance' | 'entertainment' | 'utility' | 'other';
  cost: number;
  billingCycle: 'monthly' | 'quarterly' | 'yearly' | 'one-time';
  nextBillingDate: string;
  autoRenewal: boolean;
  paymentMethod: string;
  status: 'active' | 'cancelled' | 'paused' | 'expired';
  startDate: string;
  description?: string;
  website?: string;
  contactInfo?: string;
  cancellationDate?: string;
  notes?: string;
  linkedProductId?: string; // Link to product/digital product if applicable
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
}

// New types for additional features
export interface UserSettings {
  id: string;
  name: string;
  email: string;
  householdName: string;
  defaultCurrency: string;
  dateFormat: string;
  reminderDays: number;
  emailNotifications: boolean;
  pushNotifications: boolean;
  autoBackup: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface Notification {
  id: string;
  type: 'warranty' | 'amc' | 'service' | 'custom';
  title: string;
  message: string;
  date: string;
  read: boolean;
  actionRequired: boolean;
  productId?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Location {
  id: string;
  name: string;
  description?: string;
  type: 'room' | 'area' | 'storage';
  parentLocationId?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface PlannedPurchase {
  id: string;
  name: string;
  category: string;
  estimatedCost: number;
  priority: 'low' | 'medium' | 'high';
  targetDate?: string;
  research: string;
  status: 'researching' | 'ready' | 'purchased' | 'cancelled';
  createdAt: string;
}

export interface InsurancePolicy {
  id: string;
  provider: string;
  policyNumber: string;
  startDate: string;
  endDate: string;
  premiumAmount: number;
  deductible: number;
  coverageLimit: number;
  notes?: string;
  status: 'active' | 'expired';
}

export interface InsuranceClaim {
  id: string;
  policyId: string;
  productId: string;
  claimNumber: string;
  claimDate: string;
  amount: number;
  status: 'filed' | 'processing' | 'approved' | 'denied' | 'paid';
  description: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'warranty' | 'amc' | 'service' | 'maintenance';
  productId?: string;
  description?: string;
  recurring?: boolean;
  recurringPattern?: 'monthly' | 'quarterly' | 'yearly';
}