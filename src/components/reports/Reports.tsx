import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sampleProducts, sampleCategories, sampleWarranties, sampleAMCs, sampleServiceLogs } from '@/lib/data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Calendar, Wrench } from 'lucide-react';

const COLORS = ['#3B82F6', '#14B8A6', '#F97316', '#8B5CF6', '#EF4444', '#10B981'];

export function Reports() {
  // Calculate expenditure by category
  const expenditureByCategory = sampleCategories.map(category => {
    const categoryProducts = sampleProducts.filter(p => p.categoryId === category.id);
    const totalSpent = categoryProducts.reduce((sum, product) => sum + product.purchasePrice, 0);
    return {
      name: category.name,
      value: totalSpent,
      color: category.color,
    };
  }).filter(item => item.value > 0);

  // Calculate warranty status distribution
  const warrantyStatusData = [
    { name: 'Active', value: sampleWarranties.filter(w => w.status === 'active').length, color: '#10B981' },
    { name: 'Expiring', value: sampleWarranties.filter(w => w.status === 'expiring').length, color: '#F59E0B' },
    { name: 'Expired', value: sampleWarranties.filter(w => w.status === 'expired').length, color: '#EF4444' },
  ].filter(item => item.value > 0);

  // Calculate products by age
  const productAgeData = sampleProducts.map(product => {
    const purchaseDate = new Date(product.purchaseDate);
    const now = new Date();
    const ageInMonths = Math.floor((now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
    return { ...product, ageInMonths };
  });

  const ageDistribution = [
    { name: '0-6 months', value: productAgeData.filter(p => p.ageInMonths <= 6).length },
    { name: '6-12 months', value: productAgeData.filter(p => p.ageInMonths > 6 && p.ageInMonths <= 12).length },
    { name: '1-2 years', value: productAgeData.filter(p => p.ageInMonths > 12 && p.ageInMonths <= 24).length },
    { name: '2+ years', value: productAgeData.filter(p => p.ageInMonths > 24).length },
  ].filter(item => item.value > 0);

  // Calculate monthly spending (simulated data)
  const monthlySpending = [
    { month: 'Jan', amount: 1200 },
    { month: 'Feb', amount: 800 },
    { month: 'Mar', amount: 1500 },
    { month: 'Apr', amount: 600 },
    { month: 'May', amount: 900 },
    { month: 'Jun', amount: 1300 },
  ];

  const totalInventoryValue = sampleProducts.reduce((sum, product) => sum + product.purchasePrice, 0);
  const totalServiceCost = sampleServiceLogs.reduce((sum, log) => sum + log.cost, 0);
  const averageProductValue = totalInventoryValue / sampleProducts.length;

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">Analytics and insights for your household inventory</p>
        </div>
        <Select defaultValue="all-time">
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select time period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-time">All Time</SelectItem>
            <SelectItem value="last-year">Last Year</SelectItem>
            <SelectItem value="last-6-months">Last 6 Months</SelectItem>
            <SelectItem value="last-3-months">Last 3 Months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalInventoryValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Combined purchase value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Product Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${averageProductValue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">Per product average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Service Costs</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalServiceCost}</div>
            <p className="text-xs text-muted-foreground">Maintenance and repairs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Under Warranty</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleWarranties.filter(w => w.status === 'active').length}</div>
            <p className="text-xs text-muted-foreground">Currently protected</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
            <CardDescription>Total purchase value by product category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenditureByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expenditureByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Spending Trend</CardTitle>
            <CardDescription>Purchase amounts over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlySpending}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value}`} />
                <Bar dataKey="amount" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Warranty Status</CardTitle>
            <CardDescription>Distribution of warranty statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={warrantyStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {warrantyStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product Age Distribution</CardTitle>
            <CardDescription>Age of products in your inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ageDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#14B8A6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}