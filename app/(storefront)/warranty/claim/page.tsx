'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, FileText } from 'lucide-react';

function WarrantyClaimContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const supabase = createClient();

  const [formData, setFormData] = useState({
    order_number: searchParams.get('order') || '',
    product_name: '',
    issue_description: '',
    issue_type: '',
    contact_name: profile?.full_name || '',
    contact_email: profile?.email || '',
    contact_phone: profile?.phone || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData((prev) => ({
        ...prev,
        contact_name: profile.full_name || '',
        contact_email: profile.email || '',
        contact_phone: profile.phone || '',
      }));
    }
  }, [profile]);

  const issueTypes = [
    { value: 'not_working', label: 'Product Not Working' },
    { value: 'intermittent', label: 'Intermittent Issues' },
    { value: 'defective', label: 'Manufacturing Defect' },
    { value: 'overheating', label: 'Overheating' },
    { value: 'physical_damage', label: 'Physical Damage (May not be covered)' },
    { value: 'other', label: 'Other Issue' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.order_number.trim()) {
      newErrors.order_number = 'Order number is required';
    }
    if (!formData.product_name.trim()) {
      newErrors.product_name = 'Product name is required';
    }
    if (!formData.issue_type) {
      newErrors.issue_type = 'Please select an issue type';
    }
    if (!formData.issue_description.trim()) {
      newErrors.issue_description = 'Please describe the issue';
    } else if (formData.issue_description.trim().length < 20) {
      newErrors.issue_description = 'Please provide more details (minimum 20 characters)';
    }
    if (!formData.contact_name.trim()) {
      newErrors.contact_name = 'Name is required';
    }
    if (!formData.contact_email.trim()) {
      newErrors.contact_email = 'Email is required';
    }
    if (!formData.contact_phone.trim()) {
      newErrors.contact_phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast({
        type: 'error',
        message: 'Validation failed',
        description: 'Please check the form for errors.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Verify order exists
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('id, created_at, items:order_items(product_name)')
        .eq('order_number', formData.order_number)
        .single();

      if (orderError || !orderData) {
        setErrors({ order_number: 'Order not found. Please check the order number.' });
        throw new Error('Order not found');
      }

      // Check if order is recent enough for warranty
      const orderDate = new Date(orderData.created_at);
      const daysSinceOrder = Math.floor(
        (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Check if product is a cable or adapter
      const isCable = formData.product_name.toLowerCase().includes('cable');
      const maxWarrantyDays = isCable ? 90 : 180; // 3 months for cables, 6 months for adapters

      if (daysSinceOrder > maxWarrantyDays) {
        showToast({
          type: 'error',
          message: 'Warranty expired',
          description: `This order is outside the warranty period (${
            isCable ? '3 months' : '6 months'
          }).`,
        });
        setIsSubmitting(false);
        return;
      }

      // Create warranty claim
      const { data: claimData, error: claimError } = await supabase
        .from('warranty_claims')
        .insert([
          {
            user_id: user?.id || null,
            order_id: orderData.id,
            order_number: formData.order_number,
            product_name: formData.product_name,
            issue_type: formData.issue_type,
            issue_description: formData.issue_description,
            contact_name: formData.contact_name,
            contact_email: formData.contact_email,
            contact_phone: formData.contact_phone,
            status: 'pending',
          },
        ])
        .select()
        .single();

      if (claimError) throw claimError;

      showToast({
        type: 'success',
        message: 'Claim submitted successfully',
        description: 'We will review your claim and contact you within 24-48 hours.',
      });

      router.push(`/warranty/track?claim=${claimData.claim_number}`);
    } catch (error) {
      console.error('Claim submission error:', error);
      showToast({
        type: 'error',
        message: 'Failed to submit claim',
        description: (error as Error).message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-custom section">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/warranty"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Warranty Centre
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            Submit Warranty Claim
          </h1>
          <p className="text-gray-600">
            Fill out the form below to submit a warranty claim for your RAINOR product.
          </p>
        </div>

        <Alert type="info" className="mb-8">
          <strong>Before submitting:</strong> Make sure you have your order number ready. You can
          find it in your order confirmation email or{' '}
          {user ? (
            <Link href="/account/orders" className="underline">
              your orders page
            </Link>
          ) : (
            'your order confirmation email'
          )}
          .
        </Alert>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Order Information */}
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-4">Order Information</h2>
              <div className="space-y-4">
                <Input
                  label="Order Number"
                  value={formData.order_number}
                  onChange={(e) =>
                    setFormData({ ...formData, order_number: e.target.value.trim() })
                  }
                  error={errors.order_number}
                  placeholder="e.g., ORD-20240101-ABCD"
                  required
                />
                <Input
                  label="Product Name"
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  error={errors.product_name}
                  placeholder="e.g., 45W USB-C Fast Charger"
                  required
                  helperText="Enter the exact product name from your order"
                />
              </div>
            </div>

            {/* Issue Details */}
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-4">Issue Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="label">Issue Type *</label>
                  <select
                    value={formData.issue_type}
                    onChange={(e) => setFormData({ ...formData, issue_type: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.issue_type ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                  >
                    <option value="">Select an issue type</option>
                    {issueTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {errors.issue_type && (
                    <p className="mt-1 text-sm text-red-600">{errors.issue_type}</p>
                  )}
                </div>
                <Textarea
                  label="Issue Description"
                  value={formData.issue_description}
                  onChange={(e) =>
                    setFormData({ ...formData, issue_description: e.target.value })
                  }
                  error={errors.issue_description}
                  rows={6}
                  required
                  placeholder="Please describe the issue in detail. Include when it started, how often it occurs, and any steps you've taken to resolve it."
                  helperText={`${formData.issue_description.length} characters (minimum 20)`}
                />
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-4">Contact Information</h2>
              <div className="space-y-4">
                <Input
                  label="Full Name"
                  value={formData.contact_name}
                  onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                  error={errors.contact_name}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  error={errors.contact_email}
                  required
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  error={errors.contact_phone}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            {/* Important Note */}
            <Alert type="warning">
              <strong>Important:</strong> Physical damage, water damage, or misuse are not
              covered under warranty. Claims for such issues will be rejected. Warranty period: 6 months for adapters/chargers, 3 months for cables.
            </Alert>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => router.back()}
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
                <FileText className="w-5 h-5 mr-2" />
                Submit Claim
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function WarrantyClaimPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    }>
      <WarrantyClaimContent />
    </Suspense>
  );
}
