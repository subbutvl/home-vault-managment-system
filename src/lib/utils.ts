import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Currency formatting utility
export function formatCurrency(amount: number, currency: string = 'INR'): string {
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CAD: 'C$',
    INR: '₹',
  };

  const symbol = currencySymbols[currency] || '₹';
  
  // For INR, use Indian number system (lakhs and crores)
  if (currency === 'INR') {
    if (amount >= 10000000) { // 1 crore
      return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) { // 1 lakh
      return `${symbol}${(amount / 100000).toFixed(1)}L`;
    } else {
      return `${symbol}${amount.toLocaleString('en-IN')}`;
    }
  }
  
  // For other currencies, use standard formatting
  const locale = currency === 'EUR' ? 'de-DE' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Get user's preferred currency from localStorage or default to INR
export function getUserCurrency(): string {
  try {
    const settings = localStorage.getItem('userSettings');
    if (settings) {
      const parsedSettings = JSON.parse(settings);
      return parsedSettings.defaultCurrency || 'INR';
    }
  } catch (error) {
    console.error('Error reading user settings:', error);
  }
  return 'INR';
}

// Convert amounts between currencies (simplified - in real app, use exchange rates)
export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
  // Simplified conversion rates (in a real app, fetch from API)
  const rates: Record<string, number> = {
    USD: 1,
    EUR: 0.85,
    GBP: 0.73,
    JPY: 110,
    CAD: 1.25,
    INR: 83,
  };
  
  // Convert to USD first, then to target currency
  const usdAmount = amount / rates[fromCurrency];
  return usdAmount * rates[toCurrency];
}