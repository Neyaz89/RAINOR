'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { Address } from '@/types';
import { Plus, Edit, Trash2, MapPin, Phone } from 'lucide-react';

function AddressesPageContent() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const supabase = createClient();

  const [formData, setFormData] = useState({
    label: '',
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    is_default: false,
  });

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const fetchAddresses = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAddresses(data as any);
    }
    setIsLoading(false);
  };

  const resetForm = () => {
    setFormData({
      label: '',
      full_name: '',
      phone: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'India',
      is_default: false,
    });
    setEditingAddress(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      label: address.label,
      full_name: address.full_name,
      phone: address.phone,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || '',
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      country: address.country,
      is_default: address.is_default,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // If setting as default, unset other defaults first
      if (formData.is_default) {
        await supabase
          .from('addresses')
          .update({ is_default: false } as any)
          .eq('user_id', user!.id);
      }

      if (editingAddress) {
        // Update existing address
        const { error } = await supabase
          .from('addresses')
          .update(formData as any)
          .eq('id', editingAddress.id);

        if (error) throw error;

        showToast({
          type: 'success',
          message: 'Address updated successfully',
        });
      } else {
        // Create new address
        const { error } = await supabase
          .from('addresses')
          .insert([{ ...formData, user_id: user!.id } as any]);

        if (error) throw error;

        showToast({
          type: 'success',
          message: 'Address added successfully',
        });
      }

      setIsModalOpen(false);
      resetForm();
      fetchAddresses();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to save address',
        description: (error as Error).message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (addressId: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;

    try {
      const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', addressId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Address deleted successfully',
      });
      fetchAddresses();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to delete address',
        description: (error as Error).message,
      });
    }
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      // Unset all defaults
      await supabase
        .from('addresses')
        .update({ is_default: false } as any)
        .eq('user_id', user!.id);

      // Set new default
      const { error } = await supabase
        .from('addresses')
        .update({ is_default: true } as any)
        .eq('id', addressId);

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Default address updated',
      });
      fetchAddresses();
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to update default address',
        description: (error as Error).message,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading addresses..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
              My Addresses
            </h1>
            <p className="text-gray-600">
              Manage your shipping and billing addresses
            </p>
          </div>
          <Button variant="primary" onClick={openAddModal}>
            <Plus className="w-5 h-5 mr-2" />
            Add Address
          </Button>
        </div>

        {addresses.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-charcoal mb-3">
                No addresses saved
              </h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Add your shipping address to make checkout faster and easier.
              </p>
              <Button variant="primary" size="lg" onClick={openAddModal}>
                <Plus className="w-5 h-5 mr-2" />
                Add Your First Address
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((address) => (
              <Card key={address.id} padding="lg" className="relative">
                {address.is_default && (
                  <div className="absolute top-4 right-4">
                    <Badge variant="success">Default</Badge>
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="font-semibold text-charcoal text-lg mb-1">
                    {address.label}
                  </h3>
                  <div className="text-gray-700 text-sm space-y-1">
                    <p className="font-medium">{address.full_name}</p>
                    <p>{address.address_line1}</p>
                    {address.address_line2 && <p>{address.address_line2}</p>}
                    <p>
                      {address.city}, {address.state} {address.postal_code}
                    </p>
                    <p>{address.country}</p>
                    <p className="flex items-center gap-2 mt-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      {address.phone}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pt-4 border-t border-gray-200">
                  {!address.is_default && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(address.id)}
                      className="flex-1"
                    >
                      Set as Default
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(address)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(address.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Add/Edit Address Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            resetForm();
          }}
          title={editingAddress ? 'Edit Address' : 'Add New Address'}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Address Label"
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="e.g., Home, Office, etc."
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>
            <Input
              label="Address Line 1"
              value={formData.address_line1}
              onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
              placeholder="House number, street name"
              required
            />
            <Input
              label="Address Line 2 (Optional)"
              value={formData.address_line2}
              onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
              placeholder="Apartment, suite, unit, etc."
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
              />
              <Input
                label="State"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                required
              />
              <Input
                label="PIN Code"
                value={formData.postal_code}
                onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                required
                placeholder="6-digit PIN"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_default}
                onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                className="w-4 h-4 text-brand-blue rounded focus:ring-brand-blue"
              />
              <span className="text-sm text-gray-700">Set as default address</span>
            </label>
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSaving}
                disabled={isSaving}
              >
                {editingAddress ? 'Update Address' : 'Add Address'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}

export default function AddressesPage() {
  return (
    <ProtectedRoute>
      <AddressesPageContent />
    </ProtectedRoute>
  );
}
