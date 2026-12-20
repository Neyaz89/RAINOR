-- COMPREHENSIVE FIX: Products table - final solution
-- This migration ensures products table has correct columns and data

-- Step 1: Check current state and add missing columns if needed
DO $$ 
DECLARE
  has_price BOOLEAN;
  has_base_price BOOLEAN;
  has_original_price BOOLEAN;
  has_compare_at_price BOOLEAN;
BEGIN
  -- Check which columns exist
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'price'
  ) INTO has_price;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'base_price'
  ) INTO has_base_price;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'original_price'
  ) INTO has_original_price;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'compare_at_price'
  ) INTO has_compare_at_price;

  RAISE NOTICE 'Current columns - price: %, base_price: %, original_price: %, compare_at_price: %', 
    has_price, has_base_price, has_original_price, has_compare_at_price;

  -- Ensure 'price' column exists (offer/selling price)
  IF NOT has_price THEN
    IF has_base_price THEN
      -- Copy from base_price
      ALTER TABLE products ADD COLUMN price DECIMAL(10,2);
      UPDATE products SET price = base_price WHERE base_price IS NOT NULL;
      ALTER TABLE products ALTER COLUMN price SET NOT NULL;
      ALTER TABLE products ALTER COLUMN price SET DEFAULT 0;
      RAISE NOTICE 'Created price column and copied from base_price';
    ELSE
      -- Create fresh
      ALTER TABLE products ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0;
      RAISE NOTICE 'Created fresh price column';
    END IF;
  ELSE
    -- Price exists, make sure it has data
    IF has_base_price THEN
      UPDATE products SET price = base_price WHERE price IS NULL AND base_price IS NOT NULL;
      RAISE NOTICE 'Updated null price values from base_price';
    END IF;
  END IF;

  -- Ensure 'original_price' column exists (MRP/list price)
  IF NOT has_original_price THEN
    IF has_compare_at_price THEN
      -- Copy from compare_at_price
      ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
      UPDATE products SET original_price = compare_at_price WHERE compare_at_price IS NOT NULL;
      RAISE NOTICE 'Created original_price column and copied from compare_at_price';
    ELSE
      -- Create fresh (nullable - not all products have MRP)
      ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
      RAISE NOTICE 'Created fresh original_price column';
    END IF;
  ELSE
    -- Original_price exists, make sure it has data
    IF has_compare_at_price THEN
      UPDATE products SET original_price = compare_at_price 
      WHERE original_price IS NULL AND compare_at_price IS NOT NULL;
      RAISE NOTICE 'Updated null original_price values from compare_at_price';
    END IF;
  END IF;

  -- Now we can safely drop old columns if they exist
  IF has_base_price AND has_price THEN
    ALTER TABLE products DROP COLUMN IF EXISTS base_price CASCADE;
    RAISE NOTICE 'Dropped base_price column (data migrated to price)';
  END IF;

  IF has_compare_at_price AND has_original_price THEN
    ALTER TABLE products DROP COLUMN IF EXISTS compare_at_price CASCADE;
    RAISE NOTICE 'Dropped compare_at_price column (data migrated to original_price)';
  END IF;
END $$;

-- Step 2: Set any zero or null prices to reasonable defaults for existing products
UPDATE products 
SET price = 999 
WHERE (price IS NULL OR price = 0) AND is_published = true;

-- Step 3: Show final state
DO $$
DECLARE
  product_count INTEGER;
  published_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products;
  SELECT COUNT(*) INTO published_count FROM products WHERE is_published = true;
  
  RAISE NOTICE 'Migration complete! Total products: %, Published: %', product_count, published_count;
  
  -- Show sample data
  RAISE NOTICE 'Sample products:';
  FOR r IN (SELECT id, name, price, original_price, is_published FROM products LIMIT 3) LOOP
    RAISE NOTICE 'ID: %, Name: %, Price: %, Original: %, Published: %', 
      r.id, r.name, r.price, r.original_price, r.is_published;
  END LOOP;
END $$;

-- Step 4: Refresh the schema cache
NOTIFY pgrst, 'reload schema';
