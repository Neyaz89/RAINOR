'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { createClient } from '@/lib/supabase/client';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Eye, Search, ShoppingCart, Package, Calendar } from 'lucide-react';

function AnalyticsContent() {
  const [timeRange, setTimeRange] = useState('7days');
  const [analytics, setAnalytics] = useState<{
    topViewedProducts: any[];
    topSearchQueries: any[];
    dailyViews: any[];
    categoryDistribution: any[];
    cartConversion: { addedToCart: number; purchased: number; abandoned: number };
  }>({
    topViewedProducts: [],
    topSearchQueries: [],
    dailyViews: [],
    categoryDistribution: [],
    cartConversion: { addedToCart: 0, purchased: 0, abandoned: 0 },
  });
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setIsLoading(true);

    const daysMap: any = {
      '7days': 7,
      '30days': 30,
      '90days': 90,
    };

    const days = daysMap[timeRange] || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    try {
      // Fetch top viewed products
      const { data: viewsData } = await supabase
        .from('product_views')
        .select('product_id, products(name, price)')
        .gte('viewed_at', startDate.toISOString());

      // Count views per product
      const productViewCounts: any = {};
      viewsData?.forEach((view: any) => {
        const id = view.product_id;
        if (!productViewCounts[id]) {
          productViewCounts[id] = {
            name: view.products?.name || 'Unknown',
            price: view.products?.price || 0,
            views: 0,
          };
        }
        productViewCounts[id].views += 1;
      });

      const topViewed = Object.values(productViewCounts)
        .sort((a: any, b: any) => b.views - a.views)
        .slice(0, 10);

      // Fetch top search queries
      const { data: searchData } = await supabase
        .from('search_queries')
        .select('query')
        .gte('searched_at', startDate.toISOString());

      const searchCounts: any = {};
      searchData?.forEach((search: any) => {
        const q = search.query.toLowerCase();
        searchCounts[q] = (searchCounts[q] || 0) + 1;
      });

      const topSearches = Object.entries(searchCounts)
        .map(([query, count]) => ({ query, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10);

      // Fetch daily views for chart
      const dailyViewsData: any = {};
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dailyViewsData[dateStr] = { date: dateStr, views: 0, searches: 0 };
      }

      viewsData?.forEach((view: any) => {
        const dateStr = new Date(view.viewed_at).toISOString().split('T')[0];
        if (dailyViewsData[dateStr]) {
          dailyViewsData[dateStr].views += 1;
        }
      });

      searchData?.forEach((search: any) => {
        const dateStr = new Date(search.searched_at).toISOString().split('T')[0];
        if (dailyViewsData[dateStr]) {
          dailyViewsData[dateStr].searches += 1;
        }
      });

      const dailyViewsArray = Object.values(dailyViewsData)
        .sort((a: any, b: any) => a.date.localeCompare(b.date))
        .map((item: any) => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          views: item.views,
          searches: item.searches,
        }));

      // Fetch category distribution
      const { data: productsData } = await supabase
        .from('products')
        .select('category_id, categories(name)');

      const categoryCounts: any = {};
      productsData?.forEach((product: any) => {
        const catName = product.categories?.name || 'Uncategorized';
        categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
      });

      const categoryDist = Object.entries(categoryCounts).map(([name, value]) => ({
        name,
        value,
      }));

      // Fetch cart conversion data
      const { count: cartItemsCount } = await supabase
        .from('cart_items')
        .select('*', { count: 'exact', head: true });

      const { count: ordersCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true });

      const abandoned = Math.max(0, (cartItemsCount || 0) - (ordersCount || 0));

      setAnalytics({
        topViewedProducts: topViewed as any,
        topSearchQueries: topSearches as any,
        dailyViews: dailyViewsArray as any,
        categoryDistribution: categoryDist as any,
        cartConversion: {
          addedToCart: cartItemsCount || 0,
          purchased: ordersCount || 0,
          abandoned: abandoned,
        },
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setIsLoading(false);
    }
  };

  const COLORS = ['#0047AB', '#DC143C', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#06B6D4'];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Analytics</h1>
            <p className="mt-1 text-sm text-gray-500">Detailed insights into your store performance</p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
              <option value="90days">Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Conversion Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Added to Cart</p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{analytics.cartConversion.addedToCart}</p>
              </div>
              <ShoppingCart className="h-10 w-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Purchased</p>
                <p className="mt-2 text-3xl font-semibold text-green-600">{analytics.cartConversion.purchased}</p>
              </div>
              <TrendingUp className="h-10 w-10 text-green-500" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Abandoned Carts</p>
                <p className="mt-2 text-3xl font-semibold text-red-600">{analytics.cartConversion.abandoned}</p>
              </div>
              <ShoppingCart className="h-10 w-10 text-red-500" />
            </div>
          </div>
        </div>

        {/* Daily Views & Searches Chart */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
          <h3 className="text-base font-medium text-gray-900 mb-4">Daily Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.dailyViews}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="views" stroke="#0047AB" strokeWidth={2} name="Product Views" />
              <Line type="monotone" dataKey="searches" stroke="#DC143C" strokeWidth={2} name="Searches" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Viewed Products & Top Searches */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Top Viewed Products */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-5 w-5 text-gray-600" />
              <h3 className="text-base font-medium text-gray-900">Most Viewed Products</h3>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={analytics.topViewedProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Bar dataKey="views" fill="#0047AB" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Search Queries */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-gray-600" />
              <h3 className="text-base font-medium text-gray-900">Top Search Queries</h3>
            </div>
            {analytics.topSearchQueries.length > 0 ? (
              <div className="space-y-3">
                {analytics.topSearchQueries.map((search: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium text-gray-900">{search.query}</span>
                    </div>
                    <span className="text-sm text-gray-500">{search.count} searches</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Search className="mx-auto h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">No search data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Package className="h-5 w-5 text-gray-600" />
            <h3 className="text-base font-medium text-gray-900">Products by Category</h3>
          </div>
          {analytics.categoryDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.categoryDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Package className="mx-auto h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm">No category data yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ProtectedRoute requireAdmin>
      <AnalyticsContent />
    </ProtectedRoute>
  );
}
