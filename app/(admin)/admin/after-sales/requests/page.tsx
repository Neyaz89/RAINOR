/**
 * Admin Requests List Page
 * Browse and filter all after-sales requests
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Search, Filter, Package } from 'lucide-react';

async function getRequests(searchParams: any) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/after-sales/requests');
  }

  let query = supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(order_number, total_amount),
      order_item:order_items(product_name, variant_name),
      profiles:profiles(full_name, email)
    `)
    .order('created_at', { ascending: false });

  // Apply filters
  if (searchParams.status) {
    if (searchParams.status === 'pending') {
      query = query.in('status', ['submitted', 'under_review']);
    } else {
      query = query.eq('status', searchParams.status);
    }
  }

  if (searchParams.type) {
    query = query.eq('request_type', searchParams.type);
  }

  if (searchParams.search) {
    query = query.or(
      `request_number.ilike.%${searchParams.search}%,reason.ilike.%${searchParams.search}%`
    );
  }

  const { data: requests, error } = await query;

  if (error) {
    console.error('Error fetching requests:', error);
    return [];
  }

  return (requests || []) as any[];
}

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: { status?: string; type?: string; search?: string };
}) {
  const requests = await getRequests(searchParams);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; label: string }> = {
      submitted: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Submitted' },
      under_review: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Under Review' },
      approved: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Rejected' },
      pickup_arranged: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Pickup Arranged' },
      product_received: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Product Received' },
      inspection_in_progress: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Inspecting' },
      inspection_completed: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Inspection Done' },
      refund_initiated: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Refund Initiated' },
      refund_processing: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Refund Processing' },
      refund_completed: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Refund Completed' },
      replacement_processing: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Replacement Processing' },
      replacement_shipped: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Replacement Shipped' },
      completed: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Completed' },
      cancelled: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Cancelled' },
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800 border-gray-200', label: status };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">All Requests</h1>
        <p className="text-gray-600">Browse and manage all after-sales requests</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border-2 border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Request number or reason..."
                defaultValue={searchParams.search || ''}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              defaultValue={searchParams.status || ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="pickup_arranged">Pickup Arranged</option>
              <option value="product_received">Product Received</option>
              <option value="inspection_in_progress">Inspecting</option>
              <option value="refund_processing">Refund Processing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              defaultValue={searchParams.type || ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
            >
              <option value="">All Types</option>
              <option value="cancellation">Cancellation</option>
              <option value="return">Return</option>
              <option value="replacement">Replacement</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {requests.length} request{requests.length !== 1 ? 's' : ''}
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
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
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Reason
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
              {requests.map((request: any) => (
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
                      <div className="text-gray-500 text-xs">{request.profiles?.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="text-gray-900">#{request.order?.order_number}</div>
                      <div className="text-gray-500 text-xs">₹{request.order?.total_amount?.toFixed(2) || '0.00'}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {request.order_item
                        ? `${request.order_item.product_name}${
                            request.order_item.variant_name ? ` - ${request.order_item.variant_name}` : ''
                          }`
                        : 'Full Order'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">{request.reason}</div>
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

        {requests.length === 0 && (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Requests Found</h3>
            <p className="text-gray-600">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
