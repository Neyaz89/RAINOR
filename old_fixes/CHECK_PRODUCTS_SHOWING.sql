-- Check if products are visible to anonymous users (this simulates the frontend query)

-- 1. Check total products
SELECT COUNT(*) as total_products FROM products;

-- 2. Check published products
SELECT COUNT(*) as published_products FROM products WHERE is_published = true;

-- 3. Check RLS policies on products
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'products';

-- 4. Test the exact query the frontend uses (simulating anonymous access)
SELECT 
  p.*,
  c.id as category_id,
  c.name as category_name,
  c.slug as category_slug
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true;

-- 5. Check if images and variants exist
SELECT 
  p.name,
  COUNT(DISTINCT pi.id) as image_count,
  COUNT(DISTINCT pv.id) as variant_count
FROM products p
LEFT JOIN product_images pi ON p.id = pi.product_id
LEFT JOIN product_variants pv ON p.id = pv.product_id
WHERE p.is_published = true
GROUP BY p.id, p.name;

-- 6. If nothing shows up, the RLS policy might be blocking anonymous users
-- Run this to allow anonymous SELECT on products:
DROP POLICY IF EXISTS "Public can view published products" ON products;
CREATE POLICY "Public can view published products" 
ON products FOR SELECT 
TO anon, authenticated
USING (is_published = true);

-- 7. Same for related tables
DROP POLICY IF EXISTS "Public can view product images" ON product_images;
CREATE POLICY "Public can view product images"
ON product_images FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
CREATE POLICY "Public can view product variants"
ON product_variants FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can view active categories" ON categories;
CREATE POLICY "Public can view active categories"
ON categories FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- 8. Final verification - this should return your 9 products
SELECT 
  p.id,
  p.name,
  p.base_price,
  p.is_published,
  c.name as category
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true;
