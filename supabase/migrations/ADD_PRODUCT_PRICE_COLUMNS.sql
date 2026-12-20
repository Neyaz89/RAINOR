-- Add all missing columns to products table

-- Add price column
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'price') THEN
    ALTER TABLE products ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

-- Add original_price column (for showing discounts)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'original_price') THEN
    ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2);
  END IF;
END $$;

-- Add stock column
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'stock') THEN
    ALTER TABLE products ADD COLUMN stock INTEGER NOT NULL DEFAULT 0;
  END IF;
END $$;

-- Add sku column
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'sku') THEN
    ALTER TABLE products ADD COLUMN sku TEXT UNIQUE;
  END IF;
END $$;

-- Add description column
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'description') THEN
    ALTER TABLE products ADD COLUMN description TEXT;
  END IF;
END $$;

-- Add is_published column
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'is_published') THEN
    ALTER TABLE products ADD COLUMN is_published BOOLEAN NOT NULL DEFAULT false;
  END IF;
END $$;

-- Add discount_percentage column (calculated field, optional)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_percentage') THEN
    ALTER TABLE products ADD COLUMN discount_percentage INTEGER;
  END IF;
END $$;

-- Create or replace a function to calculate discount percentage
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

-- Drop trigger if exists and create new one
DROP TRIGGER IF EXISTS update_product_discount ON products;
CREATE TRIGGER update_product_discount
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION calculate_discount_percentage();

-- Add comments for documentation
COMMENT ON COLUMN products.price IS 'Current selling price (offer price) in INR';
COMMENT ON COLUMN products.original_price IS 'Original/MRP price in INR (optional, for showing discounts)';
COMMENT ON COLUMN products.stock IS 'Available quantity in inventory';
COMMENT ON COLUMN products.sku IS 'Stock Keeping Unit - unique product identifier';
COMMENT ON COLUMN products.description IS 'Product description and details';
COMMENT ON COLUMN products.is_published IS 'Whether the product is visible on storefront';
COMMENT ON COLUMN products.discount_percentage IS 'Auto-calculated discount percentage when original_price > price';
