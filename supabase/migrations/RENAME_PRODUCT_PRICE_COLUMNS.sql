-- Rename product price columns to be consistent: base_price -> price, compare_at_price -> original_price

-- Step 1: If price doesn't exist but base_price does, rename it
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') 
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    ALTER TABLE products RENAME COLUMN base_price TO price;
  END IF;
END $$;

-- Step 2: If original_price doesn't exist but compare_at_price does, rename it
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') 
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    ALTER TABLE products RENAME COLUMN compare_at_price TO original_price;
  END IF;
END $$;

-- Step 3: If BOTH exist, copy base_price to price and drop base_price
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') 
     AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    -- Update price with base_price values where price is 0 or null
    UPDATE products SET price = base_price WHERE price IS NULL OR price = 0;
    -- Drop base_price column
    ALTER TABLE products DROP COLUMN base_price;
  END IF;
END $$;

-- Step 4: If BOTH compare_at_price and original_price exist, merge and drop compare_at_price
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') 
     AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    -- Update original_price with compare_at_price values where original_price is null
    UPDATE products SET original_price = compare_at_price WHERE original_price IS NULL;
    -- Drop compare_at_price column
    ALTER TABLE products DROP COLUMN compare_at_price;
  END IF;
END $$;

-- Ensure columns have correct types
ALTER TABLE products ALTER COLUMN price TYPE DECIMAL(10,2);
ALTER TABLE products ALTER COLUMN original_price TYPE DECIMAL(10,2);

-- Update comments
COMMENT ON COLUMN products.price IS 'Current selling price (offer price) in INR - managed from admin dashboard';
COMMENT ON COLUMN products.original_price IS 'Original/MRP price in INR (optional, for showing discounts) - managed from admin dashboard';
