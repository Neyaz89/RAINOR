'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function DiagnosticsPage() {
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const runDiagnostics = async () => {
    setIsLoading(true);
    const diagnostics: any = {};

    try {
      // Test 1: Get all products with all columns
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .limit(5);

      diagnostics.products = {
        success: !productsError,
        error: productsError?.message,
        count: products?.length || 0,
        sample: products?.[0] || null,
        columns: products?.[0] ? Object.keys(products[0]) : [],
      };

      // Test 2: Count published products
      const { count: publishedCount, error: countError } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true);

      diagnostics.publishedCount = {
        success: !countError,
        error: countError?.message,
        count: publishedCount || 0,
      };

      // Test 3: Get products with relations
      const { data: withRelations, error: relError } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(id, name, slug),
          images:product_images(url, alt_text, is_primary)
        `)
        .eq('is_published', true)
        .limit(3);

      diagnostics.withRelations = {
        success: !relError,
        error: relError?.message,
        count: withRelations?.length || 0,
        sample: withRelations?.[0] || null,
      };

      // Test 4: Check specific price columns
      if (products && products.length > 0) {
        const firstProduct = products[0];
        diagnostics.priceColumns = {
          has_price: 'price' in firstProduct,
          has_base_price: 'base_price' in firstProduct,
          has_original_price: 'original_price' in firstProduct,
          has_compare_at_price: 'compare_at_price' in firstProduct,
          price_value: (firstProduct as any).price,
          base_price_value: (firstProduct as any).base_price,
          original_price_value: (firstProduct as any).original_price,
          compare_at_price_value: (firstProduct as any).compare_at_price,
        };
      }

      setResults(diagnostics);
    } catch (error: any) {
      setResults({ error: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Database Diagnostics</h1>

      <Card padding="lg" className="mb-6">
        <Button onClick={runDiagnostics} disabled={isLoading} variant="primary">
          {isLoading ? 'Running Diagnostics...' : 'Run Diagnostics'}
        </Button>
      </Card>

      {results && (
        <Card padding="lg">
          <pre className="text-xs overflow-auto max-h-[600px] bg-gray-50 p-4 rounded">
            {JSON.stringify(results, null, 2)}
          </pre>
        </Card>
      )}
    </div>
  );
}
