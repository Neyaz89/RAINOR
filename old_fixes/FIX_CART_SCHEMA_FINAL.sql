-- ============================================
-- FIX CART SCHEMA - Add user_id and session_id to cart_items
-- ============================================

-- Add user_id column to cart_items for direct access
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add session_id column to cart_items for anonymous users
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS session_id TEXT;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_session_id ON cart_items(session_id);

-- Drop old RLS policies
DROP POLICY IF EXISTS "Users can view their cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can create cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can update their cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can delete their cart items" ON cart_items;
DROP POLICY IF EXISTS "Anonymous users can view session cart items" ON cart_items;
DROP POLICY IF EXISTS "Anonymous users can create session cart items" ON cart_items;
DROP POLICY IF EXISTS "Anonymous users can update session cart items" ON cart_items;
DROP POLICY IF EXISTS "Anonymous users can delete session cart items" ON cart_items;

-- Create simpler RLS policies for cart_items (authenticated users)
CREATE POLICY "Users can view their cart items" ON cart_items
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can create cart items" ON cart_items
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their cart items" ON cart_items
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their cart items" ON cart_items
    FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());

-- Create RLS policies for cart_items (anonymous users - session-based)
CREATE POLICY "Anonymous users can view session cart items" ON cart_items
    FOR SELECT
    TO anon
    USING (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can create session cart items" ON cart_items
    FOR INSERT
    TO anon
    WITH CHECK (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can update session cart items" ON cart_items
    FOR UPDATE
    TO anon
    USING (session_id IS NOT NULL)
    WITH CHECK (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can delete session cart items" ON cart_items
    FOR DELETE
    TO anon
    USING (session_id IS NOT NULL);

-- Update existing cart_items to link with user_id from carts table
UPDATE cart_items ci
SET user_id = c.user_id,
    session_id = c.session_id
FROM carts c
WHERE ci.cart_id = c.id
AND ci.user_id IS NULL
AND ci.session_id IS NULL;

-- Verify schema
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns
WHERE table_name = 'cart_items'
AND column_name IN ('id', 'cart_id', 'product_id', 'variant_id', 'quantity', 'user_id', 'session_id', 'price')
ORDER BY ordinal_position;

-- Success message
DO $$ 
BEGIN 
    RAISE NOTICE '✅ Cart schema updated successfully!';
    RAISE NOTICE '✅ Added user_id and session_id to cart_items!';
    RAISE NOTICE '✅ Updated RLS policies!';
    RAISE NOTICE '✅ Cart functionality should work now!';
END $$;
