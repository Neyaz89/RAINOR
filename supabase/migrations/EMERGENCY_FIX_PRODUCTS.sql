-- EMERGENCY FIX: Check and show what's actually in the products table

-- 1. Show table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- 2. Count products
SELECT 
  COUNT(*) as total_products,
  COUNT(CASE WHEN is_published = true THEN 1 END) as published_products
FROM products;

-- 3. Show first 3 products with ALL price-related columns that exist
SELECT 
  id,
  name,
  slug,
  is_published,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') 
       THEN price ELSE NULL END as price_col,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') 
       THEN base_price ELSE NULL END as base_price_col,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') 
       THEN original_price ELSE NULL END as original_price_col,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') 
       THEN compare_at_price ELSE NULL END as compare_at_price_col
FROM products
LIMIT 3;

-- 4. If NO price column exists, create it and copy from base_price
DO $$ 
BEGIN
  -- Ensure price exists
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') THEN
      ALTER TABLE products ADD COLUMN price DECIMAL(10,2);
      UPDATE products SET price = base_price;
      ALTER TABLE products ALTER COLUMN price SET NOT NULL;
      ALTER TABLE products ALTER COLUMN price SET DEFAULT 0;
    ELSE
      ALTER TABLE products ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0;
    END IF;
  END IF;
  
  -- Ensure original_price exists  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') THEN
      ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
      UPDATE products SET original_price = compare_at_price;
    ELSE
      ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
    END IF;
  END IF;
  
  RAISE NOTICE 'Price columns ensured!';
END $$;

-- 5. Show result after fix
SELECT id, name, price, original_price, is_published
FROM products
LIMIT 5;
