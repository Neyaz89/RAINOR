'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { cancellationRequestSchema } from '@/lib/validations';
import type { CancellationRequestInput } from '@/types';

interface CancellationFormProps {
  orderId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CANCELLATION_REASONS = [
  'Changed my mind',
  'Found a better price elsewhere',
  'Ordered by mistake',
  'No longer need the product',
  'Delivery time too long',
  'Other',
];

export default function CancellationForm({
  orderId,
  onSuccess,
  onCancel,
}: CancellationFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CancellationRequestInput>({
    order_id: orderId,
    reason: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate
      const validation = cancellationRequestSchema.safeParse(formData);
      if (!validation.success) {
        setError(validation.error.errors[0].message);
        setLoading(false);
        return;
      }

      // Submit
      const response = await fetch('/api/after-sales/requests/cancellation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Failed to submit cancellation request');
        setLoading(false);
        return;
      }

      // Success
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/account/requests/${result.data.id}`);
      }
    } catch (err) {
      console.error('Error submitting cancellation:', err);
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Cancel Order
        </h3>
        <p className="text-sm text-gray-600">
          Please provide a reason for cancellation. This helps us improve our service.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Reason */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Reason for Cancellation <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
          required
        >
          <option value="">Select a reason</option>
          {CANCELLATION_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Additional Details (Optional)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
          placeholder="Please provide any additional information..."
          maxLength={1000}
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.description?.length || 0}/1000 characters
        </p>
      </div>

      {/* Important Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-sm text-blue-900 mb-1">
          Important Information
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Orders can only be cancelled before shipment</li>
          <li>Refunds will be processed to your original payment method</li>
          <li>Refund processing may take 5-7 business days</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={loading || !formData.reason}
          className="flex-1"
        >
          {loading ? 'Submitting...' : 'Submit Cancellation Request'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
