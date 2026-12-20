'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { replacementRequestSchema } from '@/lib/validations';
import type { ReplacementRequestInput, OrderItem } from '@/types';

interface ReplacementFormProps {
  orderId: string;
  orderItems: OrderItem[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

const REPLACEMENT_REASONS = [
  'Product defective or damaged',
  'Wrong item received',
  'Item not as described',
  'Quality not as expected',
  'Missing parts or accessories',
  'Other',
];

export default function ReplacementForm({
  orderId,
  orderItems,
  onSuccess,
  onCancel,
}: ReplacementFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [formData, setFormData] = useState<ReplacementRequestInput>({
    order_id: orderId,
    order_item_id: '',
    reason: '',
    description: '',
    evidence_urls: [],
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (files.length + (formData.evidence_urls?.length || 0) > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    setUploadingImages(true);
    setError(null);

    try {
      // TODO: Implement actual image upload to Supabase Storage
      // For now, using placeholder URLs
      const urls: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        // This is a placeholder - implement actual upload
        const url = URL.createObjectURL(files[i]);
        urls.push(url);
      }

      setFormData({
        ...formData,
        evidence_urls: [...(formData.evidence_urls || []), ...urls],
      });
    } catch (err) {
      console.error('Error uploading images:', err);
      setError('Failed to upload images. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (index: number) => {
    const newUrls = [...(formData.evidence_urls || [])];
    newUrls.splice(index, 1);
    setFormData({ ...formData, evidence_urls: newUrls });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate
      const validation = replacementRequestSchema.safeParse(formData);
      if (!validation.success) {
        setError(validation.error.errors[0].message);
        setLoading(false);
        return;
      }

      // Submit
      const response = await fetch('/api/after-sales/requests/replacement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Failed to submit replacement request');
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
      console.error('Error submitting replacement:', err);
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Request Replacement
        </h3>
        <p className="text-sm text-gray-600">
          We'll replace your product with a new one after verification.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Item Selection */}
      {orderItems.length > 1 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Item to Replace (Optional - leave empty for full order)
          </label>
          <select
            value={formData.order_item_id || ''}
            onChange={(e) =>
              setFormData({ ...formData, order_item_id: e.target.value || '' })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
          >
            <option value="">Full Order Replacement</option>
            {orderItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.product_name} {item.variant_name ? `- ${item.variant_name}` : ''} (Qty: {item.quantity})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Reason */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Reason for Replacement <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
          required
        >
          <option value="">Select a reason</option>
          {REPLACEMENT_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Detailed Description <span className="text-red-500">*</span>
        </label>
        <textarea
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-royal-blue focus:border-transparent"
          placeholder="Please describe the issue in detail (minimum 10 characters)..."
          required
          minLength={10}
          maxLength={1000}
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.description?.length || 0}/1000 characters (minimum 10)
        </p>
      </div>

      {/* Evidence Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Photos (Recommended)
        </label>
        <div className="space-y-3">
          {/* Upload Button */}
          {(!formData.evidence_urls || formData.evidence_urls.length < 5) && (
            <div>
              <input
                type="file"
                id="evidence-upload-replacement"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploadingImages}
              />
              <label
                htmlFor="evidence-upload-replacement"
                className="inline-flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-royal-blue transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm text-gray-600">
                  {uploadingImages ? 'Uploading...' : 'Upload Photos'}
                </span>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Maximum 5 images. Supports JPG, PNG (max 5MB each)
              </p>
            </div>
          )}

          {/* Image Previews */}
          {formData.evidence_urls && formData.evidence_urls.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {formData.evidence_urls.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url}
                    alt={`Evidence ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Important Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">
          Replacement Policy
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Replacements accepted within 7 days of delivery</li>
          <li>Product must be in original condition</li>
          <li>Pickup will be scheduled after approval</li>
          <li>New product will be shipped after quality inspection</li>
          <li>No additional charges for replacement</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={loading || !formData.reason || !formData.description}
          className="flex-1"
        >
          {loading ? 'Submitting...' : 'Submit Replacement Request'}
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
