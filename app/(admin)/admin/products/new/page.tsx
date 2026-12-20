'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Checkbox from '@/components/ui/Checkbox';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types';
import { productSchema } from '@/lib/validations';
import { generateSlug } from '@/lib/utils';
import { z } from 'zod';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

function NewProductPageContent() {
  const router = useRouter();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category_id: '',
    description: '',
    base_price: '',
    compare_at_price: '',
    sku: '',
    is_published: false,
    is_featured: false,
    meta_title: '',
    meta_description: '',
  });
  const supabase = createClient();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order');
    setCategories(data || []);
  };

  const handleNameChange = (value: string) => {
    setFormData({
      ...formData,
      name: value,
      slug: generateSlug(value),
      meta_title: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const dataToValidate = {
        ...formData,
        base_price: parseFloat(formData.base_price),
        compare_at_price: formData.compare_at_price
          ? parseFloat(formData.compare_at_price)
          : undefined,
      };

      productSchema.parse(dataToValidate);

      const { data, error } = await supabase
        .from('products')
        .insert([dataToValidate])
        .select()
        .single();

      if (error) throw error;

      showToast({
        type: 'success',
        message: 'Product created successfully!',
        description: 'You can now add variants and images.',
      });

      router.push(`/admin/products/${data.id}/edit`);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
        showToast({
          type: 'error',
          message: 'Validation failed',
          description: 'Please check the form for errors.',
        });
      } else {
        showToast({
          type: 'error',
          message: 'Failed to create product',
          description: (error as Error).message,
        });
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-charcoal mb-2">
            Add New Product
          </h1>
          <p className="text-gray-600">
            Create a new product for your catalog
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6">
              Basic Information
            </h2>

            <div className="space-y-6">
              <Input
                label="Product Name"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                error={errors.name}
                required
                placeholder="e.g., 45W USB-C Adapter"
              />

              <Input
                label="URL Slug"
                value={formData.slug}
                onChange={(e) =>
                  setFormData({ ...formData, slug: e.target.value })
                }
                error={errors.slug}
                required
                placeholder="45w-usb-c-adapter"
                helperText="URL-friendly version of the product name"
              />

              <Select
                label="Category"
                value={formData.category_id}
                onChange={(e) =>
                  setFormData({ ...formData, category_id: e.target.value })
                }
                error={errors.category_id}
                required
                options={[
                  { value: '', label: 'Select a category' },
                  ...categories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                  })),
                ]}
              />

              <Textarea
                label="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                error={errors.description}
                rows={6}
                placeholder="Detailed product description..."
              />

              <Input
                label="SKU"
                value={formData.sku}
                onChange={(e) =>
                  setFormData({ ...formData, sku: e.target.value })
                }
                error={errors.sku}
                required
                placeholder="RAINOR-45W-001"
                helperText="Unique product identifier"
              />
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6">
              Pricing
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Base Price"
                type="number"
                step="0.01"
                value={formData.base_price}
                onChange={(e) =>
                  setFormData({ ...formData, base_price: e.target.value })
                }
                error={errors.base_price}
                required
                placeholder="999.00"
              />

              <Input
                label="Compare at Price"
                type="number"
                step="0.01"
                value={formData.compare_at_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    compare_at_price: e.target.value,
                  })
                }
                error={errors.compare_at_price}
                placeholder="1299.00"
                helperText="Original price (for discounts)"
              />
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6">
              SEO & Visibility
            </h2>

            <div className="space-y-6">
              <Input
                label="Meta Title"
                value={formData.meta_title}
                onChange={(e) =>
                  setFormData({ ...formData, meta_title: e.target.value })
                }
                error={errors.meta_title}
                placeholder="SEO title for search engines"
                helperText="Recommended: 50-60 characters"
              />

              <Textarea
                label="Meta Description"
                value={formData.meta_description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    meta_description: e.target.value,
                  })
                }
                error={errors.meta_description}
                rows={3}
                placeholder="SEO description for search engines"
                helperText="Recommended: 150-160 characters"
              />

              <div className="space-y-3">
                <Checkbox
                  label="Publish this product"
                  checked={formData.is_published}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      is_published: e.target.checked,
                    })
                  }
                />

                <Checkbox
                  label="Feature this product on homepage"
                  checked={formData.is_featured}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      is_featured: e.target.checked,
                    })
                  }
                />
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-end gap-4">
            <Link href="/admin/products">
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              size="lg"
            >
              <Save className="w-5 h-5 mr-2" />
              Create Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NewProductPage() {
  return (
    <ProtectedRoute requireAdmin>
      <NewProductPageContent />
    </ProtectedRoute>
  );
}
