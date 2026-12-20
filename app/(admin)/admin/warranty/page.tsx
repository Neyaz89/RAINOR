'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { formatDateTime } from '@/lib/utils';
import { Search, Eye, XCircle } from 'lucide-react';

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

export default function AdminWarrantyPage() {
  const { showToast } = useToast();
  const [claims, setClaims] = useState<WarrantyClaim[]>([]);
  const [filteredClaims, setFilteredClaims] = useState<WarrantyClaim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState<WarrantyClaim | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const supabase = createClient();

  const [updateData, setUpdateData] = useState({
    status: '',
    resolution_notes: '',
  });

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    filterClaims();
  }, [claims, searchQuery, statusFilter]);

  const fetchClaims = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('warranty_claims')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setClaims(data);
    }
    setIsLoading(false);
  };

  const filterClaims = () => {
    let filtered = claims;

    if (statusFilter !== 'all') {
      filtered = filtered.filter((claim) => claim.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (claim) =>
          claim.claim_number.toLowerCase().includes(query) ||
          claim.order_number.toLowerCase().includes(query) ||
          claim.product_name.toLowerCase().includes(query) ||
          claim.contact_name.toLowerCase().includes(query) ||
          claim.contact_email.toLowerCase().includes(query)
      );
    }

    setFilteredClaims(filtered);
  };

  const openClaimModal = (claim: WarrantyClaim) => {
    setSelectedClaim(claim);
    setUpdateData({
      status: claim.status,
      resolution_notes: claim.resolution_notes || '',
    });
    setIsModalOpen(true);
  };

  const handleUpdateClaim = async () => {
    if (!selectedClaim) return;

    setIsUpdating(true);

    try {
      const { error } = await supabase
        .from('warranty_claims')
        .update({
          status: updateData.status,
          resolution_notes: updateData.resolution_notes || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedClaim.id);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Claim updated successfully',
      });

      setIsModalOpen(false);
      fetchClaims();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to update claim',
        description: (error as Error).message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const getIssueTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      not_working: 'Not Working',
      intermittent: 'Intermittent',
      defective: 'Defective',
      overheating: 'Overheating',
      physical_damage: 'Physical Damage',
      other: 'Other',
    };
    return types[type] || type;
  };

  const stats = {
    total: claims.length,
    pending: claims.filter((c) => c.status === 'pending').length,
    approved: claims.filter((c) => c.status === 'approved').length,
    in_progress: claims.filter((c) => c.status === 'in_progress').length,
    completed: claims.filter((c) => c.status === 'completed').length,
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
        <h1 className="text-2xl font-semibold text-gray-900">Warranty Claims</h1>
        <p className="text-sm text-gray-600 mt-1">Manage warranty claims and requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-600 mt-1">Total Claims</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-orange-600">{stats.pending}</div>
          <div className="text-sm text-gray-600 mt-1">Pending</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-blue-600">{stats.approved}</div>
          <div className="text-sm text-gray-600 mt-1">Approved</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-purple-600">{stats.in_progress}</div>
          <div className="text-sm text-gray-600 mt-1">In Progress</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-semibold text-green-600">{stats.completed}</div>
          <div className="text-sm text-gray-600 mt-1">Completed</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search claims..."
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
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Claims Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Claim #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredClaims.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-sm text-gray-500">
                  No warranty claims found
                </td>
              </tr>
            ) : (
              filteredClaims.map((claim) => (
                <tr key={claim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-blue-600">{claim.claim_number}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{claim.order_number}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{claim.product_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {getIssueTypeLabel(claim.issue_type)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{claim.contact_name}</div>
                    <div className="text-xs text-gray-500">{claim.contact_email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                        claim.status === 'pending'
                          ? 'bg-orange-100 text-orange-800'
                          : claim.status === 'approved'
                          ? 'bg-blue-100 text-blue-800'
                          : claim.status === 'in_progress'
                          ? 'bg-purple-100 text-purple-800'
                          : claim.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDateTime(claim.created_at).split(',')[0]}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openClaimModal(claim)}
                      className="p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && selectedClaim && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Warranty Claim Details</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Claim Info */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200">
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Claim Number</div>
                  <div className="text-sm font-medium text-blue-600">{selectedClaim.claim_number}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Order Number</div>
                  <div className="text-sm text-gray-900">{selectedClaim.order_number}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Product</div>
                  <div className="text-sm font-medium text-gray-900">{selectedClaim.product_name}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Issue Type</div>
                  <div className="text-sm text-gray-900">{getIssueTypeLabel(selectedClaim.issue_type)}</div>
                </div>
              </div>

              {/* Issue Description */}
              <div>
                <div className="text-xs text-gray-500 uppercase mb-2">Issue Description</div>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded border border-gray-200">
                  {selectedClaim.issue_description}
                </p>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-3 gap-4 pb-4 border-b border-gray-200">
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Name</div>
                  <div className="text-sm text-gray-900">{selectedClaim.contact_name}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Email</div>
                  <div className="text-sm text-gray-900">{selectedClaim.contact_email}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase mb-1">Phone</div>
                  <div className="text-sm text-gray-900">{selectedClaim.contact_phone}</div>
                </div>
              </div>

              {/* Update Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={updateData.status}
                    onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-400 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <Textarea
                  label="Resolution Notes"
                  value={updateData.resolution_notes}
                  onChange={(e) =>
                    setUpdateData({ ...updateData, resolution_notes: e.target.value })
                  }
                  rows={4}
                  placeholder="Add notes about the resolution..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isUpdating}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateClaim}
                  disabled={isUpdating}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isUpdating ? 'Updating...' : 'Update Claim'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
