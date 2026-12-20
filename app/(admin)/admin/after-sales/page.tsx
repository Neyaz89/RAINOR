/**
 * Admin After-Sales Dashboard
 * Overview statistics and quick actions
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Package, Clock, CheckCircle, XCircle, TrendingUp, DollarSign } from 'lucide-react';

async function getDashboardStats() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await (await supabase).auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/after-sales');
  }

  // Fetch stats
  const { data: requests } = await (await supabase)
    .from('after_sales_requests')
    .select('status, request_type, created_at');

  const { data: refunds } = await (await supabase)
    .from('refunds')
    .select('status, refund_amount');

  // Calculate stats
  const stats = {
    total: requests?.length || 0,
    pending: requests?.filter((r: any) => r.status === 'submitted' || r.status === 'under_review').length || 0,
    approved: requests?.filter((r: any) => r.status === 'approved').length || 0,
    completed: requests?.filter((r: any) => r.status === 'completed').length || 0,
    rejected: requests?.filter((r: any) => r.status === 'rejected').length || 0,
    totalRefunds: refunds?.reduce((sum: number, r: any) => sum + Number(r.refund_amount), 0) || 0,
    pendingRefunds: refunds?.filter((r: any) => r.status === 'initiated' || r.status === 'processing').length || 0,
  };

  // Recent requests
  const { data: recentRequests } = await (await supabase)
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(order_number),
      profiles:profiles(full_name, email)
    `)
    .order('created_at', { ascending: false })
    .limit(10);

  return { stats, recentRequests: (recentRequests || []) as any };
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  link,
}: {
  title: string;
  value: number | string;
  icon: any;
  color: string;
  link?: string;
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const content = (
    <div className="bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-royal-blue transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color as keyof typeof colorClasses]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  return link ? <Link href={link}>{content}</Link> : content;
}

export default async function AfterSalesDashboard() {
  const { stats, recentRequests } = await getDashboardStats();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; label: string }> = {
      submitted: { color: 'bg-yellow-100 text-yellow-800', label: 'Submitted' },
      under_review: { color: 'bg-blue-100 text-blue-800', label: 'Under Review' },
      approved: { color: 'bg-green-100 text-green-800', label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', label: 'Rejected' },
      completed: { color: 'bg-green-100 text-green-800', label: 'Completed' },
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', label: status };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">After-Sales Dashboard</h1>
        <p className="text-gray-600">Manage cancellations, returns, and replacements</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Requests"
          value={stats.total}
          icon={Package}
          color="blue"
          link="/admin/after-sales/requests"
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          color="yellow"
          link="/admin/after-sales/requests?status=pending"
        />
        <StatCard
          title="Approved"
          value={stats.approved}
          icon={CheckCircle}
          color="green"
          link="/admin/after-sales/requests?status=approved"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={TrendingUp}
          color="purple"
          link="/admin/after-sales/requests?status=completed"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Refund Summary</h3>
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Refunded</span>
              <span className="text-2xl font-bold text-gray-900">₹{stats.totalRefunds.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
              <span className="text-gray-600">Pending Refunds</span>
              <span className="text-lg font-semibold text-yellow-600">{stats.pendingRefunds}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Quick Actions</h3>
          </div>
          <div className="space-y-2">
            <Link
              href="/admin/after-sales/requests?status=submitted"
              className="block px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-700 font-medium transition-colors"
            >
              Review New Requests →
            </Link>
            <Link
              href="/admin/after-sales/requests?status=approved"
              className="block px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg text-green-700 font-medium transition-colors"
            >
              Arrange Pickups →
            </Link>
            <Link
              href="/admin/after-sales/requests?status=product_received"
              className="block px-4 py-3 bg-yellow-50 hover:bg-yellow-100 rounded-lg text-yellow-700 font-medium transition-colors"
            >
              Inspect Products →
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Requests Table */}
      <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Requests</h3>
            <Link
              href="/admin/after-sales/requests"
              className="text-royal-blue hover:text-blue-700 font-medium text-sm"
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Request
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentRequests.map((request: any) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">#{request.request_number}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900 capitalize">{request.request_type}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{request.profiles?.full_name || 'N/A'}</div>
                      <div className="text-gray-500">{request.profiles?.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">#{request.order?.order_number}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(request.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(request.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Link
                      href={`/admin/after-sales/requests/${request.id}`}
                      className="text-royal-blue hover:text-blue-700 font-medium text-sm"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {recentRequests.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No requests yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
