-- Analytics tables for tracking user behavior and product performance

-- Product Views Tracking
CREATE TABLE IF NOT EXISTS product_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  referrer TEXT,
  user_agent TEXT
);

CREATE INDEX idx_product_views_product_id ON product_views(product_id);
CREATE INDEX idx_product_views_viewed_at ON product_views(viewed_at DESC);
CREATE INDEX idx_product_views_session_id ON product_views(session_id);

-- Search Queries Tracking
CREATE TABLE IF NOT EXISTS search_queries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  query TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT,
  results_count INTEGER DEFAULT 0,
  searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_search_queries_query ON search_queries(query);
CREATE INDEX idx_search_queries_searched_at ON search_queries(searched_at DESC);

-- Cart Analytics - Enhanced cart_items tracking
-- This table already exists but let's add analytics columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cart_items' AND column_name = 'added_at') THEN
    ALTER TABLE cart_items ADD COLUMN added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
  END IF;
END $$;

-- Page Views Tracking
CREATE TABLE IF NOT EXISTS page_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  page_path TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  referrer TEXT
);

CREATE INDEX idx_page_views_page_path ON page_views(page_path);
CREATE INDEX idx_page_views_viewed_at ON page_views(viewed_at DESC);

-- Orders table should already exist, but let's ensure it has necessary columns
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'orders') THEN
    CREATE TABLE orders (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
      session_id TEXT,
      total_amount DECIMAL(10,2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    CREATE INDEX idx_orders_user_id ON orders(user_id);
    CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
    CREATE INDEX idx_orders_status ON orders(status);
  END IF;
END $$;

-- Grant permissions
GRANT SELECT, INSERT ON product_views TO authenticated, anon;
GRANT SELECT, INSERT ON search_queries TO authenticated, anon;
GRANT SELECT, INSERT ON page_views TO authenticated, anon;
GRANT SELECT ON orders TO authenticated;
GRANT ALL ON orders TO service_role;

-- Enable RLS
ALTER TABLE product_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow everyone to insert analytics, but only service role to read
CREATE POLICY "Anyone can insert product views" ON product_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can read product views" ON product_views FOR SELECT TO service_role USING (true);

CREATE POLICY "Anyone can insert search queries" ON search_queries FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can read search queries" ON search_queries FOR SELECT TO service_role USING (true);

CREATE POLICY "Anyone can insert page views" ON page_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can read page views" ON page_views FOR SELECT TO service_role USING (true);

-- Create a materialized view for dashboard stats (refreshed periodically)
CREATE MATERIALIZED VIEW IF NOT EXISTS dashboard_stats AS
SELECT
  (SELECT COUNT(*) FROM products WHERE is_published = true) as total_products,
  (SELECT COUNT(*) FROM orders) as total_orders,
  (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status = 'completed') as total_revenue,
  (SELECT COUNT(DISTINCT user_id) FROM orders WHERE user_id IS NOT NULL) as total_customers,
  (SELECT COUNT(*) FROM cart_items) as total_cart_items,
  (SELECT COUNT(*) FROM product_views WHERE viewed_at > NOW() - INTERVAL '30 days') as views_last_30_days,
  (SELECT COUNT(*) FROM search_queries WHERE searched_at > NOW() - INTERVAL '30 days') as searches_last_30_days;

-- Create index on materialized view
CREATE UNIQUE INDEX ON dashboard_stats ((true));

-- Function to refresh dashboard stats
CREATE OR REPLACE FUNCTION refresh_dashboard_stats()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY dashboard_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION refresh_dashboard_stats() TO service_role;
