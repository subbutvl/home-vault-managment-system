# Household Inventory & Document Manager

A comprehensive web application for managing household inventory, documents, warranties, subscriptions, and maintenance schedules. Built with modern React, TypeScript, and a beautiful UI component system.

![Dashboard Preview](https://via.placeholder.com/800x400/3B82F6/ffffff?text=Household+Inventory+Dashboard)

## 🚀 Features

### Core Inventory Management
- **📦 Physical Products**: Track appliances, electronics, furniture, and more with detailed information
- **🔌 Accessories**: Manage cables, adapters, power banks, and device accessories with compatibility tracking
- **💻 Digital Products**: Handle software licenses, subscriptions, and digital purchases
- **🔄 Subscription Management**: Monitor recurring services, billing cycles, and renewal dates

### Organization & Documentation
- **📁 Categories**: Organize items with color-coded categories and custom descriptions
- **📄 Document Storage**: Store bills, receipts, manuals, and warranty documents with preview
- **🏠 Location Management**: Track where items are located with hierarchical organization
- **🔍 Advanced Search**: Filter and search across all categories with multiple criteria

### Maintenance & Protection
- **🛡️ Warranty Tracking**: Monitor warranty periods with expiration alerts
- **🔧 AMC Management**: Handle Annual Maintenance Contracts and renewal schedules
- **⚙️ Service History**: Log maintenance activities with cost tracking and scheduling
- **🔔 Smart Notifications**: Get alerts for expiring warranties, due services, and renewals

### Planning & Analytics
- **🛒 Purchase Planning**: Research and plan future purchases with budget tracking
- **📊 Comprehensive Reports**: Visualize spending patterns, category distributions, and trends
- **📅 Calendar Integration**: Schedule maintenance, track important dates, and set reminders
- **🏦 Insurance Management**: Track policies, claims, and coverage gaps

### Additional Features
- **🌓 Dark/Light Mode**: Toggle between themes with system preference detection
- **💱 Multi-Currency Support**: Support for INR, USD, EUR, GBP, JPY, CAD with smart formatting
- **📱 Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **💾 Data Management**: Export/import functionality with backup options
- **🔐 Settings & Preferences**: Customize notifications, date formats, and user preferences

## 🛠️ Technology Stack

### Frontend Framework
- **React 18.3.1** - Modern React with hooks and concurrent features
- **TypeScript 5.5.3** - Type-safe development with enhanced IDE support
- **Vite 5.4.8** - Fast build tool with hot module replacement

### Styling & UI
- **Tailwind CSS 3.4.13** - Utility-first CSS framework
- **Shadcn/ui** - High-quality accessible component library
- **Tailwind Animate** - Animation utilities
- **CSS Variables** - Dynamic theming support

### State Management & Forms
- **React Hook Form 7.53.0** - Performant forms with validation
- **Zod 3.23.8** - Schema validation and type inference
- **@hookform/resolvers 3.9.0** - Form validation resolvers

### Icons & Assets
- **Lucide React 0.446.0** - Beautiful, customizable icons
- **Radix UI Icons 1.3.0** - Additional icon set

### Data Visualization
- **Recharts 2.12.7** - Composable charting library
- **Date-fns 3.6.0** - Modern date utility library

### Component Libraries
- **Radix UI Primitives** - Accessible, unstyled UI primitives
- **Class Variance Authority 0.7.0** - Component variant management
- **CLSX 2.1.1** - Conditional className utility

### Development Tools
- **ESLint 9.11.1** - Code linting with TypeScript support
- **TypeScript ESLint 8.7.0** - TypeScript-specific linting rules
- **PostCSS 8.4.47** - CSS processing
- **Autoprefixer 10.4.20** - Automatic vendor prefixing

## 📋 Prerequisites

Before installing, ensure you have:

- **Node.js 18.0.0 or higher** - [Download Node.js](https://nodejs.org/)
- **npm 8.0.0 or higher** (comes with Node.js)
- Modern web browser with ES2020 support

## 🚀 Installation

### 1. Clone the Repository
```bash
# Using HTTPS
git clone https://github.com/yourusername/household-inventory-manager.git

# Using SSH
git clone git@github.com:yourusername/household-inventory-manager.git

# Navigate to project directory
cd household-inventory-manager
```

### 2. Install Dependencies
```bash
# Install all dependencies
npm install

# Or using yarn
yarn install

# Or using pnpm
pnpm install
```

### 3. Environment Setup
```bash
# Copy environment template (if needed)
cp .env.example .env

# Edit environment variables
nano .env
```

### 4. Start Development Server
```bash
# Start the development server
npm run dev

# Or using yarn
yarn dev

# Or using pnpm
pnpm dev
```

The application will be available at `http://localhost:5173`

### 5. Build for Production
```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

### 6. Linting and Code Quality
```bash
# Run ESLint
npm run lint

# Type checking
npx tsc --noEmit
```

## 📁 Project Structure

```
household-inventory-manager/
├── public/                          # Static assets
│   ├── vite.svg                    # Vite logo
│   └── index.html                  # HTML template
├── src/                            # Source code
│   ├── components/                 # React components
│   │   ├── ui/                    # Shadcn/ui components
│   │   │   ├── button.tsx         # Button component
│   │   │   ├── card.tsx           # Card component
│   │   │   ├── dialog.tsx         # Dialog component
│   │   │   ├── input.tsx          # Input component
│   │   │   ├── sheet.tsx          # Sheet component
│   │   │   └── ... (40+ UI components)
│   │   ├── layout/                # Layout components
│   │   │   └── Sidebar.tsx        # Main navigation sidebar
│   │   ├── dashboard/             # Dashboard components
│   │   │   └── Dashboard.tsx      # Main dashboard with analytics
│   │   ├── products/              # Physical products management
│   │   │   └── ProductList.tsx    # Product CRUD operations
│   │   ├── accessories/           # Accessories management
│   │   │   └── AccessoryList.tsx  # Accessory CRUD operations
│   │   ├── digital-products/      # Digital products management
│   │   │   └── DigitalProductList.tsx # Digital product CRUD
│   │   ├── subscriptions/         # Subscription management
│   │   │   └── SubscriptionManagement.tsx # Subscription CRUD
│   │   ├── categories/            # Category management
│   │   │   └── CategoryList.tsx   # Category CRUD operations
│   │   ├── documents/             # Document management
│   │   │   └── DocumentList.tsx   # Document storage and preview
│   │   ├── warranties/            # Warranty tracking
│   │   │   └── WarrantyList.tsx   # Warranty CRUD operations
│   │   ├── amcs/                  # AMC management
│   │   │   └── AMCList.tsx        # AMC CRUD operations
│   │   ├── services/              # Service history
│   │   │   └── ServiceHistory.tsx # Service logging and tracking
│   │   ├── reports/               # Analytics and reports
│   │   │   └── Reports.tsx        # Charts and data visualization
│   │   ├── notifications/         # Notification system
│   │   │   └── Notifications.tsx  # Alert management
│   │   ├── locations/             # Location management
│   │   │   └── Locations.tsx      # Location CRUD operations
│   │   ├── planning/              # Purchase planning
│   │   │   └── Planning.tsx       # Planning and budgeting
│   │   ├── insurance/             # Insurance management
│   │   │   └── Insurance.tsx      # Policy and claims tracking
│   │   ├── calendar/              # Calendar and scheduling
│   │   │   └── Calendar.tsx       # Event management
│   │   └── settings/              # Application settings
│   │       └── Settings.tsx       # User preferences
│   ├── lib/                       # Utility libraries
│   │   ├── utils.ts              # General utilities and helpers
│   │   ├── data.ts               # Core sample data
│   │   ├── settingsData.ts       # Settings and configuration data
│   │   ├── accessoriesData.ts    # Accessories sample data
│   │   ├── digitalProductsData.ts # Digital products sample data
│   │   └── subscriptionData.ts   # Subscription sample data
│   ├── types/                     # TypeScript type definitions
│   │   └── index.ts              # All application interfaces
│   ├── hooks/                     # Custom React hooks
│   │   └── use-toast.ts          # Toast notification hook
│   ├── App.tsx                   # Main application component
│   ├── App.css                   # Global styles
│   ├── main.tsx                  # Application entry point
│   ├── index.css                 # Tailwind CSS imports
│   └── vite-env.d.ts            # Vite type definitions
├── components.json               # Shadcn/ui configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
├── tsconfig.app.json            # App-specific TypeScript config
├── tsconfig.node.json           # Node-specific TypeScript config
├── vite.config.ts               # Vite configuration
├── eslint.config.js             # ESLint configuration
├── postcss.config.js            # PostCSS configuration
├── package.json                 # Dependencies and scripts
└── README.md                    # Project documentation
```

## 🔧 Key Files Explained

### Core Application Files

#### `src/App.tsx`
Main application component that handles:
- Theme management (dark/light mode)
- Route rendering based on active tab
- Global state coordination
- Sidebar navigation integration

#### `src/components/layout/Sidebar.tsx`
Navigation sidebar featuring:
- Collapsible design with icon-only mode
- Core features and additional features sections
- Theme toggle functionality
- Notification badges for alerts

#### `src/lib/utils.ts`
Utility functions including:
- `cn()` - Tailwind class merging utility
- `formatCurrency()` - Multi-currency formatting with Indian number system
- `getUserCurrency()` - Currency preference retrieval
- `convertCurrency()` - Basic currency conversion

#### `src/types/index.ts`
Complete TypeScript interfaces for:
- Core entities (Product, Category, Document, etc.)
- New features (Accessory, DigitalProduct, Subscription)
- Settings and configuration types
- Form validation schemas

### Data Management Files

#### `src/lib/data.ts`
Core sample data including:
- Physical products with Indian pricing
- Categories with color coding
- Warranties and AMCs
- Service history logs
- Document storage references

#### `src/lib/accessoriesData.ts`
Accessories-specific data:
- 24 sample accessories across 7 categories
- Compatibility tracking with devices
- Quantity and condition management
- Detailed categorization system

#### `src/lib/digitalProductsData.ts`
Digital products data:
- 20 software and digital services
- License type tracking (perpetual, subscription, trial)
- Platform compatibility information
- Subscription renewal management

#### `src/lib/subscriptionData.ts`
Subscription management data:
- 22 sample subscriptions across 10 categories
- Billing cycle tracking
- Payment method information
- Auto-renewal settings

### Component Architecture

#### Form Components
All major components use consistent patterns:
- **React Hook Form** for form handling
- **Zod** for validation schemas
- **Sheet** components for edit operations
- **AlertDialog** for delete confirmations
- **Card** layouts for data display

#### Data Display
- **Grid layouts** with responsive breakpoints
- **Card-based** item representation
- **Badge** components for status indicators
- **Progress** components for analytics
- **Charts** for data visualization

#### State Management
- **useState** for local component state
- **useEffect** for side effects and data loading
- **Custom hooks** for shared functionality
- **Local storage** for user preferences

## 🎨 UI Component System

The application uses **Shadcn/ui** components built on **Radix UI** primitives:

### Core Components
- **Button** - Multiple variants (default, destructive, outline, secondary, ghost, link)
- **Input** - Form inputs with validation states
- **Card** - Content containers with header, content, footer sections
- **Badge** - Status indicators with color variants
- **Dialog** - Modal dialogs for confirmations and forms

### Layout Components
- **Sheet** - Slide-out panels for detailed forms
- **Tabs** - Tabbed interfaces for organized content
- **Accordion** - Collapsible content sections
- **Separator** - Visual content dividers

### Form Components
- **Label** - Accessible form labels
- **Select** - Dropdown selection with search
- **Textarea** - Multi-line text input
- **Checkbox** - Boolean selection input
- **Switch** - Toggle controls

### Navigation Components
- **NavigationMenu** - Complex navigation structures
- **Breadcrumb** - Hierarchical navigation
- **Pagination** - Data table navigation

### Data Display
- **Table** - Structured data presentation
- **Progress** - Progress bars and indicators
- **Avatar** - User profile representations
- **Tooltip** - Contextual information overlays

### Feedback Components
- **Toast** - Notification messages
- **AlertDialog** - Important confirmations
- **HoverCard** - Hover-triggered content
- **Popover** - Contextual content overlays

## 🚀 How to Extend the Application

### Adding a New Feature Module

#### 1. Create Component Structure
```bash
mkdir src/components/new-feature
touch src/components/new-feature/NewFeature.tsx
```

#### 2. Define TypeScript Interfaces
```typescript
// Add to src/types/index.ts
export interface NewFeature {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  // Add other properties
}
```

#### 3. Create Sample Data
```typescript
// Create src/lib/newFeatureData.ts
import { NewFeature } from '@/types';

export const sampleNewFeatures: NewFeature[] = [
  {
    id: '1',
    name: 'Sample Feature',
    description: 'Description here',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  }
];
```

#### 4. Implement Component
```typescript
// src/components/new-feature/NewFeature.tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// ... other imports

export function NewFeature() {
  const [features, setFeatures] = useState(sampleNewFeatures);
  
  // Component implementation
  return (
    <div className="w-full p-8 space-y-8">
      {/* Component content */}
    </div>
  );
}
```

#### 5. Add Navigation
```typescript
// Update src/components/layout/Sidebar.tsx
const navigation = [
  // ... existing items
  { id: 'new-feature', name: 'New Feature', icon: YourIcon },
];
```

#### 6. Register Route
```typescript
// Update src/App.tsx
import { NewFeature } from '@/components/new-feature/NewFeature';

const renderContent = () => {
  switch (activeTab) {
    // ... existing cases
    case 'new-feature':
      return <NewFeature />;
    // ...
  }
};
```

### Adding New UI Components

#### 1. Install Component
```bash
npx shadcn-ui@latest add [component-name]
```

#### 2. Customize Styling
Edit the generated component in `src/components/ui/` to match your design requirements.

#### 3. Create Variants
Use **Class Variance Authority** for component variants:
```typescript
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: {
        default: "default-classes",
        custom: "custom-classes",
      },
    },
  }
);
```

### Adding New Data Categories

#### 1. Define Category Type
```typescript
// Add to existing category interfaces
export interface CustomCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
}
```

#### 2. Create Category Data
```typescript
export const customCategories: CustomCategory[] = [
  {
    id: 'custom-1',
    name: 'Custom Category',
    description: 'Description here',
    color: '#3B82F6',
    icon: 'IconName',
    createdAt: '2024-01-01',
  }
];
```

#### 3. Update Related Components
- Add to filtering options
- Include in analytics calculations
- Update dashboard statistics

### Implementing New Chart Types

#### 1. Install Additional Chart Library (if needed)
```bash
npm install recharts-additional-components
```

#### 2. Create Chart Component
```typescript
import { ResponsiveContainer, NewChartType } from 'recharts';

