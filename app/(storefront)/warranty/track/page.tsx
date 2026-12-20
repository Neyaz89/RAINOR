'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { useAuth } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/client';
import { formatDateTime } from '@/lib/utils';
import { ArrowLeft, Search, Package, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface WarrantyClaim {
  id: string;
  claim_number: string;
  order_number: string;
  product_name: string;
  issue_type: string;
  issue_description: string;
  status: string;
  resolution_notes: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  created_at: string;
  updated_at: string;
}

function WarrantyTrackContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [claimNumber, setClaimNumber] = useState(searchParams.get('claim') || '');
  const [claim, setClaim] = useState<WarrantyClaim | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  useEffect(() => {
    if (searchParams.get('claim')) {
      handleSearch();
    }
  }, []);

  const handleSearch = async () => {
    if (!claimNumber.trim()) {
      setError('Please enter a claim number');
      return;
    }

    setIsLoading(true);
    setError('');
    setClaim(null);

    try {
      const { data, error: queryError } = await supabase
        .from('warranty_claims')
        .select('*')
        .eq('claim_number', claimNumber.trim())
        .single();

      if (queryError || !data) {
        setError('Claim not found. Please check the claim number and try again.');
        setIsLoading(false);
        return;
      }

      // If user is logged in, verify ownership
      if (user && data.user_id && data.user_id !== user.id) {
        setError('This claim does not belong to your account.');
        setIsLoading(false);
        return;
      }

      setClaim(data);
    } catch (err) {
      setError('An error occurred while searching for the claim.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return { variant: 'warning' as const, label: 'Pending Review', icon: Clock };
      case 'approved':
        return { variant: 'info' as const, label: 'Approved', icon: CheckCircle };
      case 'in_progress':
        return { variant: 'info' as const, label: 'In Progress', icon: Package };
      case 'completed':
        return { variant: 'success' as const, label: 'Completed', icon: CheckCircle };
      case 'rejected':
        return { variant: 'error' as const, label: 'Rejected', icon: XCircle };
      default:
        return { variant: 'default' as const, label: status, icon: AlertCircle };
    }
  };

  const getIssueTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      not_working: 'Product Not Working',
      intermittent: 'Intermittent Issues',
      defective: 'Manufacturing Defect',
      overheating: 'Overheating',
      physical_damage: 'Physical Damage',
      other: 'Other Issue',
    };
    return types[type] || type;
  };

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/warranty"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Warranty Centre
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            Track Warranty Claim
          </h1>
          <p className="text-gray-600">
            Enter your claim number to check the status of your warranty claim.
          </p>
        </div>

        {/* Search Form */}
        <Card padding="lg" className="mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex gap-4"
          >
            <div className="flex-1">
              <Input
                label="Claim Number"
                value={claimNumber}
                onChange={(e) => setClaimNumber(e.target.value)}
                placeholder="e.g., WC-20240101-ABCD"
                error={error}
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                disabled={isLoading}
              >
                <Search className="w-5 h-5 mr-2" />
                Search
              </Button>
            </div>
          </form>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Spinner size="lg" label="Searching for claim..." />
          </div>
        )}

        {/* Claim Details */}
        {claim && !isLoading && (
          <div className="space-y-6">
            {/* Status Card */}
            <Card padding="lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-charcoal mb-1">
                    Claim #{claim.claim_number}
                  </h2>
                  <p className="text-gray-600">
                    Submitted on {formatDateTime(claim.created_at)}
                  </p>
                </div>
                <Badge variant={getStatusBadge(claim.status).variant} size="lg">
                  {getStatusBadge(claim.status).label}
                </Badge>
              </div>

              {/* Status Timeline */}
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                <div className="space-y-6">
                  <div className="relative flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center z-10">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-charcoal">Claim Submitted</p>
                      <p className="text-sm text-gray-600">{formatDateTime(claim.created_at)}</p>
                    </div>
                  </div>

                  {(claim.status === 'approved' ||
                    claim.status === 'in_progress' ||
                    claim.status === 'completed') && (
                    <div className="relative flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center z-10">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-charcoal">Claim Approved</p>
                        <p className="text-sm text-gray-600">Under review</p>
                      </div>
                    </div>
                  )}

                  {(claim.status === 'in_progress' || claim.status === 'completed') && (
                    <div className="relative flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center z-10">
                        <Package className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-charcoal">In Progress</p>
                        <p className="text-sm text-gray-600">Processing your claim</p>
                      </div>
                    </div>
                  )}

                  {claim.status === 'completed' && (
                    <div className="relative flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center z-10">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-charcoal">Completed</p>
                        <p className="text-sm text-gray-600">Claim resolved</p>
                      </div>
                    </div>
                  )}

                  {claim.status === 'rejected' && (
                    <div className="relative flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center z-10">
                        <XCircle className="w-4 h-4 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-charcoal">Claim Rejected</p>
                        <p className="text-sm text-gray-600">See resolution notes below</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Claim Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card padding="lg">
                <h3 className="text-lg font-semibold text-charcoal mb-4">Claim Details</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-600">Order Number:</span>
                    <p className="font-medium text-charcoal">{claim.order_number}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Product:</span>
                    <p className="font-medium text-charcoal">{claim.product_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Issue Type:</span>
                    <p className="font-medium text-charcoal">
                      {getIssueTypeLabel(claim.issue_type)}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">Issue Description:</span>
                    <p className="font-medium text-charcoal mt-1">{claim.issue_description}</p>
                  </div>
                </div>
              </Card>

              <Card padding="lg">
                <h3 className="text-lg font-semibold text-charcoal mb-4">Contact Information</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <p className="font-medium text-charcoal">{claim.contact_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium text-charcoal">{claim.contact_email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <p className="font-medium text-charcoal">{claim.contact_phone}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Resolution Notes */}
            {claim.resolution_notes && (
              <Card padding="lg">
                <h3 className="text-lg font-semibold text-charcoal mb-4">Resolution Notes</h3>
                <p className="text-gray-700">{claim.resolution_notes}</p>
              </Card>
            )}

            {/* Status-specific Messages */}
            {claim.status === 'pending' && (
              <Alert type="info">
                Your claim is being reviewed by our team. We will contact you within 24-48
                hours with an update.
              </Alert>
            )}

            {claim.status === 'approved' && (
              <Alert type="success">
                Your claim has been approved! We will send you instructions for the next steps
                via email shortly.
              </Alert>
            )}

            {claim.status === 'rejected' && (
              <Alert type="error">
                Unfortunately, your claim has been rejected. Please review the resolution notes
                above for more information. If you have questions, please contact our support
                team.
              </Alert>
            )}
          </div>
        )}

        {/* Help Text */}
        {!claim && !isLoading && (
          <Card padding="lg">
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-charcoal mb-2">
                Enter Your Claim Number
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                You should have received your claim number via email after submitting your
                warranty claim. Use it to track the status above.
              </p>
              <Link href="/warranty/claim">
                <Button variant="outline">Submit New Claim</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function WarrantyTrackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    }>
      <WarrantyTrackContent />
    </Suspense>
  );
}
