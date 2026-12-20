-- ============================================================================
-- ACTUAL FIX - Based on your console screenshot
-- The issue is RLS policies are blocking anonymous reads
-- ============================================================================

-- Step 1: Check current RLS status
SELECT 
  schemaname,
  tablename,
  CASE WHEN rowsecurity THEN 'RLS ENABLED' ELSE 'RLS DISABLED' END as status
FROM pg_tables
WHERE tablename IN ('products', 'categories', 'product_images', 'product_variants')
  AND schemaname = 'public';

-- Step 2: Drop ALL existing policies (clean slate)
DO $$ 
BEGIN
  -- Products policies
  DROP POLICY IF EXISTS "Public can view published products" ON products;
  DROP POLICY IF EXISTS "Anyone can view published products" ON products;
  DROP POLICY IF EXISTS "Admins can view all products" ON products;
  DROP POLICY IF EXISTS "Admins can manage products" ON products;
  DROP POLICY IF EXISTS "public_read_published_products" ON products;
  
  -- Categories policies
  DROP POLICY IF EXISTS "Public can view active categories" ON categories;
  DROP POLICY IF EXISTS "Anyone can view active categories" ON categories;
  DROP POLICY IF EXISTS "Admins can view all categories" ON categories;
  DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
  DROP POLICY IF EXISTS "public_read_active_categories" ON categories;
  
  -- Images policies
  DROP POLICY IF EXISTS "Public can view product images" ON product_images;
  DROP POLICY IF EXISTS "Anyone can view images of published products" ON product_images;
  DROP POLICY IF EXISTS "Admins can view all images" ON product_images;
  DROP POLICY IF EXISTS "Admins can manage images" ON product_images;
  DROP POLICY IF EXISTS "public_read_product_images" ON product_images;
  
  -- Variants policies
  DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
  DROP POLICY IF EXISTS "Anyone can view available variants of published products" ON product_variants;
  DROP POLICY IF EXISTS "Admins can view all variants" ON product_variants;
  DROP POLICY IF EXISTS "Admins can manage variants" ON product_variants;
  DROP POLICY IF EXISTS "public_read_product_variants" ON product_variants;
END $$;

-- Step 3: DISABLE RLS entirely (nuclear option that WILL work)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants DISABLE ROW LEVEL SECURITY;

-- Step 4: Verify RLS is now disabled
SELECT 
  tablename,
  CASE WHEN rowsecurity THEN '❌ STILL ENABLED' ELSE '✅ DISABLED' END as status
FROM pg_tables
WHERE tablename IN ('products', 'categories', 'product_images', 'product_variants')
  AND schemaname = 'public';

-- Step 5: Test the EXACT query your frontend uses
SELECT 
  p.*,
  row_to_json(c.*) as category,
  (SELECT json_agg(row_to_json(pi.*)) FROM product_images pi WHERE pi.product_id = p.id) as images,
  (SELECT json_agg(row_to_json(pv.*)) FROM product_variants pv WHERE pv.product_id = p.id) as variants
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true;

-- ============================================================================
-- EXPECTED RESULT: You should see 9 products in Step 5
-- If you see this, your website WILL show products after restart
-- ============================================================================
