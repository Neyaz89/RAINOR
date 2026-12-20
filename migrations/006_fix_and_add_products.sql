-- RAINOR Quick Fix: Ensure products are added correctly
-- Run this in Supabase SQL Editor

-- First, let's make sure categories exist
INSERT INTO categories (id, name, slug, description, display_order, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Adaptors', 'adaptors', 'Premium fast charging adaptors', 1, true),
  ('22222222-2222-2222-2222-222222222222', 'Cables', 'cables', 'High-quality charging cables', 2, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  is_active = true;

-- Delete any existing test products to start fresh
DELETE FROM product_images WHERE product_id IN (
  SELECT id FROM products WHERE sku LIKE 'RAINOR-%'
);
DELETE FROM products WHERE sku LIKE 'RAINOR-%';

-- Now insert products (is_published = true by default)
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  -- ADAPTORS
  ('a1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111',
   '25W USB-C Fast Charger', '25w-usb-c-fast-charger',
   'Compact 25W fast charger with USB-C Power Delivery. Perfect for smartphones and small devices.',
   799.00, 999.00, 'RAINOR-25W-001', true, true,
   '{"Power Output": "25W", "Port Type": "USB-C", "Input": "100-240V AC"}'::jsonb,
   '12 months manufacturer warranty'),

  ('a2222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111',
   '45W USB-C Super Fast Charger', '45w-usb-c-super-fast-charger',
   'Premium 45W super fast charger with 18-month e-warranty. Ideal for laptops and tablets.',
   1299.00, 1599.00, 'RAINOR-45W-001', true, true,
   '{"Power Output": "45W", "Port Type": "USB-C", "Technology": "GaN"}'::jsonb,
   '18 months premium e-warranty with replacement'),

  ('a3333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111',
   '65W USB-C Power Delivery Charger', '65w-usb-c-power-delivery-charger',
   'Professional 65W charger with GaN technology. Perfect for work and travel.',
   1699.00, 2099.00, 'RAINOR-65W-001', true, true,
   '{"Power Output": "65W", "Port Type": "USB-C", "Technology": "GaN"}'::jsonb,
   '12 months manufacturer warranty'),

  ('a4444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111',
   '65W Dual Port Fast Charger', '65w-dual-port-fast-charger',
   'Charge two devices simultaneously with intelligent power distribution.',
   1899.00, 2399.00, 'RAINOR-65W-DUAL-001', true, false,
   '{"Power Output": "65W Total", "Ports": "USB-C + USB-A"}'::jsonb,
   '12 months manufacturer warranty'),

  ('a5555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111',
   '80W USB-C Laptop Charger', '80w-usb-c-laptop-charger',
   'High-power 80W laptop charger with advanced safety features.',
   2299.00, 2799.00, 'RAINOR-80W-001', true, false,
   '{"Power Output": "80W", "Port Type": "USB-C"}'::jsonb,
   '12 months manufacturer warranty'),

  -- CABLES
  ('c1111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222',
   'USB-C to USB-C Fast Charging Cable', 'usb-c-to-usb-c-fast-charging-cable',
   'Premium braided USB-C to USB-C cable supporting 100W power delivery.',
   399.00, 599.00, 'RAINOR-C2C-001', true, true,
   '{"Cable Type": "USB-C to USB-C", "Length": "1 Meter", "Power": "100W"}'::jsonb,
   '6 months warranty'),

  ('c2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222',
   'USB-A to USB-C Charging Cable', 'usb-a-to-usb-c-charging-cable',
   'High-quality USB-A to USB-C cable with fast charging support.',
   299.00, 499.00, 'RAINOR-A2C-001', true, false,
   '{"Cable Type": "USB-A to USB-C", "Length": "1 Meter"}'::jsonb,
   '6 months warranty'),

  ('c3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222',
   'USB-C to Lightning Fast Charging Cable', 'usb-c-to-lightning-fast-charging-cable',
   'MFi certified USB-C to Lightning cable for iPhone and iPad.',
   599.00, 799.00, 'RAINOR-C2L-001', true, true,
   '{"Cable Type": "USB-C to Lightning", "Certification": "MFi Certified"}'::jsonb,
   '6 months warranty'),

  ('c4444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222',
   '4-in-1 Multi Charging Cable', '4-in-1-multi-charging-cable',
   'Ultimate convenience with 4 connectors in one cable.',
   699.00, 999.00, 'RAINOR-4IN1-001', true, false,
   '{"Connectors": "USB-C, Lightning, 2x Micro-USB"}'::jsonb,
   '6 months warranty');

-- Add product images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  -- 25W Images
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/1.png', '25W Charger', 1, true),
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/2.png', '25W Charger', 2, false),
  
  -- 45W Images
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/1.png', '45W Charger', 1, true),
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/2.png', '45W Charger', 2, false),
  
  -- 65W Images
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/1st.png', '65W Charger', 1, true),
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/2.png', '65W Charger', 2, false),
  
  -- 65W Dual Port Images
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/1.jpg', '65W Dual Port', 1, true),
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/2.jpg', '65W Dual Port', 2, false),
  
  -- 80W Images
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/1.png', '80W Charger', 1, true),
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/2.jpg', '80W Charger', 2, false),
  
  -- USB-C to USB-C Cable
  ('c1111111-1111-1111-1111-111111111111', '/assets/Cables/C to C/1795672757273.png', 'USB-C Cable', 1, true),
  
  -- USB-A to USB-C Cable
  ('c2222222-2222-2222-2222-222222222222', '/assets/Cables/USB A to C/1795673392093.png', 'USB-A to C Cable', 1, true),
  
  -- USB-C to Lightning Cable
  ('c3333333-3333-3333-3333-333333333333', '/assets/Cables/C to Lightning/1795674151605.png', 'Lightning Cable', 1, true),
  
  -- 4-in-1 Cable
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795672516247.png', '4-in-1 Cable', 1, true);

-- Verify products were added
SELECT 
  p.name,
  p.base_price,
  p.is_published,
  c.name as category,
  COUNT(pi.id) as image_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN product_images pi ON p.id = pi.product_id
WHERE p.sku LIKE 'RAINOR-%'
GROUP BY p.id, p.name, p.base_price, p.is_published, c.name
ORDER BY p.created_at;