export function CustomChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <NewChartType data={data}>
        {/* Chart configuration */}
      </NewChartType>
    </ResponsiveContainer>
  );
}
```

#### 3. Add to Reports Page
Update `src/components/reports/Reports.tsx` to include your new chart.

### Extending Currency Support

#### 1. Add Currency Configuration
```typescript
// Update src/lib/utils.ts
const currencySymbols: Record<string, string> = {
  // ... existing currencies
  'NEW': 'N$',
};

const rates: Record<string, number> = {
  // ... existing rates
  'NEW': 15.5,
};
```

#### 2. Update Settings UI
Add the new currency to the currency selection dropdown in `src/components/settings/Settings.tsx`.

### Adding Custom Themes

#### 1. Define Theme Variables
```css
/* Add to src/index.css */
.theme-custom {
  --background: custom-bg-value;
  --foreground: custom-fg-value;
  /* ... other CSS variables */
}
```

#### 2. Update Theme Toggle
Modify the theme switching logic in `src/App.tsx` to include your custom theme.

### Database Integration

#### 1. Replace Sample Data
```typescript
// Replace static arrays with API calls
const [products, setProducts] = useState<Product[]>([]);

useEffect(() => {
  fetchProducts().then(setProducts);
}, []);
```

#### 2. Implement CRUD Operations
```typescript
const handleAddProduct = async (productData: ProductInput) => {
  const newProduct = await apiClient.createProduct(productData);
  setProducts([...products, newProduct]);
};
```

#### 3. Add Loading States
```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
```

## 🔒 Security Considerations

### Client-Side Security
- **Input Validation**: All forms use Zod schemas for validation
- **XSS Prevention**: React's built-in XSS protection
- **Type Safety**: TypeScript prevents many runtime errors

### Data Protection
- **Local Storage**: Sensitive data should be encrypted before storage
- **API Keys**: Never commit API keys to version control
- **Authentication**: Implement proper user authentication for production

### File Upload Security
- **File Type Validation**: Restrict allowed file types
- **File Size Limits**: Implement reasonable file size restrictions
- **Virus Scanning**: Consider adding virus scanning for uploads

## 🌐 Deployment Options

### Static Hosting (Recommended)
```bash
# Build for production
npm run build

