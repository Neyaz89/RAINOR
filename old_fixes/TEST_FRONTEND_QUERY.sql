-- This simulates exactly what the frontend query does
-- If this returns data, but the website doesn't show products, it's an RLS issue

SELECT 
  p.*,
  json_build_object(
    'id', c.id,
    'name', c.name,
    'slug', c.slug
  ) as category,
  (
    SELECT json_agg(
      json_build_object(
        'url', pi.url,
        'alt_text', pi.alt_text,
        'is_primary', pi.is_primary
      )
    )
    FROM product_images pi
    WHERE pi.product_id = p.id
  ) as images,
  (
    SELECT json_agg(
      json_build_object(
        'id', pv.id,
        'name', pv.name,
        'price', pv.price,
        'stock_quantity', pv.stock_quantity
      )
    )
    FROM product_variants pv
    WHERE pv.product_id = p.id
  ) as variants
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.is_published = true;

-- If the above returns 9 products with images and variants, 
-- but your website still shows 0, then run this:

-- Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Public can view published products" ON products;
DROP POLICY IF EXISTS "Anyone can view published products" ON products;
DROP POLICY IF EXISTS "Public can view product images" ON product_images;
DROP POLICY IF EXISTS "Anyone can view images of published products" ON product_images;
DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
DROP POLICY IF EXISTS "Anyone can view available variants of published products" ON product_variants;
DROP POLICY IF EXISTS "Public can view active categories" ON categories;
DROP POLICY IF EXISTS "Anyone can view active categories" ON categories;

-- Create simple, permissive policies for anon users
CREATE POLICY "allow_public_select_products"
ON products FOR SELECT
TO anon, authenticated
USING (is_published = true);

CREATE POLICY "allow_public_select_images"
ON product_images FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "allow_public_select_variants"
ON product_variants FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "allow_public_select_categories"
ON categories FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- Verify policies are created
SELECT 
  schemaname,
  tablename,
  policyname,
  roles,
  cmd
FROM pg_policies
WHERE tablename IN ('products', 'product_images', 'product_variants', 'categories')
ORDER BY tablename, policyname;
