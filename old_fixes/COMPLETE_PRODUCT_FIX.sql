-- COMPLETE PRODUCT FIX
-- This will add products with correct image paths from the assets folder
-- Run this entire file in Supabase SQL Editor

-- Step 1: Ensure categories exist
INSERT INTO categories (name, slug, description, is_active, display_order)
VALUES 
  ('Adaptors', 'adaptors', 'Fast charging adapters with GaN technology', true, 1),
  ('Cables', 'cables', 'Premium quality charging cables', true, 2)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;

-- Step 2: Insert products
-- Get category IDs first
DO $$
DECLARE
  adaptors_cat_id UUID;
  cables_cat_id UUID;
  product_id UUID;
BEGIN
  -- Get category IDs
  SELECT id INTO adaptors_cat_id FROM categories WHERE slug = 'adaptors';
  SELECT id INTO cables_cat_id FROM categories WHERE slug = 'cables';

  -- Delete existing products to start fresh
  DELETE FROM product_images;
  DELETE FROM product_variants;
  DELETE FROM products;

  -- Insert 25W Adaptor
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 25W Fast Charger',
    'rainor-25w-fast-charger',
    'Compact 25W fast charging adapter with multi-layer protection. Perfect for smartphones and tablets.',
    adaptors_cat_id,
    599,
    799,
    true,
    true,
    'RAINOR-25W',
    'RAINOR 25W Fast Charger - Premium Charging Solution',
    'Fast charging adapter with 25W power delivery and advanced safety features'
  )
  RETURNING id INTO product_id;

  -- Add images for 25W
  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Adaptors/25W/1.png', 'RAINOR 25W Fast Charger - Front View', true, 1),
    (product_id, '/assets/Adaptors/25W/2.png', 'RAINOR 25W Fast Charger - Side View', false, 2),
    (product_id, '/assets/Adaptors/25W/3.png', 'RAINOR 25W Fast Charger - Back View', false, 3),
    (product_id, '/assets/Adaptors/25W/4.jpg', 'RAINOR 25W Fast Charger - Packaging', false, 4);

  -- Add variant for 25W
  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-25W-STD', 599, 799, 100);

  -- Insert 45W Adaptor
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 45W GaN Fast Charger',
    'rainor-45w-gan-fast-charger',
    'Next-gen 45W GaN technology charger. 50% smaller, 3X faster charging for laptops and mobile devices.',
    adaptors_cat_id,
    1299,
    1699,
    true,
    true,
    'RAINOR-45W-GAN',
    'RAINOR 45W GaN Fast Charger - Ultra Compact',
    '45W GaN fast charger with Power Delivery 3.0 and compact design'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Adaptors/45W/1.png', 'RAINOR 45W GaN Charger', true, 1),
    (product_id, '/assets/Adaptors/45W/2.png', 'RAINOR 45W GaN Charger - Side', false, 2),
    (product_id, '/assets/Adaptors/45W/3.png', 'RAINOR 45W GaN Charger - Ports', false, 3);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-45W-STD', 1299, 1699, 150);

  -- Insert 65W Adaptor
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 65W GaN Ultra Charger',
    'rainor-65w-gan-ultra-charger',
    'Premium 65W GaN charger with Power Delivery 3.0. Fast charge laptops, tablets, and phones simultaneously.',
    adaptors_cat_id,
    1799,
    2299,
    true,
    true,
    'RAINOR-65W-GAN',
    'RAINOR 65W GaN Ultra Charger - Laptop Fast Charging',
    '65W GaN technology charger with PD 3.0 for MacBook, Dell, HP and more'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Adaptors/65W/1st.png', 'RAINOR 65W GaN Charger', true, 1),
    (product_id, '/assets/Adaptors/65W/2.png', 'RAINOR 65W GaN Charger - Angle', false, 2),
    (product_id, '/assets/Adaptors/65W/3.png', 'RAINOR 65W GaN Charger - Detail', false, 3);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-65W-STD', 1799, 2299, 120);

  -- Insert 65W Dual Port Adaptor
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 65W Dual Port GaN Charger',
    'rainor-65w-dual-port-gan-charger',
    'Intelligent 65W dual-port GaN charger. Charge 2 devices simultaneously with dynamic power allocation.',
    adaptors_cat_id,
    1999,
    2499,
    true,
    true,
    'RAINOR-65W-DUAL',
    'RAINOR 65W Dual Port GaN Charger - Charge 2 Devices',
    '65W dual USB-C port charger with intelligent power distribution'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Adaptors/65W DUAL PORT/1.jpg', 'RAINOR 65W Dual Port Charger', true, 1),
    (product_id, '/assets/Adaptors/65W DUAL PORT/2.jpg', 'RAINOR 65W Dual Port - Ports', false, 2),
    (product_id, '/assets/Adaptors/65W DUAL PORT/3.jpg', 'RAINOR 65W Dual Port - Side', false, 3);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-65W-DUAL-STD', 1999, 2499, 80);

  -- Insert 80W Adaptor
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 80W GaN Pro Charger',
    'rainor-80w-gan-pro-charger',
    'Professional-grade 80W GaN charger. Ultimate power for gaming laptops and workstations.',
    adaptors_cat_id,
    2499,
    2999,
    true,
    false,
    'RAINOR-80W-PRO',
    'RAINOR 80W GaN Pro Charger - Maximum Power',
    '80W high-power GaN charger for gaming laptops and professional workstations'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Adaptors/80W/1.png', 'RAINOR 80W Pro Charger', true, 1),
    (product_id, '/assets/Adaptors/80W/2.jpg', 'RAINOR 80W Pro - Detail', false, 2),
    (product_id, '/assets/Adaptors/80W/3.jpg', 'RAINOR 80W Pro - Port', false, 3);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-80W-STD', 2499, 2999, 60);

  -- Insert USB-C to USB-C Cable
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR USB-C to USB-C Cable 2m',
    'rainor-usb-c-to-usb-c-cable-2m',
    'Premium braided USB-C to USB-C cable. 100W power delivery, 480Mbps data transfer. Tangle-free design.',
    cables_cat_id,
    399,
    599,
    true,
    true,
    'RAINOR-C2C-2M',
    'RAINOR USB-C to USB-C Cable - 100W Fast Charging',
    'Durable USB-C to USB-C cable with 100W PD support and braided design'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Cables/C to C/1795672757273.png', 'RAINOR USB-C to C Cable', true, 1),
    (product_id, '/assets/Cables/C to C/1795672906670.png', 'RAINOR USB-C to C Cable - Detail', false, 2),
    (product_id, '/assets/Cables/C to C/1795672998778.png', 'RAINOR USB-C to C Cable - Connector', false, 3);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, '2 Meter', 'RAINOR-C2C-2M-STD', 399, 599, 200);

  -- Insert USB-A to USB-C Cable
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR USB-A to USB-C Cable 2m',
    'rainor-usb-a-to-usb-c-cable-2m',
    'Universal USB-A to USB-C cable with reinforced connectors. 3A fast charging and 480Mbps data sync.',
    cables_cat_id,
    299,
    499,
    true,
    false,
    'RAINOR-A2C-2M',
    'RAINOR USB-A to USB-C Cable - Fast Charging',
    'High-quality USB-A to USB-C cable for charging and data transfer'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Cables/USB A to C/1795673392093.png', 'RAINOR USB-A to C Cable', true, 1),
    (product_id, '/assets/Cables/USB A to C/1795673472419.png', 'RAINOR USB-A to C Cable - Detail', false, 2);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, '2 Meter', 'RAINOR-A2C-2M-STD', 299, 499, 250);

  -- Insert USB-C to Lightning Cable
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR USB-C to Lightning Cable 2m',
    'rainor-usb-c-to-lightning-cable-2m',
    'MFi certified USB-C to Lightning cable. Fast charge your iPhone and iPad with PD support.',
    cables_cat_id,
    599,
    899,
    true,
    true,
    'RAINOR-C2L-2M',
    'RAINOR USB-C to Lightning Cable - MFi Certified',
    'Apple MFi certified USB-C to Lightning cable for iPhone and iPad'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Cables/C to Lightning/1795674151605.png', 'RAINOR USB-C to Lightning Cable', true, 1),
    (product_id, '/assets/Cables/C to Lightning/1795674309637.png', 'RAINOR USB-C to Lightning - Detail', false, 2);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, '2 Meter', 'RAINOR-C2L-2M-STD', 599, 899, 180);

  -- Insert 4-in-1 Cable
  INSERT INTO products (name, slug, description, category_id, base_price, compare_at_price, is_published, is_featured, sku, meta_title, meta_description)
  VALUES (
    'RAINOR 4-in-1 Multi Cable',
    'rainor-4-in-1-multi-cable',
    'Revolutionary 4-in-1 cable: USB-C, Lightning, Micro-USB, and USB-A. One cable for all your devices.',
    cables_cat_id,
    799,
    1199,
    true,
    true,
    'RAINOR-4IN1',
    'RAINOR 4-in-1 Multi Cable - Universal Charging',
    'All-in-one charging cable with USB-C, Lightning, and Micro-USB connectors'
  )
  RETURNING id INTO product_id;

  INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order)
  VALUES 
    (product_id, '/assets/Cables/4 in 1/1795672516247.png', 'RAINOR 4-in-1 Cable', true, 1),
    (product_id, '/assets/Cables/4 in 1/1795672571752.png', 'RAINOR 4-in-1 Cable - Connectors', false, 2);

  INSERT INTO product_variants (product_id, name, sku, price, compare_at_price, stock_quantity)
  VALUES (product_id, 'Standard', 'RAINOR-4IN1-STD', 799, 1199, 100);

