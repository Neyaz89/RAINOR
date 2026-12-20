'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { formatDateTime } from '@/lib/utils';
import { Search, Eye, CheckCircle, XCircle, Star, Trash2, ShieldCheck } from 'lucide-react';

interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  title: string | null;
  comment: string;
  verified_purchase: boolean;
  helpful_count: number;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
  products: {
    name: string;
  };
}

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const supabase = createClient();

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, searchQuery, statusFilter]);

  const fetchReviews = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles:user_id(full_name, email),
        products:product_id(name)
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setReviews(data as any);
    }
    setIsLoading(false);
  };

  const filterReviews = () => {
    let filtered = reviews;

    if (statusFilter !== 'all') {
      filtered = filtered.filter((review) => review.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (review) =>
          review.products.name.toLowerCase().includes(query) ||
          review.profiles.full_name.toLowerCase().includes(query) ||
          review.comment.toLowerCase().includes(query)
      );
    }

    setFilteredReviews(filtered);
  };

  const openReviewModal = (review: Review) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  };

  const handleApproveReview = async (reviewId: string) => {
    setIsUpdating(true);

    try {
      const { error } = await supabase
        .from('reviews')
        .update({ status: 'approved' })
        .eq('id', reviewId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Review approved successfully',
      });

      setIsModalOpen(false);
      fetchReviews();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to approve review',
        description: (error as Error).message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to reject this review?')) return;

    setIsUpdating(true);

    try {
      const { error } = await supabase
        .from('reviews')
        .update({ status: 'rejected' })
        .eq('id', reviewId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Review rejected',
      });

      setIsModalOpen(false);
      fetchReviews();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to reject review',
        description: (error as Error).message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to permanently delete this review?')) return;

    setIsUpdating(true);

    try {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Review deleted',
      });

      setIsModalOpen(false);
      fetchReviews();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to delete review',
        description: (error as Error).message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const stats = {
    total: reviews.length,
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Review Moderation</h1>
        <p className="text-sm text-gray-600 mt-1">Manage customer reviews</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-600 mt-1">Total</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-orange-600">{stats.pending}</div>
          <div className="text-sm text-gray-600 mt-1">Pending</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-green-600">{stats.approved}</div>
          <div className="text-sm text-gray-600 mt-1">Approved</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-gray-900">{stats.rejected}</div>
          <div className="text-sm text-gray-600 mt-1">Rejected</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-gray-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-gray-400"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Reviews Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Review</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredReviews.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-500">
                  No reviews found
                </td>
              </tr>
            ) : (
              filteredReviews.map((review) => (
                <tr key={review.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{review.products.name}</div>
                    {review.verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 mt-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{review.profiles.full_name}</div>
                    <div className="text-xs text-gray-500">{review.profiles.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-md">
                    <div className="text-sm text-gray-900 line-clamp-2">{review.comment}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                        review.status === 'pending'
                          ? 'bg-orange-100 text-orange-800'
                          : review.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {review.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDateTime(review.created_at).split(',')[0]}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {review.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveReview(review.id)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                            title="Approve"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRejectReview(review.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                            title="Reject"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => openReviewModal(review)}
                        className="p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && selectedReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Review Details</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200">
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Product</div>
                  <div className="text-sm font-medium text-gray-900">{selectedReview.products.name}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Status</div>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                      selectedReview.status === 'pending'
                        ? 'bg-orange-100 text-orange-800'
                        : selectedReview.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {selectedReview.status}
                  </span>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Customer</div>
                  <div className="text-sm text-gray-900">{selectedReview.profiles.full_name}</div>
                  <div className="text-xs text-gray-500">{selectedReview.profiles.email}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Date</div>
                  <div className="text-sm text-gray-900">
                    {formatDateTime(selectedReview.created_at).split(',')[0]}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < selectedReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                  {selectedReview.verified_purchase && (
                    <span className="inline-flex items-center gap-1 text-xs text-green-700 ml-2">
                      <ShieldCheck className="w-4 h-4" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                {selectedReview.title && (
                  <h3 className="text-base font-medium text-gray-900 mb-2">{selectedReview.title}</h3>
                )}
                <p className="text-sm text-gray-700 leading-relaxed">{selectedReview.comment}</p>
              </div>

              {selectedReview.helpful_count > 0 && (
                <div className="text-sm text-gray-600">
                  {selectedReview.helpful_count} customers found this helpful
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                {selectedReview.status === 'pending' && (
                  <>
                    <Button
                      onClick={() => handleApproveReview(selectedReview.id)}
                      disabled={isUpdating}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleRejectReview(selectedReview.id)}
                      disabled={isUpdating}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                    >
                      Reject
                    </Button>
                  </>
                )}
                <Button
                  onClick={() => handleDeleteReview(selectedReview.id)}
                  disabled={isUpdating}
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
