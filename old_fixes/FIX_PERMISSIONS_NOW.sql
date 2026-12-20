-- ============================================================================
-- FINAL FIX - Grant Permissions to anon and authenticated roles
-- Error 42501: permission denied for table products
-- ============================================================================

-- Step 1: Grant SELECT permissions to anon role (anonymous users)
GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.product_images TO anon;
GRANT SELECT ON public.product_variants TO anon;

-- Step 2: Grant SELECT permissions to authenticated role (logged in users)
GRANT SELECT ON public.products TO authenticated;
GRANT SELECT ON public.categories TO authenticated;
GRANT SELECT ON public.product_images TO authenticated;
GRANT SELECT ON public.product_variants TO authenticated;

-- Step 3: Disable RLS (or keep it enabled with proper policies)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants DISABLE ROW LEVEL SECURITY;

-- Step 4: Verify permissions
SELECT 
  grantee, 
  table_name, 
  privilege_type
FROM information_schema.role_table_grants
WHERE table_name IN ('products', 'categories', 'product_images', 'product_variants')
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee;

-- Step 5: Test query
SELECT 
  id,
  name,
  base_price,
  is_published
FROM products 
WHERE is_published = true
LIMIT 5;

-- ============================================================================
-- EXPECTED OUTPUT:
-- 1. Permissions granted (Step 1-2)
-- 2. Table showing SELECT permissions for anon and authenticated (Step 4)
-- 3. Five products listed (Step 5)
--
-- After running this:
-- 1. Restart dev server: npm run dev
-- 2. Hard refresh: Ctrl + Shift + R
-- 3. Products WILL show
-- ============================================================================
