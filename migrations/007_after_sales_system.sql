-- =============================================
-- RAINOR After-Sales Management System
-- Migration: 007_after_sales_system.sql
-- =============================================

-- 1. CREATE ENUMS FOR REQUEST TYPES AND STATUSES
-- =============================================

CREATE TYPE request_type AS ENUM (
  'cancellation',
  'return',
  'replacement'
);

CREATE TYPE request_status AS ENUM (
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'pickup_arranged',
  'product_received',
  'inspection_in_progress',
  'inspection_completed',
  'replacement_processing',
  'replacement_shipped',
  'refund_initiated',
  'refund_processing',
  'refund_completed',
  'refund_failed',
  'completed',
  'cancelled'
);

CREATE TYPE refund_status AS ENUM (
  'pending',
  'initiated',
  'processing',
  'completed',
  'failed',
  'cancelled'
);

CREATE TYPE inspection_result AS ENUM (
  'pending',
  'passed',
  'failed',
  'partial'
);

-- 2. AFTER-SALES CONFIGURATION TABLE
-- =============================================

CREATE TABLE after_sales_config (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default configurations
INSERT INTO after_sales_config (key, value, description) VALUES
('return_window_days', '7', 'Number of days after delivery for return eligibility'),
('cancellation_allowed_statuses', '["pending_payment", "confirmed"]', 'Order statuses where cancellation is allowed'),
('require_evidence_photos', 'true', 'Whether to require photo evidence for returns/replacements'),
('auto_approve_cancellation', 'false', 'Automatically approve cancellation requests'),
('eligible_categories', '[]', 'Categories eligible for returns (empty = all eligible)'),
('excluded_skus', '[]', 'SKUs excluded from returns'),
('shipping_refund_policy', '{"refund_on_return": false, "refund_on_cancellation": true}', 'Shipping fee refund rules'),
('replacement_eligible', 'true', 'Whether replacement is an available resolution');

-- 3. AFTER-SALES REQUESTS TABLE
-- =============================================

CREATE TABLE after_sales_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  request_number VARCHAR(50) UNIQUE NOT NULL,
  request_type request_type NOT NULL,
  
  -- References
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  order_id UUID REFERENCES orders(id) NOT NULL,
  order_item_id UUID REFERENCES order_items(id),
  
  -- Request details
  reason VARCHAR(255) NOT NULL,
  description TEXT,
  evidence_urls TEXT[], -- Array of image URLs
  
  -- Status tracking
  status request_status DEFAULT 'submitted' NOT NULL,
  
  -- Resolution
  resolution_type VARCHAR(50), -- 'refund', 'replacement', 'exchange'
  resolution_notes TEXT,
  admin_notes TEXT, -- Internal only
  
  -- Dates
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  CONSTRAINT unique_active_request UNIQUE NULLS NOT DISTINCT (order_item_id, request_type, status)
);

-- 4. REQUEST STATUS HISTORY TABLE
-- =============================================

CREATE TABLE request_status_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  request_id UUID REFERENCES after_sales_requests(id) ON DELETE CASCADE NOT NULL,
  from_status request_status,
  to_status request_status NOT NULL,
  changed_by UUID REFERENCES profiles(id),
  change_reason TEXT,
  customer_visible_message TEXT,
  internal_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PICKUP DETAILS TABLE
-- =============================================

