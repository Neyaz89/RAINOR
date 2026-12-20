/**
 * Customer Request Details Page
 * Shows full details of a specific request
 */

import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, Truck, FileText, DollarSign } from 'lucide-react';
import StatusTimeline from '@/components/after-sales/StatusTimeline';

async function getRequestDetails(requestId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/account/requests/${requestId}`);
  }

  // Fetch request with all related data
  const { data: request, error } = await supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(*),
      order_item:order_items(*),
      status_history:request_status_history(*),
      pickup_details(*),
      inspection_record:inspection_records(*),
      refund:refunds(*),
      replacement_order:replacement_orders(*)
    `)
    .eq('id', requestId)
    .single();

  if (error || !request) {
    notFound();
  }

  // Verify ownership
  if (request.user_id !== user.id) {
    redirect('/account/requests');
  }

  return request as any;
}

export default async function RequestDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const request = await getRequestDetails(params.id);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Back Link */}
      <Link
        href="/account/requests"
        className="inline-flex items-center gap-2 text-royal-blue hover:text-blue-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Requests
      </Link>

      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              {getTypeLabel(request.request_type)} Request
            </h1>
            <p className="text-gray-600">Request #{request.request_number}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-600 mb-1">Submitted</p>
            <p className="font-medium text-gray-900">{formatDate(request.submitted_at)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Order Number</p>
            <p className="font-medium text-gray-900">#{request.order?.order_number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Order Total</p>
            <p className="font-medium text-gray-900">₹{request.order?.total_amount?.toFixed(2) || '0.00'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Payment Method</p>
            <p className="font-medium text-gray-900 uppercase">{request.order?.payment_method}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Request Details */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-royal-blue" />
              Request Details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Reason</label>
                <p className="text-gray-900 mt-1">{request.reason}</p>
              </div>

              {request.description && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900 mt-1">{request.description}</p>
                </div>
              )}

              {request.order_item && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Product</label>
                  <p className="text-gray-900 mt-1">
                    {request.order_item.product_name}
                    {request.order_item.variant_name && ` - ${request.order_item.variant_name}`}
                  </p>
                  <p className="text-sm text-gray-600">
                    Quantity: {request.order_item.quantity} × ₹{request.order_item.unit_price}
                  </p>
                </div>
              )}

              {request.evidence_urls && request.evidence_urls.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Evidence Photos
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {request.evidence_urls.map((url: string, index: number) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <img
                          src={url}
                          alt={`Evidence ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200 hover:border-royal-blue transition-colors"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {request.resolution_notes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <label className="text-sm font-medium text-blue-900 mb-1 block">
                    Resolution Notes
                  </label>
                  <p className="text-sm text-blue-800">{request.resolution_notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Pickup Details */}
          {request.pickup_details && request.pickup_details.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-royal-blue" />
                Pickup Information
              </h2>

              <div className="space-y-3">
                {request.pickup_details[0].pickup_scheduled_date && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Scheduled Date</label>
                    <p className="text-gray-900">{request.pickup_details[0].pickup_scheduled_date}</p>
                  </div>
                )}

                {request.pickup_details[0].pickup_instructions && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Instructions</label>
                    <p className="text-gray-900">{request.pickup_details[0].pickup_instructions}</p>
                  </div>
                )}

                {request.pickup_details[0].carrier_name && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Carrier</label>
                    <p className="text-gray-900">{request.pickup_details[0].carrier_name}</p>
                  </div>
                )}

                {request.pickup_details[0].pickup_tracking_number && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Tracking Number</label>
                    <p className="text-gray-900 font-mono">{request.pickup_details[0].pickup_tracking_number}</p>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-200">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      request.pickup_details[0].pickup_status === 'picked_up'
                        ? 'bg-green-100 text-green-800'
                        : request.pickup_details[0].pickup_status === 'scheduled'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {request.pickup_details[0].pickup_status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Refund Information */}
          {request.refund && request.refund.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-royal-blue" />
                Refund Information
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">Refund Amount</span>
                  <span className="font-bold text-gray-900 text-lg">
                    ₹{request.refund[0]?.refund_amount?.toFixed(2) || '0.00'}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-200 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Items Refund</span>
                    <span className="text-gray-900">₹{request.refund[0]?.items_refund?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping Refund</span>
                    <span className="text-gray-900">₹{request.refund[0]?.shipping_refund?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax Refund</span>
                    <span className="text-gray-900">₹{request.refund[0]?.tax_refund?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Status</span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        request.refund[0].status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : request.refund[0].status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : request.refund[0].status === 'processing'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {request.refund[0].status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {request.refund[0].refund_method && (
                  <div className="text-sm text-gray-600">
                    Refund Method: {request.refund[0].refund_method.replace('_', ' ').toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Replacement Information */}
          {request.replacement_order && request.replacement_order.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-royal-blue" />
                Replacement Information
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <p className="text-gray-900 capitalize">{request.replacement_order[0].status}</p>
                </div>

                {request.replacement_order[0].tracking_number && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Tracking Number</label>
                    <p className="text-gray-900 font-mono">{request.replacement_order[0].tracking_number}</p>
                  </div>
                )}

                {request.replacement_order[0].carrier_name && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Carrier</label>
                    <p className="text-gray-900">{request.replacement_order[0].carrier_name}</p>
                  </div>
                )}

                {request.replacement_order[0].shipped_at && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Shipped On</label>
                    <p className="text-gray-900">{formatDate(request.replacement_order[0].shipped_at)}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Status Timeline */}
        <div className="lg:col-span-1">
          <StatusTimeline
            statusHistory={request.status_history || []}
            currentStatus={request.status}
          />
        </div>
      </div>
    </div>
  );
}
