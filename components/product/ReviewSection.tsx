'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils';
import { Star, ThumbsUp } from 'lucide-react';

interface Review {
  id: string;
  user_id: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
  profiles: {
    full_name: string;
  };
}

interface ReviewSectionProps {
  productId: string;
}

export default function ReviewSection({ productId }: ReviewSectionProps) {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userHasReviewed, setUserHasReviewed] = useState(false);
  const [userHasPurchased, setUserHasPurchased] = useState(false);
  const supabase = createClient();

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
  });

  useEffect(() => {
    fetchReviews();
    if (user) {
      checkUserReview();
      checkUserPurchase();
    }
  }, [productId, user]);

  const fetchReviews = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles:user_id(full_name)
      `)
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setReviews(data as any);
    }
    setIsLoading(false);
  };

  const checkUserReview = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('id')
      .eq('product_id', productId)
      .eq('user_id', user!.id)
      .single();

    setUserHasReviewed(!!data);
  };

  const checkUserPurchase = async () => {
    const { data } = await supabase
      .from('order_items')
      .select('id, orders!inner(user_id, status)')
      .eq('product_id', productId)
      .eq('orders.user_id', user!.id)
      .eq('orders.status', 'delivered')
      .limit(1);

    setUserHasPurchased(!!data && data.length > 0);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast({
        type: 'error',
        message: 'Please login to submit a review',
      });
      return;
    }

    if (reviewForm.comment.trim().length < 10) {
      showToast({
        type: 'error',
        message: 'Review too short',
        description: 'Please write at least 10 characters.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('reviews').insert([
        {
          user_id: user.id,
          product_id: productId,
          rating: reviewForm.rating,
          title: reviewForm.title.trim() || null,
          comment: reviewForm.comment.trim(),
          verified_purchase: userHasPurchased,
          status: 'pending',
        },
      ]);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Review submitted',
        description: 'Your review is pending approval and will be published soon.',
      });

      setShowReviewForm(false);
      setReviewForm({ rating: 5, title: '', comment: '' });
      setUserHasReviewed(true);
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to submit review',
        description: (error as Error).message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    if (!user) {
      showToast({
        type: 'error',
        message: 'Please login to mark reviews as helpful',
      });
      return;
    }

    // Note: In production, track which reviews each user has marked as helpful
    const review = reviews.find((r) => r.id === reviewId);
    if (review) {
      const { error } = await supabase
        .from('reviews')
        .update({ helpful_count: review.helpful_count + 1 })
        .eq('id', reviewId);

      if (!error) {
        fetchReviews();
      }
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((r) => r.rating === rating).length,
    percentage:
      reviews.length > 0
        ? (reviews.filter((r) => r.rating === rating).length / reviews.length) * 100
        : 0,
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" label="Loading reviews..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Rating Summary */}
      <Card padding="lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Average Rating */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
              <div className="text-5xl font-bold text-charcoal">
                {averageRating.toFixed(1)}
              </div>
              <div>
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.round(averageRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600">{reviews.length} reviews</p>
              </div>
            </div>
            {user && !userHasReviewed && (
              <Button
                variant="primary"
                onClick={() => setShowReviewForm(true)}
                disabled={showReviewForm}
              >
                Write a Review
              </Button>
            )}
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {ratingDistribution.map(({ rating, count, percentage }) => (
              <div key={rating} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Review Form */}
      {showReviewForm && (
        <Card padding="lg">
          <h3 className="text-xl font-semibold text-charcoal mb-6">Write Your Review</h3>
          <form onSubmit={handleSubmitReview} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating })}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        rating <= reviewForm.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300 hover:text-yellow-400'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-600">
                  {reviewForm.rating} star{reviewForm.rating !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Title (Optional)
              </label>
              <input
                type="text"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                placeholder="Summarize your experience"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                maxLength={100}
              />
            </div>

            {/* Comment */}
            <Textarea
              label="Your Review *"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              rows={5}
              placeholder="Share your experience with this product..."
              required
              helperText={`${reviewForm.comment.length} characters (minimum 10)`}
            />

            {userHasPurchased && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Badge variant="success">Verified Purchase</Badge>
                <span>You purchased this product</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => {
                  setShowReviewForm(false);
                  setReviewForm({ rating: 5, title: '', comment: '' });
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Submit Review
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-charcoal">Customer Reviews</h3>
        {reviews.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-12 text-gray-500">
              <p className="mb-2">No reviews yet</p>
              <p className="text-sm">Be the first to review this product!</p>
            </div>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} padding="lg">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-charcoal">
                      {review.profiles.full_name}
                    </span>
                    {review.verified_purchase && (
                      <Badge variant="success" size="sm">
                        Verified Purchase
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                </div>
              </div>
              {review.title && (
                <h4 className="font-semibold text-charcoal mb-2">{review.title}</h4>
              )}
              <p className="text-gray-700 mb-4">{review.comment}</p>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <button
                  onClick={() => handleHelpful(review.id)}
                  className="flex items-center gap-1 hover:text-brand-blue transition-colors"
                  disabled={!user}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Helpful ({review.helpful_count})</span>
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
