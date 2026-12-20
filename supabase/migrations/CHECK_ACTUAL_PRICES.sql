-- Check what price data actually exists in the database

-- Step 1: Show which columns exist
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'products' 
  AND column_name IN ('price', 'base_price', 'original_price', 'compare_at_price')
ORDER BY column_name;

-- Step 2: Show actual product data with ALL price columns
SELECT 
  id,
  name,
  slug,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price')
    THEN (SELECT price FROM products p WHERE p.id = products.id)::text
    ELSE 'column not found'
  END as price_col,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price')
    THEN (SELECT base_price FROM products p WHERE p.id = products.id)::text
    ELSE 'column not found'
  END as base_price_col,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price')
    THEN (SELECT original_price FROM products p WHERE p.id = products.id)::text
    ELSE 'column not found'
  END as original_price_col,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price')
    THEN (SELECT compare_at_price FROM products p WHERE p.id = products.id)::text
    ELSE 'column not found'
  END as compare_at_price_col,
  is_published,
  updated_at
FROM products
ORDER BY updated_at DESC
LIMIT 10;

-- Step 3: Show which column has the most data
DO $$
DECLARE
  price_count INT := 0;
  base_price_count INT := 0;
  original_price_count INT := 0;
  compare_at_price_count INT := 0;
BEGIN
  -- Count non-null values in each column if it exists
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    SELECT COUNT(*) INTO price_count FROM products WHERE price IS NOT NULL AND price > 0;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') THEN
    SELECT COUNT(*) INTO base_price_count FROM products WHERE base_price IS NOT NULL AND base_price > 0;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    SELECT COUNT(*) INTO original_price_count FROM products WHERE original_price IS NOT NULL AND original_price > 0;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') THEN
    SELECT COUNT(*) INTO compare_at_price_count FROM products WHERE compare_at_price IS NOT NULL AND compare_at_price > 0;
  END IF;
  
  RAISE NOTICE 'Non-null counts: price=%, base_price=%, original_price=%, compare_at_price=%',
    price_count, base_price_count, original_price_count, compare_at_price_count;
END $$;
