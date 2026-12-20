'use client';

import React from 'react';
import { Check, Clock, X, Package, FileCheck, Truck, RefreshCw, DollarSign } from 'lucide-react';
import type { RequestStatusHistory, RequestStatus } from '@/types';

interface StatusTimelineProps {
  statusHistory: RequestStatusHistory[];
  currentStatus: RequestStatus;
}

const STATUS_CONFIG: Record<RequestStatus, { icon: any; label: string; color: string }> = {
  submitted: { icon: Clock, label: 'Submitted', color: 'blue' },
  under_review: { icon: FileCheck, label: 'Under Review', color: 'yellow' },
  approved: { icon: Check, label: 'Approved', color: 'green' },
  rejected: { icon: X, label: 'Rejected', color: 'red' },
  pickup_arranged: { icon: Truck, label: 'Pickup Arranged', color: 'blue' },
  product_received: { icon: Package, label: 'Product Received', color: 'blue' },
  inspection_in_progress: { icon: FileCheck, label: 'Inspection In Progress', color: 'yellow' },
  inspection_completed: { icon: Check, label: 'Inspection Completed', color: 'green' },
  replacement_processing: { icon: RefreshCw, label: 'Replacement Processing', color: 'blue' },
  replacement_shipped: { icon: Truck, label: 'Replacement Shipped', color: 'green' },
  refund_initiated: { icon: DollarSign, label: 'Refund Initiated', color: 'blue' },
  refund_processing: { icon: DollarSign, label: 'Refund Processing', color: 'yellow' },
  refund_completed: { icon: Check, label: 'Refund Completed', color: 'green' },
  refund_failed: { icon: X, label: 'Refund Failed', color: 'red' },
  completed: { icon: Check, label: 'Completed', color: 'green' },
  cancelled: { icon: X, label: 'Cancelled', color: 'gray' },
};

export default function StatusTimeline({ statusHistory, currentStatus }: StatusTimelineProps) {
  const sortedHistory = [...statusHistory].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const getStatusColor = (status: RequestStatus) => {
    const config = STATUS_CONFIG[status];
    switch (config.color) {
      case 'green':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'blue':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'yellow':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'red':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIconColor = (status: RequestStatus) => {
    const config = STATUS_CONFIG[status];
    switch (config.color) {
      case 'green':
        return 'text-green-600';
      case 'blue':
        return 'text-blue-600';
      case 'yellow':
        return 'text-yellow-600';
      case 'red':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-6">Status Timeline</h3>

      <div className="space-y-6">
        {sortedHistory.map((history, index) => {
          const config = STATUS_CONFIG[history.to_status];
          const Icon = config.icon;
          const isLast = index === sortedHistory.length - 1;

          return (
            <div key={history.id} className="relative">
              {/* Timeline Line */}
              {!isLast && (
                <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gray-200" />
              )}

              <div className="flex gap-4">
                {/* Icon */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center ${getStatusColor(
                    history.to_status
                  )}`}
                >
                  <Icon className={`w-5 h-5 ${getStatusIconColor(history.to_status)}`} />
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="font-semibold text-gray-900">{config.label}</h4>
                    <span className="text-sm text-gray-500">{formatDate(history.created_at)}</span>
                  </div>

                  {history.customer_visible_message && (
                    <p className="text-sm text-gray-600 mt-1">{history.customer_visible_message}</p>
                  )}

                  {history.change_reason && (
                    <p className="text-xs text-gray-500 mt-1 italic">{history.change_reason}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current Status Badge */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Current Status:</span>
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
              currentStatus
            )}`}
          >
            {React.createElement(STATUS_CONFIG[currentStatus].icon, {
              className: `w-4 h-4 ${getStatusIconColor(currentStatus)}`,
            })}
            {STATUS_CONFIG[currentStatus].label}
          </span>
        </div>
      </div>
    </div>
  );
}
