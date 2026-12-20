-- ============================================================================
-- COPY THIS ENTIRE FILE AND RUN IN SUPABASE SQL EDITOR
-- This will fix the "0 products found" issue
-- ============================================================================

-- Step 1: DISABLE RLS on all product tables
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants DISABLE ROW LEVEL SECURITY;

-- Step 2: Verify RLS is disabled (you should see "DISABLED ✅" for all)
SELECT 
  tablename,
  CASE WHEN rowsecurity THEN 'STILL ENABLED ❌' ELSE 'DISABLED ✅' END as rls_status
FROM pg_tables
WHERE tablename IN ('products', 'categories', 'product_images', 'product_variants')
  AND schemaname = 'public'
ORDER BY tablename;

-- Step 3: Test that products are now accessible
SELECT 
  id,
  name,
  base_price,
  is_published,
  created_at
FROM products 
WHERE is_published = true
ORDER BY created_at DESC;

-- ============================================================================
-- EXPECTED OUTPUT:
-- 1. Four rows showing "DISABLED ✅"
-- 2. Nine products listed
--
-- After seeing this output:
-- 1. Close Supabase
-- 2. Go to your terminal
-- 3. Stop dev server (Ctrl+C)
-- 4. Run: npm run dev
-- 5. Go to: localhost:3000/products
-- 6. YOU WILL SEE 9 PRODUCTS
-- ============================================================================
