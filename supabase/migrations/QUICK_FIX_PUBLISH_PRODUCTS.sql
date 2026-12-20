-- Quick fix: Ensure all products are published and have valid prices

-- First, show current state
SELECT 
  COUNT(*) as total_products,
  COUNT(CASE WHEN is_published = true THEN 1 END) as published_count,
  COUNT(CASE WHEN is_published = false THEN 1 END) as unpublished_count
FROM products;

-- Publish all products (temporary for testing)
UPDATE products 
SET is_published = true 
WHERE is_published = false;

-- Show first 5 products
SELECT id, name, slug, price, original_price, is_published, created_at
FROM products
ORDER BY created_at DESC
LIMIT 5;

-- Count products after update
SELECT 
  COUNT(*) as total_products,
  COUNT(CASE WHEN is_published = true THEN 1 END) as published_count
FROM products;