END $$;

-- Step 3: Verify insertion
SELECT 
  p.name,
  p.base_price,
  p.is_published,
  c.name as category,
  (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as image_count,
  (SELECT COUNT(*) FROM product_variants WHERE product_id = p.id) as variant_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
ORDER BY p.created_at DESC;

-- Step 4: Enable RLS if not already enabled
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Step 5: Create public read policies
DROP POLICY IF EXISTS "Public can view published products" ON products;
CREATE POLICY "Public can view published products" ON products
  FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Public can view product images" ON product_images;
CREATE POLICY "Public can view product images" ON product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_images.product_id 
      AND products.is_published = true
    )
  );

DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
CREATE POLICY "Public can view product variants" ON product_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_variants.product_id 
      AND products.is_published = true
    )
  );

DROP POLICY IF EXISTS "Public can view active categories" ON categories;
CREATE POLICY "Public can view active categories" ON categories
  FOR SELECT USING (is_active = true);

-- Final verification query - this simulates what the frontend will see
SELECT 
  p.id,
  p.name,
  p.slug,
  p.base_price,
  p.compare_at_price,
  p.is_published,
  p.is_featured,
  c.id as category_id,
  c.name as category_name,
  c.slug as category_slug,
  json_agg(DISTINCT jsonb_build_object(
    'url', pi.url,
    'alt_text', pi.alt_text,
    'is_primary', pi.is_primary
  )) FILTER (WHERE pi.id IS NOT NULL) as images,
  json_agg(DISTINCT jsonb_build_object(
    'id', pv.id,
    'name', pv.name,
    'price', pv.price,
    'stock_quantity', pv.stock_quantity
  )) FILTER (WHERE pv.id IS NOT NULL) as variants
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN product_images pi ON p.id = pi.product_id
LEFT JOIN product_variants pv ON p.id = pv.product_id
WHERE p.is_published = true
GROUP BY p.id, c.id, c.name, c.slug
ORDER BY p.created_at DESC;
