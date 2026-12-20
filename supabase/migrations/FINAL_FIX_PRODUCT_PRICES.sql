-- COMPREHENSIVE FIX: Consolidate all product price columns to use price and original_price only

-- Step 1: Ensure price column exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    ALTER TABLE products ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0;
    RAISE NOTICE 'Created price column';
  END IF;
END $$;

-- Step 2: Ensure original_price column exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
    RAISE NOTICE 'Created original_price column';
  END IF;
END $$;

-- Step 3: Copy base_price to price if base_price exists and price is 0/null
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') THEN
    UPDATE products 
    SET price = base_price 
    WHERE (price IS NULL OR price = 0) AND base_price IS NOT NULL AND base_price > 0;
    RAISE NOTICE 'Copied base_price to price';
  END IF;
END $$;

-- Step 4: Copy compare_at_price to original_price if compare_at_price exists
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') THEN
    UPDATE products 
    SET original_price = compare_at_price 
    WHERE original_price IS NULL AND compare_at_price IS NOT NULL AND compare_at_price > 0;
    RAISE NOTICE 'Copied compare_at_price to original_price';
  END IF;
END $$;

-- Step 5: Drop old columns if they exist
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'base_price') THEN
    ALTER TABLE products DROP COLUMN base_price;
    RAISE NOTICE 'Dropped base_price column';
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'compare_at_price') THEN
    ALTER TABLE products DROP COLUMN compare_at_price;
    RAISE NOTICE 'Dropped compare_at_price column';
  END IF;
END $$;

-- Step 6: Ensure discount_percentage column exists and has trigger
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_percentage') THEN
    ALTER TABLE products ADD COLUMN discount_percentage INTEGER;
  END IF;
END $$;

-- Step 7: Create/Update discount calculation function
CREATE OR REPLACE FUNCTION calculate_discount_percentage()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.original_price IS NOT NULL AND NEW.original_price > 0 AND NEW.price < NEW.original_price THEN
    NEW.discount_percentage := ROUND(((NEW.original_price - NEW.price) / NEW.original_price * 100)::numeric);
  ELSE
    NEW.discount_percentage := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 8: Recreate trigger
DROP TRIGGER IF EXISTS update_product_discount ON products;
CREATE TRIGGER update_product_discount
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION calculate_discount_percentage();

-- Step 9: Update existing products to calculate discount
UPDATE products 
SET discount_percentage = ROUND(((original_price - price) / original_price * 100)::numeric)
WHERE original_price IS NOT NULL AND original_price > 0 AND price < original_price;

-- Step 10: Set discount_percentage to NULL where not applicable
UPDATE products 
SET discount_percentage = NULL
WHERE original_price IS NULL OR original_price <= price;

-- Final: Show results
SELECT 
  'Products table fixed!' as status,
  COUNT(*) as total_products,
  COUNT(CASE WHEN price > 0 THEN 1 END) as products_with_price,
  COUNT(CASE WHEN original_price > 0 THEN 1 END) as products_with_original_price,
  COUNT(CASE WHEN discount_percentage > 0 THEN 1 END) as products_with_discount
FROM products;

-- Show sample data
SELECT id, name, price, original_price, discount_percentage
FROM products
LIMIT 10;
