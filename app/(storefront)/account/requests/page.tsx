/**
 * Customer Request History Page
 * Shows all after-sales requests for the logged-in user
 */

import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Package, ArrowRight, Filter } from 'lucide-react';
import type { AfterSalesRequest } from '@/types';

export const metadata = {
  title: 'My Requests | RAINOR',
  description: 'View your cancellation, return, and replacement requests',
};

async function getRequests() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/account/requests');
  }

  const { data: requests, error } = await supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(order_number, total_amount),
      order_item:order_items(product_name, variant_name)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching requests:', error);
    return [];
  }

  return requests as any[];
}

function RequestCard({ request }: { request: any }) {
  const getStatusColor = (status: string) => {
    if (status === 'completed' || status === 'refund_completed' || status === 'replacement_shipped') {
      return 'bg-green-100 text-green-800 border-green-200';
    }
    if (status === 'rejected' || status === 'refund_failed' || status === 'cancelled') {
      return 'bg-red-100 text-red-800 border-red-200';
    }
    if (status === 'submitted' || status === 'under_review') {
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cancellation':
        return '🚫';
      case 'return':
        return '↩️';
      case 'replacement':
        return '🔄';
      default:
        return '📦';
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Link href={`/account/requests/${request.id}`}>
      <div className="bg-white rounded-lg border-2 border-gray-200 hover:border-royal-blue p-6 transition-all hover:shadow-md">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <span className="text-3xl">{getTypeIcon(request.request_type)}</span>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">
                {request.request_type.charAt(0).toUpperCase() + request.request_type.slice(1)} Request
              </h3>
              <p className="text-sm text-gray-600">Request #{request.request_number}</p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
              request.status
            )}`}
          >
            {formatStatus(request.status)}
          </span>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Order:</span>
            <span className="font-medium text-gray-900">#{request.order?.order_number}</span>
          </div>
          {request.order_item && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Product:</span>
              <span className="font-medium text-gray-900 text-right">
                {request.order_item.product_name}
                {request.order_item.variant_name && ` - ${request.order_item.variant_name}`}
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Submitted:</span>
            <span className="font-medium text-gray-900">{formatDate(request.submitted_at)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Reason:</span>
            <span className="font-medium text-gray-900 text-right">{request.reason}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <span className="text-sm text-gray-600">
            {request.order ? `₹${request.order.total_amount.toFixed(2)}` : ''}
          </span>
          <div className="flex items-center gap-2 text-royal-blue font-medium text-sm">
            View Details
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-xl font-bold text-gray-900 mb-2">No Requests Yet</h3>
      <p className="text-gray-600 mb-6">
        You haven't submitted any cancellation, return, or replacement requests.
      </p>
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-2 px-6 py-3 bg-royal-blue text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        View Orders
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default async function RequestsPage() {
  const requests = await getRequests();

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Requests</h1>
        <p className="text-gray-600">
          Track your cancellation, return, and replacement requests
        </p>
      </div>

      {/* Requests Grid */}
      {requests.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </div>
  );
}
