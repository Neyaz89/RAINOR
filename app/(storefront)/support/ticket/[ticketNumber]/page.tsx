'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { createClient } from '@/lib/supabase/client';
import { formatDateTime } from '@/lib/utils';
import { ArrowLeft, MessageCircle } from 'lucide-react';

interface SupportTicket {
  id: string;
  ticket_number: string;
  subject: string;
  category: string;
  priority: string;
  description: string;
  status: string;
  order_number: string | null;
  contact_name: string;
  contact_email: string;
  created_at: string;
  updated_at: string;
}

export default function TicketDetailPage() {
  const params = useParams();
  const ticketNumber = params.ticketNumber as string;
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchTicket();
  }, [ticketNumber]);

  const fetchTicket = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('ticket_number', ticketNumber)
      .single();

    if (!error && data) {
      setTicket(data);
    }
    setIsLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return { variant: 'info' as const, label: 'Open' };
      case 'in_progress':
        return { variant: 'warning' as const, label: 'In Progress' };
      case 'resolved':
        return { variant: 'success' as const, label: 'Resolved' };
      case 'closed':
        return { variant: 'default' as const, label: 'Closed' };
      default:
        return { variant: 'default' as const, label: status };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return { variant: 'error' as const, label: 'High Priority' };
      case 'medium':
        return { variant: 'warning' as const, label: 'Medium Priority' };
      case 'low':
        return { variant: 'default' as const, label: 'Low Priority' };
      default:
        return { variant: 'default' as const, label: priority };
    }
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      order_issue: 'Order Issue',
      product_question: 'Product Question',
      technical_support: 'Technical Support',
      payment_issue: 'Payment Issue',
      shipping_delivery: 'Shipping & Delivery',
      return_refund: 'Return & Refund',
      warranty: 'Warranty',
      other: 'Other',
    };
    return categories[category] || category;
  };

  if (isLoading) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading ticket..." />
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="container-custom section">
        <Card padding="lg">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-charcoal mb-2">Ticket Not Found</h2>
            <p className="text-gray-600 mb-6">
              We couldn't find this support ticket.
            </p>
            <Link href="/support">
              <Button variant="primary">Back to Support</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/support"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Support
        </Link>

        {/* Ticket Header */}
        <Card padding="lg" className="mb-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-charcoal mb-2">
                {ticket.subject}
              </h1>
              <p className="text-gray-600">Ticket #{ticket.ticket_number}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getStatusBadge(ticket.status).variant} size="lg">
                {getStatusBadge(ticket.status).label}
              </Badge>
              <Badge variant={getPriorityBadge(ticket.priority).variant}>
                {getPriorityBadge(ticket.priority).label}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <span className="text-sm text-gray-600">Category</span>
              <p className="font-medium text-charcoal">{getCategoryLabel(ticket.category)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Created</span>
              <p className="font-medium text-charcoal">
                {formatDateTime(ticket.created_at).split(',')[0]}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Last Updated</span>
              <p className="font-medium text-charcoal">
                {formatDateTime(ticket.updated_at).split(',')[0]}
              </p>
            </div>
            {ticket.order_number && (
              <div>
                <span className="text-sm text-gray-600">Order Number</span>
                <p className="font-medium text-charcoal">{ticket.order_number}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Ticket Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div className="md:col-span-2">
            <Card padding="lg">
              <h2 className="text-xl font-semibold text-charcoal mb-4">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
            </Card>
          </div>

          <div>
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-charcoal mb-4">Contact Information</h2>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-600">Name:</span>
                  <p className="font-medium text-charcoal">{ticket.contact_name}</p>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <p className="font-medium text-charcoal">{ticket.contact_email}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Status Message */}
        {ticket.status === 'open' && (
          <Card padding="lg" className="bg-blue-50 border-blue-200">
            <div className="flex items-start gap-4">
              <MessageCircle className="w-6 h-6 text-brand-blue flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-charcoal mb-1">Ticket Received</h3>
                <p className="text-gray-700">
                  Thank you for contacting us. Our support team has received your ticket and will
                  respond to you within 24 hours via email.
                </p>
              </div>
            </div>
          </Card>
        )}

        {ticket.status === 'in_progress' && (
          <Card padding="lg" className="bg-yellow-50 border-yellow-200">
            <div className="flex items-start gap-4">
              <MessageCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-charcoal mb-1">In Progress</h3>
                <p className="text-gray-700">
                  Our support team is working on your ticket. You will receive an update via email
                  shortly.
                </p>
              </div>
            </div>
          </Card>
        )}

        {ticket.status === 'resolved' && (
          <Card padding="lg" className="bg-green-50 border-green-200">
            <div className="flex items-start gap-4">
              <MessageCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-charcoal mb-1">Ticket Resolved</h3>
                <p className="text-gray-700 mb-4">
                  This ticket has been marked as resolved. If you need further assistance, please
                  submit a new ticket.
                </p>
                <Link href="/support/ticket">
                  <Button variant="outline" size="sm">
                    Submit New Ticket
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
