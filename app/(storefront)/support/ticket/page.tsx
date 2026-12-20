'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Send } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';

function SupportTicketContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createClient();

  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    priority: 'medium',
    description: '',
    order_number: searchParams.get('order') || '',
    contact_name: profile?.full_name || '',
    contact_email: profile?.email || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData((prev) => ({
        ...prev,
        contact_name: profile.full_name || '',
        contact_email: profile.email || '',
      }));
    }
  }, [profile]);

  const categories = [
    { value: 'order_issue', label: 'Order Issue' },
    { value: 'product_question', label: 'Product Question' },
    { value: 'technical_support', label: 'Technical Support' },
    { value: 'payment_issue', label: 'Payment Issue' },
    { value: 'shipping_delivery', label: 'Shipping & Delivery' },
    { value: 'return_refund', label: 'Return & Refund' },
    { value: 'warranty', label: 'Warranty' },
    { value: 'other', label: 'Other' },
  ];

  const priorities = [
    { value: 'low', label: 'Low - General inquiry' },
    { value: 'medium', label: 'Medium - Need assistance' },
    { value: 'high', label: 'High - Urgent issue' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.subject.trim()) {
      showToast({
        type: 'error',
        message: 'Subject is required',
      });
      return;
    }

    if (!formData.category) {
      showToast({
        type: 'error',
        message: 'Please select a category',
      });
      return;
    }

    if (formData.description.trim().length < 20) {
      showToast({
        type: 'error',
        message: 'Description too short',
        description: 'Please provide more details (minimum 20 characters).',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert([
          {
            user_id: user?.id || null,
            subject: formData.subject.trim(),
            category: formData.category,
            priority: formData.priority,
            description: formData.description.trim(),
            order_number: formData.order_number.trim() || null,
            contact_name: formData.contact_name.trim(),
            contact_email: formData.contact_email.trim(),
            status: 'open',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Ticket submitted successfully',
        description: 'Our support team will respond to you within 24 hours.',
      });

      router.push(`/support/ticket/${data.ticket_number}`);
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to submit ticket',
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
          href="/support"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Support
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            Submit Support Ticket
          </h1>
          <p className="text-gray-600">
            Fill out the form below and our support team will get back to you within 24 hours.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contact Information */}
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-4">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Your Name"
                  value={formData.contact_name}
                  onChange={(e) =>
                    setFormData({ ...formData, contact_name: e.target.value })
                  }
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) =>
                    setFormData({ ...formData, contact_email: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Ticket Details */}
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-4">Ticket Details</h2>
              <div className="space-y-4">
                <Input
                  label="Subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Brief description of your issue"
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">Priority *</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      {priorities.map((priority) => (
                        <option key={priority.value} value={priority.value}>
                          {priority.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Input
                  label="Order Number (Optional)"
                  value={formData.order_number}
                  onChange={(e) =>
                    setFormData({ ...formData, order_number: e.target.value })
                  }
                  placeholder="e.g., ORD-20240101-ABCD"
                  helperText="If your ticket is related to an order, provide the order number"
                />

                <Textarea
                  label="Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={8}
                  required
                  placeholder="Please provide as much detail as possible about your issue or question..."
                  helperText={`${formData.description.length} characters (minimum 20)`}
                />
              </div>
            </div>

            {/* Important Information */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-charcoal mb-2">What happens next?</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• You will receive a ticket number via email</li>
                <li>• Our support team will review your ticket within 24 hours</li>
                <li>• We will respond to you via email with updates</li>
                <li>• You can track your ticket status using the ticket number</li>
              </ul>
            </div>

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
                <Send className="w-5 h-5 mr-2" />
                Submit Ticket
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function SupportTicketPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    }>
      <SupportTicketContent />
    </Suspense>
  );
}