# Deploy to Netlify, Vercel, or GitHub Pages
# Upload the dist/ folder
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

### Environment Variables
```bash
# Production environment variables
VITE_API_URL=https://your-api.com
VITE_APP_VERSION=1.0.0
```

## 📊 Performance Optimization

### Bundle Size Optimization
- **Tree Shaking**: Vite automatically removes unused code
- **Code Splitting**: Use dynamic imports for large components
- **Asset Optimization**: Optimize images and reduce file sizes

### Runtime Performance
- **React.memo**: Memoize expensive components
- **useMemo/useCallback**: Optimize re-renders
- **Virtual Scrolling**: For large lists of items

### Loading Performance
- **Lazy Loading**: Load components on demand
- **Image Optimization**: Use modern image formats
- **Caching**: Implement proper browser caching

## 🧪 Testing

### Unit Testing Setup
```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

### Component Testing
```typescript
import { render, screen } from '@testing-library/react';
import { ProductList } from './ProductList';

test('renders product list', () => {
  render(<ProductList />);
  expect(screen.getByText('Products')).toBeInTheDocument();
});
```

### E2E Testing
```bash
npm install --save-dev playwright
npx playwright install
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use meaningful component and variable names
- Write comprehensive JSDoc comments
- Ensure responsive design compatibility
- Test across different browsers and devices

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Shadcn/ui** for the excellent component library
- **Radix UI** for accessible primitives
- **Tailwind CSS** for utility-first styling
- **Lucide** for beautiful icons
- **Vite** for fast development experience
- **React** team for the amazing framework

## 📞 Support

For support, email support@example.com or join our Discord channel.

## 🗺️ Roadmap

### Upcoming Features
- [ ] **Mobile App** - React Native companion app
- [ ] **Barcode Scanning** - Quick product entry via camera
- [ ] **AI Recommendations** - Smart purchase suggestions
- [ ] **Multi-User Support** - Family/household sharing
- [ ] **Advanced Analytics** - Predictive insights
- [ ] **Integration APIs** - Connect with smart home devices
- [ ] **Backup & Sync** - Cloud synchronization
- [ ] **Voice Commands** - Voice-controlled entry
- [ ] **AR Features** - Augmented reality item location
- [ ] **Smart Notifications** - ML-powered alerts

### Version History
- **v1.0.0** - Initial release with core features
- **v1.1.0** - Added accessories and digital products
- **v1.2.0** - Subscription management and enhanced UI
- **v1.3.0** - Advanced analytics and calendar integration

---

**Built with ❤️ using React, TypeScript, and modern web technologies.**