CREATE TABLE pickup_details (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  request_id UUID REFERENCES after_sales_requests(id) ON DELETE CASCADE UNIQUE NOT NULL,
  
  -- Pickup information
  pickup_scheduled_date DATE,
  pickup_instructions TEXT,
  carrier_name VARCHAR(100),
  pickup_tracking_number VARCHAR(100),
  
  -- Pickup address (from order shipping_address)
  pickup_address JSONB NOT NULL,
  
  -- Status
  pickup_status VARCHAR(50) DEFAULT 'pending', -- pending, scheduled, picked_up, failed
  pickup_attempted_at TIMESTAMPTZ,
  pickup_completed_at TIMESTAMPTZ,
  
  -- Product receipt
  product_received_at TIMESTAMPTZ,
  received_by UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. INSPECTION RECORDS TABLE
-- =============================================

CREATE TABLE inspection_records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  request_id UUID REFERENCES after_sales_requests(id) ON DELETE CASCADE NOT NULL,
  pickup_id UUID REFERENCES pickup_details(id),
  
  -- Inspection details
  inspected_by UUID REFERENCES profiles(id),
  inspection_date TIMESTAMPTZ DEFAULT NOW(),
  inspection_result inspection_result DEFAULT 'pending' NOT NULL,
  
  -- Findings
  condition_notes TEXT,
  damage_found BOOLEAN DEFAULT FALSE,
  original_packaging BOOLEAN,
  all_accessories_present BOOLEAN,
  
  -- Photos
  inspection_photos TEXT[],
  
  -- Decision
  approved_for_refund BOOLEAN,
  approved_for_replacement BOOLEAN,
  restock_approved BOOLEAN,
  restock_location VARCHAR(100),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. REFUNDS TABLE
-- =============================================

CREATE TABLE refunds (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  refund_number VARCHAR(50) UNIQUE NOT NULL,
  
  -- References
  request_id UUID REFERENCES after_sales_requests(id) ON DELETE RESTRICT NOT NULL,
  order_id UUID REFERENCES orders(id) NOT NULL,
  
  -- Refund details
  refund_amount DECIMAL(10, 2) NOT NULL CHECK (refund_amount >= 0),
  refund_method VARCHAR(50) NOT NULL, -- 'original_payment', 'bank_transfer', 'store_credit'
  currency VARCHAR(3) DEFAULT 'INR',
  
  -- Payment gateway references
  original_payment_id VARCHAR(100),
  razorpay_refund_id VARCHAR(100),
  refund_transaction_id VARCHAR(100),
  
  -- Breakdown
  items_refund DECIMAL(10, 2) DEFAULT 0,
  shipping_refund DECIMAL(10, 2) DEFAULT 0,
  tax_refund DECIMAL(10, 2) DEFAULT 0,
  
  -- Status
  status refund_status DEFAULT 'pending' NOT NULL,
  
  -- Processing
  initiated_by UUID REFERENCES profiles(id),
  initiated_at TIMESTAMPTZ,
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  failure_reason TEXT,
  
  -- Idempotency
  idempotency_key VARCHAR(100) UNIQUE,
  
  -- Notes
  admin_notes TEXT,
  customer_notification_sent BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_refund_amount CHECK (refund_amount = items_refund + shipping_refund + tax_refund)
);

-- 8. REPLACEMENT ORDERS TABLE
-- =============================================

CREATE TABLE replacement_orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  
  -- References
  original_request_id UUID REFERENCES after_sales_requests(id) ON DELETE RESTRICT NOT NULL,
  original_order_id UUID REFERENCES orders(id) NOT NULL,
  original_order_item_id UUID REFERENCES order_items(id) NOT NULL,
  
  -- New order
  replacement_order_id UUID REFERENCES orders(id),
  replacement_order_item_id UUID REFERENCES order_items(id),
  
  -- Product details
  product_id UUID REFERENCES products(id) NOT NULL,
  variant_id UUID REFERENCES product_variants(id),
  quantity INT DEFAULT 1,
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, processing, shipped, delivered, failed
  
  -- Stock reservation
  stock_reserved BOOLEAN DEFAULT FALSE,
  stock_reserved_at TIMESTAMPTZ,
  
  -- Shipping
  shipping_address JSONB NOT NULL,
  tracking_number VARCHAR(100),
  carrier_name VARCHAR(100),
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  
  -- Notes
  admin_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ADD DELIVERY TRACKING TO ORDERS TABLE
-- =============================================

ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_confirmed_by VARCHAR(50); -- customer, system, carrier

-- 10. CREATE INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_after_sales_requests_user_id ON after_sales_requests(user_id);
CREATE INDEX idx_after_sales_requests_order_id ON after_sales_requests(order_id);
CREATE INDEX idx_after_sales_requests_status ON after_sales_requests(status);
CREATE INDEX idx_after_sales_requests_type ON after_sales_requests(request_type);
CREATE INDEX idx_after_sales_requests_submitted_at ON after_sales_requests(submitted_at);

CREATE INDEX idx_request_status_history_request_id ON request_status_history(request_id);
CREATE INDEX idx_request_status_history_created_at ON request_status_history(created_at);

CREATE INDEX idx_refunds_request_id ON refunds(request_id);
CREATE INDEX idx_refunds_order_id ON refunds(order_id);
CREATE INDEX idx_refunds_status ON refunds(status);
CREATE INDEX idx_refunds_razorpay_refund_id ON refunds(razorpay_refund_id);

CREATE INDEX idx_replacement_orders_original_request_id ON replacement_orders(original_request_id);
CREATE INDEX idx_replacement_orders_status ON replacement_orders(status);

-- 11. CREATE FUNCTIONS FOR BUSINESS LOGIC
-- =============================================

-- Function to increment stock (for restocking)
CREATE OR REPLACE FUNCTION increment_stock(
  p_variant_id UUID,
  p_quantity INT
)
RETURNS VOID AS $$
BEGIN
  UPDATE product_variants
  SET stock_quantity = stock_quantity + p_quantity,
      updated_at = NOW()
  WHERE id = p_variant_id;
END;
$$ LANGUAGE plpgsql;

-- Function to decrement stock (for reservations)
CREATE OR REPLACE FUNCTION decrement_stock(
  p_variant_id UUID,
  p_quantity INT
)
RETURNS VOID AS $$
DECLARE
  v_current_stock INT;
BEGIN
  -- Get current stock
  SELECT stock_quantity INTO v_current_stock
  FROM product_variants
  WHERE id = p_variant_id;
  
  -- Check if sufficient stock
  IF v_current_stock < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock available';
  END IF;
  
  -- Decrement stock
  UPDATE product_variants
  SET stock_quantity = stock_quantity - p_quantity,
      updated_at = NOW()
  WHERE id = p_variant_id;
END;
$$ LANGUAGE plpgsql;

-- Function to check return eligibility
CREATE OR REPLACE FUNCTION check_return_eligibility(
  p_order_id UUID,
  p_order_item_id UUID DEFAULT NULL
)
RETURNS TABLE (
  eligible BOOLEAN,
  reason TEXT,
  days_remaining INT
) AS $$
DECLARE
  v_delivered_at TIMESTAMPTZ;
  v_return_window INT;
  v_days_since_delivery INT;
  v_order_status VARCHAR;
  v_existing_request_count INT;
BEGIN
  -- Get configuration
  SELECT (value::TEXT)::INT INTO v_return_window 
  FROM after_sales_config 
  WHERE key = 'return_window_days';
  
  -- Get order details
  SELECT o.delivered_at, o.status 
  INTO v_delivered_at, v_order_status
  FROM orders o
  WHERE o.id = p_order_id;
  
  -- Check if order exists
  IF v_delivered_at IS NULL THEN
    RETURN QUERY SELECT FALSE, 'Order not yet delivered', 0;
    RETURN;
  END IF;
  
  -- Calculate days since delivery
  v_days_since_delivery := EXTRACT(DAY FROM NOW() - v_delivered_at)::INT;
  
  -- Check if within return window
  IF v_days_since_delivery > v_return_window THEN
    RETURN QUERY SELECT FALSE, 'Return window expired', 0;
    RETURN;
  END IF;
  
  -- Check for existing active requests
  SELECT COUNT(*) INTO v_existing_request_count
  FROM after_sales_requests
  WHERE order_id = p_order_id
    AND (p_order_item_id IS NULL OR order_item_id = p_order_item_id)
    AND request_type = 'return'
    AND status NOT IN ('rejected', 'completed', 'cancelled');
  
  IF v_existing_request_count > 0 THEN
    RETURN QUERY SELECT FALSE, 'Active return request already exists', (v_return_window - v_days_since_delivery);
    RETURN;
  END IF;
  
  -- Eligible
  RETURN QUERY SELECT TRUE, 'Eligible for return', (v_return_window - v_days_since_delivery);
END;
$$ LANGUAGE plpgsql;

-- Function to generate request number
CREATE OR REPLACE FUNCTION generate_request_number(p_type request_type)
RETURNS VARCHAR AS $$
DECLARE
  v_prefix VARCHAR(3);
  v_count INT;
  v_number VARCHAR(50);
BEGIN
  -- Set prefix based on type
  v_prefix := CASE 
    WHEN p_type = 'cancellation' THEN 'CAN'
    WHEN p_type = 'return' THEN 'RET'
    WHEN p_type = 'replacement' THEN 'REP'
  END;
  
  -- Get count of requests of this type today
  SELECT COUNT(*) INTO v_count
  FROM after_sales_requests
  WHERE request_type = p_type
    AND DATE(created_at) = CURRENT_DATE;
  
  -- Generate number: PREFIX-YYYYMMDD-SEQUENCE
  v_number := v_prefix || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD((v_count + 1)::TEXT, 4, '0');
  
  RETURN v_number;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate refund amount
CREATE OR REPLACE FUNCTION calculate_refund_amount(
  p_order_id UUID,
  p_order_item_ids UUID[] DEFAULT NULL
)
RETURNS TABLE (
  total_refund DECIMAL,
  items_refund DECIMAL,
  shipping_refund DECIMAL,
  tax_refund DECIMAL
) AS $$
DECLARE
  v_order_total DECIMAL;
  v_items_total DECIMAL;
  v_shipping_cost DECIMAL;
  v_tax_amount DECIMAL;
  v_shipping_refund_policy JSONB;
BEGIN
  -- Get order totals
  SELECT o.total_amount, o.shipping_cost, o.tax_amount
  INTO v_order_total, v_shipping_cost, v_tax_amount
  FROM orders o
  WHERE o.id = p_order_id;
  
  -- Get shipping refund policy
  SELECT value INTO v_shipping_refund_policy
  FROM after_sales_config
  WHERE key = 'shipping_refund_policy';
  
  -- Calculate items total
  IF p_order_item_ids IS NULL THEN
    -- Full order refund
    SELECT COALESCE(SUM(total_price), 0) INTO v_items_total
    FROM order_items
    WHERE order_id = p_order_id;
  ELSE
    -- Partial refund for specific items
    SELECT COALESCE(SUM(total_price), 0) INTO v_items_total
    FROM order_items
    WHERE order_id = p_order_id
      AND id = ANY(p_order_item_ids);
  END IF;
  
  -- Calculate shipping refund
  v_shipping_refund := CASE
    WHEN (v_shipping_refund_policy->>'refund_on_return')::BOOLEAN THEN v_shipping_cost
    ELSE 0
  END;
  
  -- Calculate tax refund (proportional)
  v_tax_refund := (v_items_total / v_order_total) * v_tax_amount;
  
  RETURN QUERY SELECT 
    (v_items_total + v_shipping_refund + v_tax_refund)::DECIMAL(10,2),
    v_items_total::DECIMAL(10,2),
    v_shipping_refund::DECIMAL(10,2),
    v_tax_refund::DECIMAL(10,2);
END;
$$ LANGUAGE plpgsql;

-- 12. CREATE TRIGGERS
-- =============================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_after_sales_requests_updated_at
  BEFORE UPDATE ON after_sales_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_refunds_updated_at
  BEFORE UPDATE ON refunds
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_replacement_orders_updated_at
  BEFORE UPDATE ON replacement_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 13. ROW LEVEL SECURITY (RLS)
-- =============================================

ALTER TABLE after_sales_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspection_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE replacement_orders ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "Users can view their own requests"
  ON after_sales_requests FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create requests for their own orders
CREATE POLICY "Users can create requests for their orders"
  ON after_sales_requests FOR INSERT
  WITH CHECK (
    auth.uid() = user_id 
    AND EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = after_sales_requests.order_id 
      AND orders.user_id = auth.uid()
    )
  );

