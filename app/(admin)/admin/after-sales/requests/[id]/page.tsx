/**
 * Admin Request Details Page
 * Complete request management with review, pickup, inspection, and refund actions
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check, X, Truck, Package, FileCheck, DollarSign, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import StatusTimeline from '@/components/after-sales/StatusTimeline';

export default function AdminRequestDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [reviewForm, setReviewForm] = useState({
    approved: true,
    admin_notes: '',
    customer_message: '',
  });

  const [pickupForm, setPickupForm] = useState({
    pickup_scheduled_date: '',
    carrier_name: '',
    pickup_instructions: '',
  });

  const [inspectionForm, setInspectionForm] = useState({
    condition: 'good' as 'good' | 'damaged' | 'defective',
    inspection_notes: '',
    approval_status: 'approved' as 'approved' | 'rejected',
    rejection_reason: '',
  });

  const [refundForm, setRefundForm] = useState({
    items_refund: 0,
    shipping_refund: 0,
    tax_refund: 0,
  });

  useEffect(() => {
    fetchRequest();
  }, [params.id]);

  const fetchRequest = async () => {
    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}`);
      const result = await response.json();

      if (result.success) {
        setRequest(result.data);
        // Set default refund amounts
        if (result.data.order) {
          setRefundForm({
            items_refund: result.data.order.subtotal || 0,
            shipping_refund: result.data.order.shipping_cost || 0,
            tax_refund: result.data.order.tax_amount || 0,
          });
        }
      } else {
        setError(result.error || 'Failed to load request');
      }
    } catch (err) {
      console.error('Error fetching request:', err);
      setError('An error occurred while loading the request');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!confirm(`Are you sure you want to ${reviewForm.approved ? 'approve' : 'reject'} this request?`)) {
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm),
      });

      const result = await response.json();

      if (result.success) {
        await fetchRequest(); // Reload
        alert('Request reviewed successfully');
      } else {
        setError(result.error || 'Failed to review request');
      }
    } catch (err) {
      console.error('Error reviewing request:', err);
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePickup = async () => {
    if (!pickupForm.pickup_scheduled_date || !pickupForm.carrier_name) {
      setError('Please fill in all required pickup fields');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}/pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pickupForm),
      });

      const result = await response.json();

      if (result.success) {
        await fetchRequest();
        alert('Pickup scheduled successfully');
        setPickupForm({ pickup_scheduled_date: '', carrier_name: '', pickup_instructions: '' });
      } else {
        setError(result.error || 'Failed to schedule pickup');
      }
    } catch (err) {
      console.error('Error scheduling pickup:', err);
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInspection = async () => {
    if (!inspectionForm.inspection_notes) {
      setError('Please provide inspection notes');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}/inspection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inspectionForm),
      });

      const result = await response.json();

      if (result.success) {
        await fetchRequest();
        alert('Inspection completed successfully');
      } else {
        setError(result.error || 'Failed to complete inspection');
      }
    } catch (err) {
      console.error('Error completing inspection:', err);
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = async () => {
    const totalRefund = refundForm.items_refund + refundForm.shipping_refund + refundForm.tax_refund;
    
    if (!confirm(`Are you sure you want to initiate refund of ₹${totalRefund.toFixed(2)}?`)) {
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(refundForm),
      });

      const result = await response.json();

      if (result.success) {
        await fetchRequest();
        alert('Refund initiated successfully');
      } else {
        setError(result.error || 'Failed to initiate refund');
      }
    } catch (err) {
      console.error('Error initiating refund:', err);
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const markProductReceived = async () => {
    if (!confirm('Mark product as received?')) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/after-sales/requests/${params.id}/receive`, {
        method: 'POST',
      });

      const result = await response.json();
      if (result.success) {
        await fetchRequest();
        alert('Product marked as received');
      } else {
        setError(result.error || 'Failed to mark as received');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-royal-blue"></div>
          <p className="mt-4 text-gray-600">Loading request details...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The requested after-sales request could not be found.'}</p>
          <Link href="/admin/after-sales/requests" className="text-royal-blue hover:text-blue-700">
            ← Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US');
  };

  const canReview = request.status === 'submitted' || request.status === 'under_review';
  const canPickup = request.status === 'approved' && request.request_type !== 'cancellation';
  const canReceive = request.status === 'pickup_arranged';
  const canInspect = request.status === 'product_received' && request.request_type !== 'cancellation';
  const canRefund =
    (request.status === 'inspection_completed' || request.status === 'approved') &&
    (request.request_type === 'return' || request.request_type === 'cancellation');

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Back Link */}
      <Link
        href="/admin/after-sales/requests"
        className="inline-flex items-center gap-2 text-royal-blue hover:text-blue-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Requests
      </Link>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-900 mb-1">Error</h4>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-lg border-2 border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1 capitalize">
              {request.request_type} Request
            </h1>
            <p className="text-gray-600">Request #{request.request_number}</p>
          </div>
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              request.status === 'completed' || request.status === 'refund_completed'
                ? 'bg-green-100 text-green-800'
                : request.status === 'rejected'
                ? 'bg-red-100 text-red-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {request.status.replace(/_/g, ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm text-gray-600 mb-1">Customer</p>
            <p className="font-medium text-gray-900">{request.profiles?.full_name || 'N/A'}</p>
            <p className="text-xs text-gray-600">{request.profiles?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Order</p>
            <p className="font-medium text-gray-900">#{request.order?.order_number}</p>
            <p className="text-xs text-gray-600">₹{request.order?.total_amount?.toFixed(2) || '0.00'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Submitted</p>
            <p className="font-medium text-gray-900">{formatDate(request.submitted_at)}</p>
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
          <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Request Information</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Reason</label>
                <p className="text-gray-900">{request.reason}</p>
              </div>
              {request.description && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900">{request.description}</p>
                </div>
              )}
              {request.order_item && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Product</label>
                  <p className="text-gray-900">
                    {request.order_item.product_name}
                    {request.order_item.variant_name && ` - ${request.order_item.variant_name}`}
                  </p>
                </div>
              )}
              {request.evidence_urls && request.evidence_urls.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Evidence Photos</label>
                  <div className="grid grid-cols-3 gap-3">
                    {request.evidence_urls.map((url: string, index: number) => (
                      <a key={index} href={url} target="_blank" rel="noopener noreferrer">
                        <img
                          src={url}
                          alt={`Evidence ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200 hover:border-royal-blue"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Review Form */}
          {canReview && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-royal-blue" />
                Review Request
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setReviewForm({ ...reviewForm, approved: true })}
                      className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                        reviewForm.approved
                          ? 'bg-green-50 border-green-500 text-green-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <Check className="w-5 h-5 mx-auto mb-1" />
                      Approve
                    </button>
                    <button
                      onClick={() => setReviewForm({ ...reviewForm, approved: false })}
                      className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                        !reviewForm.approved
                          ? 'bg-red-50 border-red-500 text-red-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <X className="w-5 h-5 mx-auto mb-1" />
                      Reject
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Admin Notes (Internal)
                  </label>
                  <textarea
                    value={reviewForm.admin_notes}
                    onChange={(e) => setReviewForm({ ...reviewForm, admin_notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Internal notes..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message to Customer {!reviewForm.approved && <span className="text-red-500">*</span>}
                  </label>
                  <textarea
                    value={reviewForm.customer_message}
                    onChange={(e) => setReviewForm({ ...reviewForm, customer_message: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="This message will be shown to the customer..."
                    required={!reviewForm.approved}
                  />
                </div>

                <Button onClick={handleReview} disabled={actionLoading} className="w-full">
                  {actionLoading ? 'Processing...' : `${reviewForm.approved ? 'Approve' : 'Reject'} Request`}
                </Button>
              </div>
            </div>
          )}

          {/* Pickup Form */}
          {canPickup && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-royal-blue" />
                Schedule Pickup
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Scheduled Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={pickupForm.pickup_scheduled_date}
                    onChange={(e) => setPickupForm({ ...pickupForm, pickup_scheduled_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Carrier Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={pickupForm.carrier_name}
                    onChange={(e) => setPickupForm({ ...pickupForm, carrier_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="e.g., BlueDart, Delhivery"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pickup Instructions
                  </label>
                  <textarea
                    value={pickupForm.pickup_instructions}
                    onChange={(e) => setPickupForm({ ...pickupForm, pickup_instructions: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Special instructions for pickup..."
                  />
                </div>

                <Button onClick={handlePickup} disabled={actionLoading} className="w-full">
                  {actionLoading ? 'Processing...' : 'Schedule Pickup'}
                </Button>
              </div>
            </div>
          )}

          {/* Mark as Received */}
          {canReceive && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Package className="w-5 h-5 text-royal-blue" />
                Mark Product as Received
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Confirm that the product has been received at your facility
              </p>
              <Button onClick={markProductReceived} disabled={actionLoading} className="w-full">
                {actionLoading ? 'Processing...' : 'Mark as Received'}
              </Button>
            </div>
          )}

          {/* Inspection Form */}
          {canInspect && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-yellow-600" />
                Product Inspection
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Condition <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={inspectionForm.condition}
                    onChange={(e) => setInspectionForm({ ...inspectionForm, condition: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="good">Good</option>
                    <option value="damaged">Damaged</option>
                    <option value="defective">Defective</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Inspection Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={inspectionForm.inspection_notes}
                    onChange={(e) => setInspectionForm({ ...inspectionForm, inspection_notes: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Detailed inspection findings..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Approval Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={inspectionForm.approval_status}
                    onChange={(e) => setInspectionForm({ ...inspectionForm, approval_status: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                {inspectionForm.approval_status === 'rejected' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rejection Reason <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={inspectionForm.rejection_reason}
                      onChange={(e) => setInspectionForm({ ...inspectionForm, rejection_reason: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Reason for rejection..."
                      required
                    />
                  </div>
                )}

                <Button onClick={handleInspection} disabled={actionLoading} className="w-full">
                  {actionLoading ? 'Processing...' : 'Complete Inspection'}
                </Button>
              </div>
            </div>
          )}

          {/* Refund Form */}
          {canRefund && (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Initiate Refund
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Items Refund</label>
                  <input
                    type="number"
                    value={refundForm.items_refund}
                    onChange={(e) => setRefundForm({ ...refundForm, items_refund: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Shipping Refund</label>
                  <input
                    type="number"
                    value={refundForm.shipping_refund}
                    onChange={(e) => setRefundForm({ ...refundForm, shipping_refund: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Refund</label>
                  <input
                    type="number"
                    value={refundForm.tax_refund}
                    onChange={(e) => setRefundForm({ ...refundForm, tax_refund: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    step="0.01"
                  />
                </div>

                <div className="pt-3 border-t-2 border-gray-300">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-medium text-gray-700">Total Refund</span>
                    <span className="text-2xl font-bold text-gray-900">
                      ₹{(refundForm.items_refund + refundForm.shipping_refund + refundForm.tax_refund).toFixed(2)}
                    </span>
                  </div>

                  <Button onClick={handleRefund} disabled={actionLoading} className="w-full">
                    {actionLoading ? 'Processing...' : 'Initiate Refund'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <StatusTimeline statusHistory={request.status_history || []} currentStatus={request.status} />
        </div>
      </div>
    </div>
  );
}
