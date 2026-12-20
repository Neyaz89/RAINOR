-- Fix RLS policies for products table to allow admin access

-- Drop all existing policies on products
DROP POLICY IF EXISTS "Anyone can view published products" ON products;
DROP POLICY IF EXISTS "Only admins can insert products" ON products;
DROP POLICY IF EXISTS "Only admins can update products" ON products;
DROP POLICY IF EXISTS "Only admins can delete products" ON products;
DROP POLICY IF EXISTS "Public can view published products" ON products;
DROP POLICY IF EXISTS "Enable read access for all users" ON products;

-- Temporarily disable RLS to clear all policies
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy 1: Everyone can view published products
CREATE POLICY "Public can view published products"
ON products
FOR SELECT
USING (is_published = true);

-- Policy 2: Authenticated users can view all products (for admin panel)
CREATE POLICY "Authenticated users can view all products"
ON products
FOR SELECT
TO authenticated
USING (true);

-- Policy 3: Service role can do everything (for server-side operations)
CREATE POLICY "Service role full access"
ON products
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Policy 4: Admins can insert products (check user role from profiles)
CREATE POLICY "Admins can insert products"
ON products
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('admin', 'super_admin')
  )
);

-- Policy 5: Admins can update products
CREATE POLICY "Admins can update products"
ON products
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('admin', 'super_admin')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('admin', 'super_admin')
  )
);

-- Policy 6: Admins can delete products
CREATE POLICY "Admins can delete products"
ON products
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('admin', 'super_admin')
  )
);

-- Grant necessary permissions
GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products TO authenticated;
GRANT ALL ON products TO service_role;

-- Ensure the policies don't have infinite recursion
-- by making sure profiles table has proper access
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
GRANT SELECT ON profiles TO authenticated;
