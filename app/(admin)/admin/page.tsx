'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  Package,
  ShoppingCart,
  Users,
  Star,
  Shield,
  HeadphonesIcon,
  TrendingUp,
  IndianRupee,
  ArrowUpRight,
  LayoutGrid,
  Eye,
  Search,
  ShoppingBag,
} from 'lucide-react';

function AdminDashboardContent() {
  const [stats, setStats] = useState<{
    revenue: number;
    orders: number;
    customers: number;
    products: number;
    pendingOrders: number;
    newCustomers: number;
    outOfStock: number;
    cartItems: number;
    productViews: number;
    searches: number;
  }>({
    revenue: 0,
    orders: 0,
    customers: 0,
    products: 0,
    pendingOrders: 0,
    newCustomers: 0,
    outOfStock: 0,
    cartItems: 0,
    productViews: 0,
    searches: 0,
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true);

      // Fetch out of stock products
      const { count: outOfStockCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('stock', 0);

      // Fetch orders count
      const { count: ordersCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true });

      // Fetch pending orders
      const { count: pendingOrdersCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      // Fetch total revenue
      const { data: revenueData } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('status', 'completed');

      const totalRevenue = revenueData?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

      // Fetch customers count
      const { count: customersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer');

      // Fetch new customers this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: newCustomersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer')
        .gte('created_at', startOfMonth.toISOString());

      // Fetch cart items count
      const { count: cartItemsCount } = await supabase
        .from('cart_items')
        .select('*', { count: 'exact', head: true });

      // Fetch product views count (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { count: viewsCount } = await supabase
        .from('product_views')
        .select('*', { count: 'exact', head: true })
        .gte('viewed_at', thirtyDaysAgo.toISOString());

      // Fetch search queries count (last 30 days)
      const { count: searchesCount } = await supabase
        .from('search_queries')
        .select('*', { count: 'exact', head: true })
        .gte('searched_at', thirtyDaysAgo.toISOString());

      // Fetch top products by cart additions
      const { data: topProductsData } = await supabase
        .from('cart_items')
        .select('product_id, quantity, products(name, price, images)')
        .limit(5);

      // Group by product and count
      const productCounts = topProductsData?.reduce((acc: any, item: any) => {
        const id = item.product_id;
        if (!acc[id]) {
          acc[id] = {
            product: item.products,
            count: 0,
          };
        }
        acc[id].count += item.quantity;
        return acc;
      }, {});

      const topProductsArray = Object.values(productCounts || {})
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 5);

      setTopProducts(topProductsArray);

      // Fetch recent orders
      const { data: ordersData } = await supabase
        .from('orders')
        .select('id, total_amount, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentOrders(ordersData || []);

      setStats({
        revenue: totalRevenue,
        orders: ordersCount || 0,
        customers: customersCount || 0,
        products: productsCount || 0,
        pendingOrders: pendingOrdersCount || 0,
        newCustomers: newCustomersCount || 0,
        outOfStock: outOfStockCount || 0,
        cartItems: cartItemsCount || 0,
        productViews: viewsCount || 0,
        searches: searchesCount || 0,
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setIsLoading(false);
    }
  };

  const statsCards = [
    { 
      label: 'Revenue', 
      value: `₹${stats.revenue.toLocaleString('en-IN')}`,
      subtext: 'vs last month',
      change: '+0%',
      icon: IndianRupee,
    },
    { 
      label: 'Orders', 
      value: stats.orders.toString(),
      subtext: `${stats.pendingOrders} pending`,
      change: '+0%',
      icon: ShoppingCart,
    },
    { 
      label: 'Customers', 
      value: stats.customers.toString(),
      subtext: `${stats.newCustomers} new this month`,
      change: '+0%',
      icon: Users,
    },
    { 
      label: 'Products', 
      value: stats.products.toString(),
      subtext: `${stats.outOfStock} out of stock`,
      change: '+0',
      icon: Package,
    },
  ];

  const analyticsCards = [
    {
      label: 'Cart Items',
      value: stats.cartItems.toString(),
      icon: ShoppingBag,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Product Views',
      value: stats.productViews.toString(),
      icon: Eye,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Searches',
      value: stats.searches.toString(),
      icon: Search,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];

  const sections = [
    {
      title: 'Products',
      href: '/admin/products',
      icon: Package,
      description: 'Manage inventory',
    },
    {
      title: 'Orders',
      href: '/admin/orders',
      icon: ShoppingCart,
      description: 'Process orders',
    },
    {
      title: 'Customers',
      href: '/admin/customers',
      icon: Users,
      description: 'View customers',
    },
    {
      title: 'Reviews',
      href: '/admin/reviews',
      icon: Star,
      description: 'Moderate reviews',
    },
    {
      title: 'Warranty',
      href: '/admin/warranty',
      icon: Shield,
      description: 'Handle claims',
    },
    {
      title: 'Support',
      href: '/admin/support',
      icon: HeadphonesIcon,
      description: 'Support tickets',
    },
    {
      title: 'Analytics',
      href: '/admin/analytics',
      icon: TrendingUp,
      description: 'View reports',
    },
    {
      title: 'Categories',
      href: '/admin/categories',
      icon: LayoutGrid,
      description: 'Manage categories',
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">Overview of your store performance</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6 sm:mb-8">
          {statsCards.map((stat) => (
            <div key={stat.label} className="bg-white overflow-hidden shadow-sm border border-gray-200 rounded-lg">
              <div className="p-4 sm:p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <stat.icon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                  </div>
                  <div className="ml-4 sm:ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">{stat.label}</dt>
                      <dd className="flex items-baseline">
                        <div className="text-xl sm:text-2xl font-semibold text-gray-900">{stat.value}</div>
                        <div className="ml-2 flex items-baseline text-xs sm:text-sm font-semibold text-green-600">
                          {stat.change}
                        </div>
                      </dd>
                      <dd className="text-xs text-gray-400 mt-1">{stat.subtext}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-3 mb-6 sm:mb-8">
          {analyticsCards.map((card) => (
            <div key={card.label} className="bg-white overflow-hidden shadow-sm border border-gray-200 rounded-lg">
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-500">{card.label}</p>
                    <p className="mt-2 text-2xl sm:text-3xl font-semibold text-gray-900">{card.value}</p>
                    <p className="mt-1 text-xs text-gray-400">Last 30 days</p>
                  </div>
                  <div className={`p-2 sm:p-3 rounded-lg ${card.bgColor}`}>
                    <card.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${card.color}`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Top Products & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Top Products in Cart */}
          <div className="bg-white shadow-sm border border-gray-200 rounded-lg">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
              <h3 className="text-sm sm:text-base font-medium text-gray-900">Most Added to Cart</h3>
            </div>
            <div className="p-4 sm:p-5">
              {topProducts.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {topProducts.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded flex items-center justify-center text-gray-600 font-medium text-xs sm:text-sm">
                          #{idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{item.product?.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-500">₹{item.product?.price || 0}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <p className="text-xs sm:text-sm font-semibold text-gray-900">{item.count} times</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 text-gray-400">
                  <ShoppingBag className="mx-auto h-10 w-10 sm:h-12 sm:w-12 mb-2 opacity-50" />
                  <p className="text-xs sm:text-sm">No products in carts yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white shadow-sm border border-gray-200 rounded-lg">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
              <h3 className="text-sm sm:text-base font-medium text-gray-900">Recent Orders</h3>
            </div>
            <div className="p-4 sm:p-5">
              {recentOrders.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                          Order #{order.id.slice(0, 8)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <p className="text-xs sm:text-sm font-semibold text-gray-900">
                          ₹{Number(order.total_amount).toLocaleString('en-IN')}
                        </p>
                        <span className={`inline-flex text-xs px-2 py-1 rounded-full ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 text-gray-400">
                  <ShoppingCart className="mx-auto h-10 w-10 sm:h-12 sm:w-12 mb-2 opacity-50" />
                  <p className="text-xs sm:text-sm">No orders yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Quick Links</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {sections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="relative bg-white p-3 sm:p-4 shadow-sm border border-gray-200 rounded-lg hover:shadow-md hover:border-gray-300 transition-all group"
              >
                <div className="flex items-start">
                  <section.icon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-300 absolute top-3 right-3 sm:top-4 sm:right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 sm:mt-3">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-900">{section.title}</h3>
                  <p className="mt-1 text-xs text-gray-500">{section.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute requireAdmin>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
