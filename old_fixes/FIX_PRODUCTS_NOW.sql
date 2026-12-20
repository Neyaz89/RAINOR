-- RAINOR: SIMPLE FIX FOR PRODUCTS
-- Copy and paste this ENTIRE file into Supabase SQL Editor and click RUN

-- Step 1: Create categories
INSERT INTO categories (name, slug, description, is_active) VALUES
  ('Adaptors', 'adaptors', 'Fast charging adaptors', true),
  ('Cables', 'cables', 'Charging cables', true)
ON CONFLICT (slug) DO UPDATE SET is_active = true;

-- Step 2: Add products (note: using correct column name from your schema)
INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '25W USB-C Fast Charger',
  '25w-usb-c-fast-charger',
  'Compact 25W fast charger with USB-C Power Delivery',
  799.00,
  999.00,
  'RAINOR-25W',
  true,
  true
FROM categories c WHERE c.slug = 'adaptors'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '45W USB-C Super Fast Charger',
  '45w-usb-c-super-fast-charger',
  'Premium 45W with 18-month e-warranty',
  1299.00,
  1599.00,
  'RAINOR-45W',
  true,
  true
FROM categories c WHERE c.slug = 'adaptors'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '65W Power Delivery Charger',
  '65w-power-delivery-charger',
  'Professional 65W charger with GaN technology',
  1699.00,
  2099.00,
  'RAINOR-65W',
  true,
  false
FROM categories c WHERE c.slug = 'adaptors'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '65W Dual Port Charger',
  '65w-dual-port-charger',
  'Charge two devices simultaneously',
  1899.00,
  2399.00,
  'RAINOR-65W-DUAL',
  true,
  false
FROM categories c WHERE c.slug = 'adaptors'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '80W Laptop Charger',
  '80w-laptop-charger',
  'High-power 80W laptop charger',
  2299.00,
  2799.00,
  'RAINOR-80W',
  true,
  false
FROM categories c WHERE c.slug = 'adaptors'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  'USB-C to USB-C Cable',
  'usb-c-to-usb-c-cable',
  'Premium braided 100W cable',
  399.00,
  599.00,
  'RAINOR-C2C',
  true,
  true
FROM categories c WHERE c.slug = 'cables'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  'USB-A to USB-C Cable',
  'usb-a-to-usb-c-cable',
  'Fast charging cable',
  299.00,
  499.00,
  'RAINOR-A2C',
  true,
  false
FROM categories c WHERE c.slug = 'cables'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  'USB-C to Lightning Cable',
  'usb-c-to-lightning-cable',
  'MFi certified for iPhone',
  599.00,
  799.00,
  'RAINOR-C2L',
  true,
  true
FROM categories c WHERE c.slug = 'cables'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured) 
SELECT 
  c.id,
  '4-in-1 Multi Cable',
  '4-in-1-multi-cable',
  'One cable for all devices',
  699.00,
  999.00,
  'RAINOR-4IN1',
  true,
  false
FROM categories c WHERE c.slug = 'cables'
ON CONFLICT (slug) DO NOTHING;

-- Step 3: Add images
INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Adaptors/25W/1.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-25W'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Adaptors/45W/1.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-45W'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Adaptors/65W/1st.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-65W'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Adaptors/65W DUAL PORT/1.jpg', true, 1
FROM products p WHERE p.sku = 'RAINOR-65W-DUAL'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Adaptors/80W/1.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-80W'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Cables/C to C/1795672757273.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-C2C'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Cables/USB A to C/1795673392093.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-A2C'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Cables/C to Lightning/1795674151605.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-C2L'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, is_primary, display_order)
SELECT p.id, '/assets/Cables/4 in 1/1795672516247.png', true, 1
FROM products p WHERE p.sku = 'RAINOR-4IN1'
ON CONFLICT DO NOTHING;

-- Step 4: Verify
SELECT 
  p.name,
  p.base_price,
  p.is_published,
  c.name as category,
  COUNT(pi.id) as images
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN product_images pi ON p.id = pi.product_id
WHERE p.sku LIKE 'RAINOR-%'
GROUP BY p.id, p.name, p.base_price, p.is_published, c.name
ORDER BY c.name, p.name;
