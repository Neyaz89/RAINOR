-- Check which price columns exist in products table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'products'
  AND column_name IN ('price', 'base_price', 'original_price', 'compare_at_price')
ORDER BY column_name;

-- Show sample product data with all price columns
SELECT 
  id,
  name,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') 
       THEN price ELSE NULL END as price,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') 
       THEN base_price ELSE NULL END as base_price,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') 
       THEN original_price ELSE NULL END as original_price,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') 
       THEN compare_at_price ELSE NULL END as compare_at_price
FROM products
LIMIT 5;