-- Admin full access (create admin role check function first)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if user has admin role in profiles or custom claims
  -- Adjust based on your admin identification logic
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND email IN (
      SELECT unnest(string_to_array(current_setting('app.admin_emails', true), ','))
    )
  );
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin policies
CREATE POLICY "Admins have full access to requests"
  ON after_sales_requests FOR ALL
  USING (is_admin());

CREATE POLICY "Admins have full access to status history"
  ON request_status_history FOR ALL
  USING (is_admin());

-- Similar policies for other tables
CREATE POLICY "Users view own refunds"
  ON refunds FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM after_sales_requests
      WHERE after_sales_requests.id = refunds.request_id
      AND after_sales_requests.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins have full access to refunds"
  ON refunds FOR ALL
  USING (is_admin());

-- 14. GRANT PERMISSIONS
-- =============================================

GRANT SELECT, INSERT, UPDATE ON after_sales_requests TO authenticated;
GRANT SELECT ON request_status_history TO authenticated;
GRANT SELECT ON pickup_details TO authenticated;
GRANT SELECT ON refunds TO authenticated;
GRANT SELECT ON replacement_orders TO authenticated;
GRANT SELECT ON after_sales_config TO authenticated;

-- 15. ADD COMMENTS
-- =============================================

COMMENT ON TABLE after_sales_requests IS 'Main table for cancellation, return, and replacement requests';
COMMENT ON TABLE request_status_history IS 'Audit trail of all status changes for requests';
COMMENT ON TABLE pickup_details IS 'Pickup scheduling and tracking for returns/replacements';
COMMENT ON TABLE inspection_records IS 'Quality inspection records for returned products';
COMMENT ON TABLE refunds IS 'Refund transactions and payment gateway references';
COMMENT ON TABLE replacement_orders IS 'Links original orders to replacement shipments';
COMMENT ON TABLE after_sales_config IS 'Configurable business rules for after-sales policies';

COMMENT ON FUNCTION check_return_eligibility IS 'Validates if an order/item is eligible for return based on delivery date and policies';
COMMENT ON FUNCTION generate_request_number IS 'Generates unique request numbers with prefix and sequence';
COMMENT ON FUNCTION calculate_refund_amount IS 'Calculates total refund including items, shipping, and tax based on policy';

-- =============================================
-- END OF MIGRATION
-- =============================================
