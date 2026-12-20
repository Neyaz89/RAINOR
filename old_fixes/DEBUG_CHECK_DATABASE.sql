-- DEBUG: Check database state
-- Run this in Supabase SQL Editor to see what's wrong

-- 1. Check if products table exists and its structure
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- 2. Count total products
SELECT COUNT(*) as total_products FROM products;

-- 3. Check if is_published column exists and its values
SELECT id, name, is_published, base_price, created_at
FROM products
LIMIT 10;

-- 4. Check categories
SELECT id, name, slug FROM categories;

-- 5. Check product_images
SELECT product_id, url, is_primary FROM product_images LIMIT 10;

-- 6. Check product_variants
SELECT product_id, name, price, stock_quantity FROM product_variants LIMIT 10;

-- 7. Check RLS policies on products table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'products';

-- 8. Try to SELECT products as anonymous user would see them
SELECT 
  p.id,
  p.name,
  p.slug,
  p.base_price,
  p.is_published,
  c.name as category_name,
  c.slug as category_slug
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true
LIMIT 10;
