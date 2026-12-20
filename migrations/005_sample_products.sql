-- RAINOR E-commerce Platform
-- Migration 005: Sample Products Data
-- Description: Add sample products based on available assets

-- ============================================================================
-- INSERT CATEGORIES
-- ============================================================================

INSERT INTO categories (id, name, slug, description, display_order, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Adaptors', 'adaptors', 'Premium fast charging adaptors with multiple wattage options', 1, true),
  ('22222222-2222-2222-2222-222222222222', 'Cables', 'cables', 'High-quality USB cables for fast charging and data transfer', 2, true)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- INSERT ADAPTOR PRODUCTS
-- ============================================================================

-- 25W Fast Charger
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('a1111111-1111-1111-1111-111111111111', 
   '11111111-1111-1111-1111-111111111111',
   '25W USB-C Fast Charger',
   '25w-usb-c-fast-charger',
   'Compact 25W fast charger with USB-C Power Delivery. Perfect for smartphones and small devices. Features intelligent charging technology and multiple safety protections.',
   799.00,
   999.00,
   'RAINOR-25W-001',
   true,
   true,
   '{"Power Output": "25W", "Port Type": "USB-C", "Input": "100-240V AC", "Output": "5V/3A, 9V/2.77A, 12V/2.08A", "Certifications": "CE, FCC, RoHS", "Dimensions": "42 x 42 x 28mm", "Weight": "55g", "Features": ["Power Delivery 3.0", "Intelligent IC Protection", "Compact Design", "Universal Compatibility"]}'::jsonb,
   '12 months manufacturer warranty against defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- 45W Fast Charger (Premium E-Warranty)
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('a2222222-2222-2222-2222-222222222222', 
   '11111111-1111-1111-1111-111111111111',
   '45W USB-C Super Fast Charger',
   '45w-usb-c-super-fast-charger',
   'Premium 45W super fast charger with advanced PD 3.0 technology. Includes extended 18-month e-warranty with one-time replacement. Ideal for laptops, tablets, and smartphones.',
   1299.00,
   1599.00,
   'RAINOR-45W-001',
   true,
   true,
   '{"Power Output": "45W", "Port Type": "USB-C", "Input": "100-240V AC", "Output": "5V/3A, 9V/3A, 12V/3A, 15V/3A, 20V/2.25A", "Certifications": "CE, FCC, RoHS", "Dimensions": "52 x 52 x 30mm", "Weight": "85g", "Features": ["Power Delivery 3.0", "PPS Support", "Gallium Nitride Technology", "Multi-Device Compatibility", "Premium Build Quality"]}'::jsonb,
   '18 months premium e-warranty with one-time replacement guarantee'
  )
ON CONFLICT (slug) DO NOTHING;

-- 65W Fast Charger
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('a3333333-3333-3333-3333-333333333333', 
   '11111111-1111-1111-1111-111111111111',
   '65W USB-C Power Delivery Charger',
   '65w-usb-c-power-delivery-charger',
   'Professional 65W charger designed for laptops and high-power devices. Features GaN technology for compact size and efficient charging. Perfect for work and travel.',
   1699.00,
   2099.00,
   'RAINOR-65W-001',
   true,
   true,
   '{"Power Output": "65W", "Port Type": "USB-C", "Input": "100-240V AC", "Output": "5V/3A, 9V/3A, 12V/3A, 15V/3A, 20V/3.25A", "Certifications": "CE, FCC, RoHS", "Dimensions": "56 x 56 x 32mm", "Weight": "120g", "Features": ["GaN Technology", "Power Delivery 3.0", "PPS Support", "Foldable Plug", "Universal Laptop Compatibility"]}'::jsonb,
   '12 months manufacturer warranty against defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- 65W Dual Port Charger
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('a4444444-4444-4444-4444-444444444444', 
   '11111111-1111-1111-1111-111111111111',
   '65W Dual Port Fast Charger',
   '65w-dual-port-fast-charger',
   'Versatile 65W dual-port charger with both USB-C and USB-A ports. Charge two devices simultaneously with intelligent power distribution. Perfect for multi-device users.',
   1899.00,
   2399.00,
   'RAINOR-65W-DUAL-001',
   true,
   false,
   '{"Power Output": "65W Total", "Ports": "1x USB-C + 1x USB-A", "Input": "100-240V AC", "USB-C Output": "5V/3A, 9V/3A, 12V/3A, 15V/3A, 20V/3.25A", "USB-A Output": "5V/3A, 9V/2A, 12V/1.5A", "Certifications": "CE, FCC, RoHS", "Dimensions": "58 x 58 x 32mm", "Weight": "135g", "Features": ["Dual Port Design", "Intelligent Power Distribution", "GaN Technology", "Compact Form Factor"]}'::jsonb,
   '12 months manufacturer warranty against defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- 80W Laptop Charger
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('a5555555-5555-5555-5555-555555555555', 
   '11111111-1111-1111-1111-111111111111',
   '80W USB-C Laptop Charger',
   '80w-usb-c-laptop-charger',
   'High-power 80W laptop charger with advanced safety features. Supports all major laptop brands. Built with premium components for long-lasting performance.',
   2299.00,
   2799.00,
   'RAINOR-80W-001',
   true,
   false,
   '{"Power Output": "80W", "Port Type": "USB-C", "Input": "100-240V AC", "Output": "5V/3A, 9V/3A, 12V/3A, 15V/3A, 20V/4A", "Certifications": "CE, FCC, RoHS", "Dimensions": "62 x 62 x 34mm", "Weight": "165g", "Features": ["80W High Power", "GaN Technology", "Premium Build", "Laptop Compatible", "Temperature Control"]}'::jsonb,
   '12 months manufacturer warranty against defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- INSERT CABLE PRODUCTS
-- ============================================================================

-- USB-C to USB-C Cable
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('c1111111-1111-1111-1111-111111111111', 
   '22222222-2222-2222-2222-222222222222',
   'USB-C to USB-C Fast Charging Cable',
   'usb-c-to-usb-c-fast-charging-cable',
   'Premium braided USB-C to USB-C cable supporting 100W power delivery and 480Mbps data transfer. Durable design with reinforced connectors for extended lifespan.',
   399.00,
   599.00,
   'RAINOR-C2C-001',
   true,
   true,
   '{"Cable Type": "USB-C to USB-C", "Length": "1 Meter", "Power Support": "100W (20V/5A)", "Data Transfer": "480Mbps USB 2.0", "Build": "Braided Nylon", "Connector": "Aluminum Alloy", "Certifications": "USB-IF Certified", "Features": ["Fast Charging", "Data Sync", "Durable Braided Design", "Tangle-Free"]}'::jsonb,
   '6 months warranty against manufacturing defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- USB-A to USB-C Cable
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('c2222222-2222-2222-2222-222222222222', 
   '22222222-2222-2222-2222-222222222222',
   'USB-A to USB-C Charging Cable',
   'usb-a-to-usb-c-charging-cable',
   'High-quality USB-A to USB-C cable with fast charging support. Perfect for older chargers and power banks. Features durable construction and reliable performance.',
   299.00,
   499.00,
   'RAINOR-A2C-001',
   true,
   false,
   '{"Cable Type": "USB-A to USB-C", "Length": "1 Meter", "Power Support": "18W (9V/2A)", "Data Transfer": "480Mbps USB 2.0", "Build": "Braided Nylon", "Connector": "Aluminum Alloy", "Features": ["Fast Charging", "Data Sync", "Universal Compatibility", "Durable Design"]}'::jsonb,
   '6 months warranty against manufacturing defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- USB-C to Lightning Cable
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('c3333333-3333-3333-3333-333333333333', 
   '22222222-2222-2222-2222-222222222222',
   'USB-C to Lightning Fast Charging Cable',
   'usb-c-to-lightning-fast-charging-cable',
   'MFi certified USB-C to Lightning cable for iPhone and iPad. Supports fast charging up to 20W. Premium quality with Apple certification for guaranteed compatibility.',
   599.00,
   799.00,
   'RAINOR-C2L-001',
   true,
   true,
   '{"Cable Type": "USB-C to Lightning", "Length": "1 Meter", "Power Support": "20W Fast Charging", "Data Transfer": "480Mbps", "Build": "Braided Nylon", "Certification": "MFi Certified", "Compatibility": "iPhone, iPad, iPod", "Features": ["Apple MFi Certified", "Fast Charging", "Data Sync", "Premium Build"]}'::jsonb,
   '6 months warranty against manufacturing defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- 4-in-1 Multi Cable
INSERT INTO products (id, category_id, name, slug, description, base_price, compare_at_price, sku, is_published, is_featured, specifications, warranty_info) VALUES
  ('c4444444-4444-4444-4444-444444444444', 
   '22222222-2222-2222-2222-222222222222',
   '4-in-1 Multi Charging Cable',
   '4-in-1-multi-charging-cable',
   'Ultimate convenience with 4-in-1 multi-cable featuring USB-C, Lightning, and dual Micro-USB connectors. One cable for all your devices. Perfect for travel and everyday use.',
   699.00,
   999.00,
   'RAINOR-4IN1-001',
   true,
   false,
   '{"Cable Type": "4-in-1 Multi Cable", "Connectors": "USB-C, Lightning, 2x Micro-USB", "Length": "1.2 Meters", "Power Support": "Up to 3A", "Build": "Premium Nylon Braided", "Features": ["4 Connectors in 1", "Universal Compatibility", "Keychain Design", "Portable", "Tangle-Free"]}'::jsonb,
   '6 months warranty against manufacturing defects'
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- ADD PRODUCT IMAGES (Using asset folder structure)
-- ============================================================================

-- 25W Adaptor Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/1.png', '25W USB-C Fast Charger - Front View', 1, true),
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/2.png', '25W USB-C Fast Charger - Side View', 2, false),
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/3.png', '25W USB-C Fast Charger - Detail', 3, false),
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/4.jpg', '25W USB-C Fast Charger - In Use', 4, false),
  ('a1111111-1111-1111-1111-111111111111', '/assets/Adaptors/25W/5.jpg', '25W USB-C Fast Charger - Packaging', 5, false)
ON CONFLICT DO NOTHING;

-- 45W Adaptor Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/1.png', '45W USB-C Super Fast Charger - Front View', 1, true),
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/2.png', '45W USB-C Super Fast Charger - Side View', 2, false),
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/3.png', '45W USB-C Super Fast Charger - Detail', 3, false),
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/4.png', '45W USB-C Super Fast Charger - Ports', 4, false),
  ('a2222222-2222-2222-2222-222222222222', '/assets/Adaptors/45W/5.png', '45W USB-C Super Fast Charger - Lifestyle', 5, false)
ON CONFLICT DO NOTHING;

-- 65W Adaptor Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/1st.png', '65W USB-C Power Delivery Charger - Main View', 1, true),
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/2.png', '65W USB-C Power Delivery Charger - Side View', 2, false),
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/3.png', '65W USB-C Power Delivery Charger - Detail', 3, false),
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/4.jpg', '65W USB-C Power Delivery Charger - In Use', 4, false),
  ('a3333333-3333-3333-3333-333333333333', '/assets/Adaptors/65W/5.png', '65W USB-C Power Delivery Charger - Features', 5, false)
ON CONFLICT DO NOTHING;

-- 65W Dual Port Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/1.jpg', '65W Dual Port Fast Charger - Main View', 1, true),
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/2.jpg', '65W Dual Port Fast Charger - Ports', 2, false),
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/3.jpg', '65W Dual Port Fast Charger - Side View', 3, false),
  ('a4444444-4444-4444-4444-444444444444', '/assets/Adaptors/65W DUAL PORT/4.jpg', '65W Dual Port Fast Charger - In Use', 4, false)
ON CONFLICT DO NOTHING;

-- 80W Adaptor Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/1.png', '80W USB-C Laptop Charger - Main View', 1, true),
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/2.jpg', '80W USB-C Laptop Charger - Side View', 2, false),
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/3.jpg', '80W USB-C Laptop Charger - Detail', 3, false),
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/4.jpg', '80W USB-C Laptop Charger - Ports', 4, false),
  ('a5555555-5555-5555-5555-555555555555', '/assets/Adaptors/80W/5.jpg', '80W USB-C Laptop Charger - Packaging', 5, false)
ON CONFLICT DO NOTHING;

-- USB-C to USB-C Cable Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('c1111111-1111-1111-1111-111111111111', '/assets/Cables/C to C/1795672757273.png', 'USB-C to USB-C Fast Charging Cable - Main', 1, true),
  ('c1111111-1111-1111-1111-111111111111', '/assets/Cables/C to C/1795672906670.png', 'USB-C to USB-C Cable - Connectors', 2, false),
  ('c1111111-1111-1111-1111-111111111111', '/assets/Cables/C to C/1795672998778.png', 'USB-C to USB-C Cable - Detail', 3, false),
  ('c1111111-1111-1111-1111-111111111111', '/assets/Cables/C to C/1795673279139.png', 'USB-C to USB-C Cable - Lifestyle', 4, false)
ON CONFLICT DO NOTHING;

-- USB-A to USB-C Cable Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('c2222222-2222-2222-2222-222222222222', '/assets/Cables/USB A to C/1795673392093.png', 'USB-A to USB-C Charging Cable - Main', 1, true),
  ('c2222222-2222-2222-2222-222222222222', '/assets/Cables/USB A to C/1795673472419.png', 'USB-A to USB-C Cable - Connectors', 2, false),
  ('c2222222-2222-2222-2222-222222222222', '/assets/Cables/USB A to C/1795673569087.png', 'USB-A to USB-C Cable - Detail', 3, false),
  ('c2222222-2222-2222-2222-222222222222', '/assets/Cables/USB A to C/1795673966043.png', 'USB-A to USB-C Cable - In Use', 4, false)
ON CONFLICT DO NOTHING;

-- USB-C to Lightning Cable Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('c3333333-3333-3333-3333-333333333333', '/assets/Cables/C to Lightning/1795674151605.png', 'USB-C to Lightning Fast Charging Cable - Main', 1, true),
  ('c3333333-3333-3333-3333-333333333333', '/assets/Cables/C to Lightning/1795674309637.png', 'USB-C to Lightning Cable - Connectors', 2, false),
  ('c3333333-3333-3333-3333-333333333333', '/assets/Cables/C to Lightning/1795674354702.png', 'USB-C to Lightning Cable - Detail', 3, false),
  ('c3333333-3333-3333-3333-333333333333', '/assets/Cables/C to Lightning/1795674411746.png', 'USB-C to Lightning Cable - MFi Certified', 4, false)
ON CONFLICT DO NOTHING;

-- 4-in-1 Multi Cable Images
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary) VALUES
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795672516247.png', '4-in-1 Multi Charging Cable - Main', 1, true),
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795672571752.png', '4-in-1 Multi Cable - All Connectors', 2, false),
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795672642548.png', '4-in-1 Multi Cable - Detail', 3, false),
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795672697211.png', '4-in-1 Multi Cable - In Use', 4, false),
  ('c4444444-4444-4444-4444-444444444444', '/assets/Cables/4 in 1/1795674098919.png', '4-in-1 Multi Cable - Portable', 5, false)
ON CONFLICT DO NOTHING;
