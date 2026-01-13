import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { ProductList } from '@/components/products/ProductList';
import { AccessoryList } from '@/components/accessories/AccessoryList';
import { DigitalProductList } from '@/components/digital-products/DigitalProductList';
import { CategoryList } from '@/components/categories/CategoryList';
import { DocumentList } from '@/components/documents/DocumentList';
import { WarrantyList } from '@/components/warranties/WarrantyList';
import { AMCList } from '@/components/amcs/AMCList';
import { ServiceHistory } from '@/components/services/ServiceHistory';
import { Reports } from '@/components/reports/Reports';
import { Settings } from '@/components/settings/Settings';
import { Notifications } from '@/components/notifications/Notifications';
import { Locations } from '@/components/locations/Locations';
import { Planning } from '@/components/planning/Planning';
import { Insurance } from '@/components/insurance/Insurance';
import { Calendar } from '@/components/calendar/Calendar';
import { SubscriptionManagement } from '@/components/subscriptions/SubscriptionManagement';
import { Toaster } from '@/components/ui/toaster';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  }, []);

  const handleThemeToggle = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newTheme);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductList />;
      case 'accessories':
        return <AccessoryList />;
      case 'digital-products':
        return <DigitalProductList />;
      case 'categories':
        return <CategoryList />;
      case 'documents':
        return <DocumentList />;
      case 'warranties':
        return <WarrantyList />;
      case 'amcs':
        return <AMCList />;
      case 'services':
        return <ServiceHistory />;
      case 'reports':
        return <Reports />;
      case 'subscriptions':
        return <SubscriptionManagement />;
      case 'settings':
        return <Settings />;
      case 'notifications':
        return <Notifications />;
      case 'locations':
        return <Locations />;
      case 'planning':
        return <Planning />;
      case 'insurance':
        return <Insurance />;
      case 'calendar':
        return <Calendar />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        isDark={isDark}
        onThemeToggle={handleThemeToggle}
      />
      <main className="flex-1 overflow-auto w-full">
        {renderContent()}
      </main>
      <Toaster />
    </div>
  );
}

export default App;