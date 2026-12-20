-- ============================================
-- FIX CART AND CART_ITEMS PERMISSIONS
-- ============================================

-- Grant permissions on carts table
GRANT ALL ON carts TO authenticated;
GRANT ALL ON carts TO anon;
GRANT ALL ON carts TO service_role;

-- Grant permissions on cart_items table
GRANT ALL ON cart_items TO authenticated;
GRANT ALL ON cart_items TO anon;
GRANT ALL ON cart_items TO service_role;

-- Grant sequence permissions for cart_items (if exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'cart_items_id_seq') THEN
        GRANT USAGE, SELECT ON SEQUENCE cart_items_id_seq TO authenticated;
        GRANT USAGE, SELECT ON SEQUENCE cart_items_id_seq TO anon;
        GRANT USAGE, SELECT ON SEQUENCE cart_items_id_seq TO service_role;
    END IF;
END $$;

-- Grant sequence permissions for carts (if exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'carts_id_seq') THEN
        GRANT USAGE, SELECT ON SEQUENCE carts_id_seq TO authenticated;
        GRANT USAGE, SELECT ON SEQUENCE carts_id_seq TO anon;
        GRANT USAGE, SELECT ON SEQUENCE carts_id_seq TO service_role;
    END IF;
END $$;

-- Enable RLS on carts
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

-- Enable RLS on cart_items
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own cart" ON carts;
DROP POLICY IF EXISTS "Users can create their own cart" ON carts;
DROP POLICY IF EXISTS "Users can update their own cart" ON carts;
DROP POLICY IF EXISTS "Users can delete their own cart" ON carts;
DROP POLICY IF EXISTS "Anonymous users can manage carts" ON carts;

DROP POLICY IF EXISTS "Users can view their cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can create cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can update their cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can delete their cart items" ON cart_items;
DROP POLICY IF EXISTS "Anonymous users can manage cart items" ON cart_items;

-- Create RLS policies for carts (authenticated users)
CREATE POLICY "Users can view their own cart" ON carts
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can create their own cart" ON carts
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own cart" ON carts
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own cart" ON carts
    FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());

-- Create RLS policies for carts (anonymous users)
CREATE POLICY "Anonymous users can manage carts" ON carts
    FOR ALL
    TO anon
    USING (true)
    WITH CHECK (true);

-- Create RLS policies for cart_items (authenticated users)
CREATE POLICY "Users can view their cart items" ON cart_items
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create cart items" ON cart_items
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their cart items" ON cart_items
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their cart items" ON cart_items
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.user_id = auth.uid()
        )
    );

-- Create RLS policies for cart_items (anonymous users)
CREATE POLICY "Anonymous users can manage cart items" ON cart_items
    FOR ALL
    TO anon
    USING (true)
    WITH CHECK (true);

-- Verify permissions
SELECT 
    'carts' as table_name,
    grantee,
    privilege_type
FROM information_schema.table_privileges
WHERE table_name = 'carts'
ORDER BY grantee, privilege_type;

SELECT 
    'cart_items' as table_name,
    grantee,
    privilege_type
FROM information_schema.table_privileges
WHERE table_name = 'cart_items'
ORDER BY grantee, privilege_type;

-- Success message
DO $$ 
BEGIN 
    RAISE NOTICE 'Cart permissions fixed successfully!';
END $$;
