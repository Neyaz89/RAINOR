-- ============================================================================
-- RAINOR - FINAL FIX FOR PRODUCTS NOT SHOWING
-- Run this entire file in Supabase SQL Editor
-- ============================================================================

-- Step 1: Verify products exist
DO $$
DECLARE
  product_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products WHERE is_published = true;
  RAISE NOTICE 'Found % published products', product_count;
  
  IF product_count = 0 THEN
    RAISE EXCEPTION 'No products found! Run COMPLETE_PRODUCT_FIX.sql first';
  END IF;
END $$;

-- Step 2: Drop ALL existing policies (clean slate)
DROP POLICY IF EXISTS "Public can view published products" ON products;
DROP POLICY IF EXISTS "Anyone can view published products" ON products;
DROP POLICY IF EXISTS "Admins can view all products" ON products;
DROP POLICY IF EXISTS "Admins can manage products" ON products;

DROP POLICY IF EXISTS "Public can view product images" ON product_images;
DROP POLICY IF EXISTS "Anyone can view images of published products" ON product_images;
DROP POLICY IF EXISTS "Admins can view all images" ON product_images;
DROP POLICY IF EXISTS "Admins can manage images" ON product_images;

DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
DROP POLICY IF EXISTS "Anyone can view available variants of published products" ON product_variants;
DROP POLICY IF EXISTS "Admins can view all variants" ON product_variants;
DROP POLICY IF EXISTS "Admins can manage variants" ON product_variants;

DROP POLICY IF EXISTS "Public can view active categories" ON categories;
DROP POLICY IF EXISTS "Anyone can view active categories" ON categories;
DROP POLICY IF EXISTS "Admins can view all categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;

-- Step 3: Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

-- Step 4: Create NEW simple policies that allow anonymous (anon) users
-- These policies are specifically designed for e-commerce where public can view products

-- Products: Allow anon and authenticated users to view published products
CREATE POLICY "public_read_published_products"
ON products FOR SELECT
TO anon, authenticated
USING (is_published = true);

-- Categories: Allow anon and authenticated users to view active categories
CREATE POLICY "public_read_active_categories"
ON categories FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- Product Images: Allow anon and authenticated users to view all images
CREATE POLICY "public_read_product_images"
ON product_images FOR SELECT
TO anon, authenticated
USING (true);

-- Product Variants: Allow anon and authenticated users to view all variants
CREATE POLICY "public_read_product_variants"
ON product_variants FOR SELECT
TO anon, authenticated
USING (true);

-- Step 5: Verify policies were created
SELECT 
  schemaname,
  tablename,
  policyname,
  ARRAY_TO_STRING(roles, ', ') as allowed_roles,
  cmd as operation
FROM pg_policies
WHERE tablename IN ('products', 'product_images', 'product_variants', 'categories')
ORDER BY tablename, policyname;

-- Step 6: Test the query that the frontend uses
-- This should return all 9 products with their images and variants
SELECT 
  p.id,
  p.name,
  p.slug,
  p.base_price,
  p.compare_at_price,
  p.is_published,
  json_build_object(
    'id', c.id,
    'name', c.name,
    'slug', c.slug
  ) as category,
  (
    SELECT COUNT(*) FROM product_images WHERE product_id = p.id
  ) as image_count,
  (
    SELECT COUNT(*) FROM product_variants WHERE product_id = p.id
  ) as variant_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true
ORDER BY p.created_at DESC;

-- ============================================================================
-- EXPECTED OUTPUT:
-- 1. Notice: "Found 9 published products"
-- 2. Policy list showing 4 policies with 'anon, authenticated' roles
-- 3. Table with 9 products, each with image_count >= 1 and variant_count >= 1
--
-- If you see all this, your products will now show on the website!
-- ============================================================================
