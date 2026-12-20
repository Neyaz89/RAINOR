'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Spinner from '@/components/ui/Spinner';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

function EditProductContent() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [params.id]);

  const fetchProduct = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      showToast({
        type: 'error',
        message: 'Failed to load product',
        description: error.message,
      });
      return;
    }

    setProduct(data);
    setIsLoading(false);
  };

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('display_order');
    setCategories(data || []);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);

    const formData = new FormData(e.currentTarget);
    const updates = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: parseFloat(formData.get('price') as string),
      original_price: parseFloat(formData.get('original_price') as string) || null,
      stock: parseInt(formData.get('stock') as string),
      sku: formData.get('sku'),
      category_id: formData.get('category_id'),
      is_published: formData.get('is_published') === 'true',
    };

    const { error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', params.id);

    if (error) {
      showToast({
        type: 'error',
        message: 'Failed to update product',
        description: error.message,
      });
      setIsSaving(false);
      return;
    }

    showToast({
      type: 'success',
      message: 'Product updated successfully',
    });

    setIsSaving(false);
    
    // Navigate back and trigger a full reload to show updated data
    setTimeout(() => {
      window.location.href = '/admin/products';
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-500">Product not found</p>
          <Link href="/admin/products">
            <Button variant="outline" className="mt-4">
              Back to Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link href="/admin/products" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Products
        </Link>
      </div>

      <div className="bg-white shadow-sm border border-gray-200 rounded-lg p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Edit Product</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="name"
            name="name"
            label="Product Name"
            defaultValue={product.name}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              defaultValue={product.description || ''}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="original_price"
              name="original_price"
              type="number"
              step="0.01"
              label="Original Price / MRP (₹)"
              defaultValue={product.original_price || ''}
              placeholder="e.g., 1999"
            />

            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              label="Offer Price (₹)"
              defaultValue={product.price}
              required
              placeholder="e.g., 1499"
            />
          </div>
          <p className="text-xs text-gray-500 -mt-4">
            If original price is higher than offer price, discount will be automatically calculated and shown to customers.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="stock"
              name="stock"
              type="number"
              label="Stock"
              defaultValue={product.stock}
              required
            />

            <Input
              id="sku"
              name="sku"
              label="SKU"
              defaultValue={product.sku}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              name="category_id"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              defaultValue={product.category_id}
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                name="is_published"
                value="true"
                defaultChecked={product.is_published}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Published</span>
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" isLoading={isSaving} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
            <Link href="/admin/products">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditProductPage() {
  return (
    <ProtectedRoute requireAdmin>
      <EditProductContent />
    </ProtectedRoute>
  );
}
