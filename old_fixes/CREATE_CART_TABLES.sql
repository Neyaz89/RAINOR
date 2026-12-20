-- ============================================
-- CREATE CART TABLES AND SET PERMISSIONS
-- ============================================

-- Drop existing tables if they exist
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS carts CASCADE;

-- Create carts table
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT carts_user_or_session CHECK (
        (user_id IS NOT NULL AND session_id IS NULL) OR
        (user_id IS NULL AND session_id IS NOT NULL)
    )
);

-- Create cart_items table
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(cart_id, product_id, variant_id)
);

-- Create indexes for performance
CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_carts_session_id ON carts(session_id);
CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX idx_cart_items_product_id ON cart_items(product_id);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_carts_updated_at
    BEFORE UPDATE ON carts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at
    BEFORE UPDATE ON cart_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions on carts table
GRANT ALL ON carts TO authenticated;
GRANT ALL ON carts TO anon;
GRANT ALL ON carts TO service_role;

-- Grant permissions on cart_items table
GRANT ALL ON cart_items TO authenticated;
GRANT ALL ON cart_items TO anon;
GRANT ALL ON cart_items TO service_role;

-- Enable RLS on carts
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

-- Enable RLS on cart_items
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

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

-- Create RLS policies for carts (anonymous users - session-based)
CREATE POLICY "Anonymous users can view their session cart" ON carts
    FOR SELECT
    TO anon
    USING (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can create session cart" ON carts
    FOR INSERT
    TO anon
    WITH CHECK (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can update their session cart" ON carts
    FOR UPDATE
    TO anon
    USING (session_id IS NOT NULL)
    WITH CHECK (session_id IS NOT NULL);

CREATE POLICY "Anonymous users can delete their session cart" ON carts
    FOR DELETE
    TO anon
    USING (session_id IS NOT NULL);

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
CREATE POLICY "Anonymous users can view session cart items" ON cart_items
    FOR SELECT
    TO anon
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.session_id IS NOT NULL
        )
    );

CREATE POLICY "Anonymous users can create session cart items" ON cart_items
    FOR INSERT
    TO anon
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.session_id IS NOT NULL
        )
    );

CREATE POLICY "Anonymous users can update session cart items" ON cart_items
    FOR UPDATE
    TO anon
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.session_id IS NOT NULL
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.session_id IS NOT NULL
        )
    );

CREATE POLICY "Anonymous users can delete session cart items" ON cart_items
    FOR DELETE
    TO anon
    USING (
        EXISTS (
            SELECT 1 FROM carts
            WHERE carts.id = cart_items.cart_id
            AND carts.session_id IS NOT NULL
        )
    );

-- Verify tables were created
SELECT 
    table_name, 
    table_type
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('carts', 'cart_items')
ORDER BY table_name;

-- Verify permissions
SELECT 
    'carts' as table_name,
    grantee,
    privilege_type
FROM information_schema.table_privileges
WHERE table_name = 'carts'
AND grantee IN ('authenticated', 'anon', 'service_role')
ORDER BY grantee, privilege_type;

SELECT 
    'cart_items' as table_name,
    grantee,
    privilege_type
FROM information_schema.table_privileges
WHERE table_name = 'cart_items'
AND grantee IN ('authenticated', 'anon', 'service_role')
ORDER BY grantee, privilege_type;

-- Success message
DO $$ 
BEGIN 
    RAISE NOTICE '✅ Cart tables created successfully!';
    RAISE NOTICE '✅ Permissions granted!';
    RAISE NOTICE '✅ RLS policies created!';
    RAISE NOTICE '✅ Ready to add items to cart!';
END $$;
