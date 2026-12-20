-- RAINOR E-commerce Platform
-- Migration 004: Reviews, Warranty, and Support
-- Description: Create customer service tables for reviews, warranty claims, and support tickets

-- ============================================================================
-- PRODUCT REVIEWS
-- ============================================================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  
  is_verified_purchase BOOLEAN DEFAULT false NOT NULL,
  is_approved BOOLEAN DEFAULT false NOT NULL,
  helpful_count INTEGER DEFAULT 0 NOT NULL CHECK (helpful_count >= 0),
  
  admin_response TEXT,
  responded_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT unique_user_product_review UNIQUE (user_id, product_id, order_id)
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_order_id ON reviews(order_id);
CREATE INDEX idx_reviews_is_approved ON reviews(is_approved) WHERE is_approved = true;
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- Review helpful votes
CREATE TABLE review_helpful_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT unique_review_vote UNIQUE (review_id, user_id)
);

CREATE INDEX idx_review_helpful_votes_review_id ON review_helpful_votes(review_id);
CREATE INDEX idx_review_helpful_votes_user_id ON review_helpful_votes(user_id);

-- ============================================================================
-- WARRANTY CLAIMS
-- ============================================================================

CREATE TABLE warranty_claims (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT NOT NULL,
  
  claim_number TEXT NOT NULL UNIQUE,
  status warranty_status DEFAULT 'submitted' NOT NULL,
  
  -- Claim details
  issue_description TEXT NOT NULL,
  purchase_date DATE,
  invoice_url TEXT,
  product_images TEXT[], -- Array of image URLs
  
  -- Product information snapshot
  product_name TEXT NOT NULL,
  product_sku TEXT NOT NULL,
  
  -- Resolution
  resolution_type TEXT CHECK (resolution_type IN ('replacement', 'repair', 'refund', 'rejected')),
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  
  -- Tracking
  replacement_tracking_number TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_warranty_claims_user_id ON warranty_claims(user_id);
CREATE INDEX idx_warranty_claims_order_id ON warranty_claims(order_id);
CREATE INDEX idx_warranty_claims_product_id ON warranty_claims(product_id);
CREATE INDEX idx_warranty_claims_claim_number ON warranty_claims(claim_number);
CREATE INDEX idx_warranty_claims_status ON warranty_claims(status);
CREATE INDEX idx_warranty_claims_created_at ON warranty_claims(created_at DESC);

-- Warranty claim status history
CREATE TABLE warranty_claim_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  claim_id UUID REFERENCES warranty_claims(id) ON DELETE CASCADE NOT NULL,
  status warranty_status NOT NULL,
  notes TEXT,
  updated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_warranty_claim_history_claim_id ON warranty_claim_history(claim_id);

-- ============================================================================
-- SUPPORT TICKETS
-- ============================================================================

CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  
  ticket_number TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'open' NOT NULL CHECK (status IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
  priority TEXT DEFAULT 'normal' NOT NULL CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  
  -- Contact details (for guest users)
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Assignment
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ,
  
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX idx_support_tickets_order_id ON support_tickets(order_id);
CREATE INDEX idx_support_tickets_ticket_number ON support_tickets(ticket_number);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
CREATE INDEX idx_support_tickets_assigned_to ON support_tickets(assigned_to);
CREATE INDEX idx_support_tickets_created_at ON support_tickets(created_at DESC);

-- Support ticket messages
CREATE TABLE support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id UUID REFERENCES support_tickets(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'admin')),
  message TEXT NOT NULL,
  attachments TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_support_ticket_messages_ticket_id ON support_ticket_messages(ticket_id);
CREATE INDEX idx_support_ticket_messages_created_at ON support_ticket_messages(created_at);

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================================================
-- STORE SETTINGS
-- ============================================================================

CREATE TABLE store_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Insert default settings
INSERT INTO store_settings (key, value, description) VALUES
  ('site_name', '"RAINOR"', 'Store name'),
  ('site_tagline', '"Redefining Performance"', 'Store tagline'),
  ('contact_email', '"info@rainor.com"', 'Contact email address'),
  ('contact_phone', '""', 'Contact phone number'),
  ('support_email', '"support@rainor.com"', 'Support email address'),
  ('shipping_cost', '0', 'Flat shipping cost in INR'),
  ('free_shipping_threshold', '999', 'Minimum order value for free shipping'),
  ('tax_rate', '0', 'Tax rate percentage'),
  ('currency', '"INR"', 'Store currency'),
  ('default_warranty_period', '12', 'Default warranty period in months'),
  ('social_links', '{"facebook": "", "instagram": "", "twitter": "", "youtube": ""}', 'Social media links');

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_helpful_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE warranty_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE warranty_claim_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- Reviews policies
CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Users can view their own reviews"
  ON reviews FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create reviews for their purchases"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own unapproved reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = user_id AND is_approved = false);

CREATE POLICY "Admins can manage all reviews"
  ON reviews FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Review helpful votes policies
CREATE POLICY "Users can manage their own helpful votes"
  ON review_helpful_votes FOR ALL
  USING (auth.uid() = user_id);

-- Warranty claims policies
CREATE POLICY "Users can view their own warranty claims"
  ON warranty_claims FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create warranty claims"
  ON warranty_claims FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all warranty claims"
  ON warranty_claims FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage warranty claims"
  ON warranty_claims FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Warranty claim history policies
CREATE POLICY "Users can view their claim history"
  ON warranty_claim_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM warranty_claims
      WHERE warranty_claims.id = warranty_claim_history.claim_id
      AND warranty_claims.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all claim history"
  ON warranty_claim_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Support tickets policies
CREATE POLICY "Users can view their own support tickets"
  ON support_tickets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create support tickets"
  ON support_tickets FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all support tickets"
  ON support_tickets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage support tickets"
  ON support_tickets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Support ticket messages policies
CREATE POLICY "Users can view messages for their tickets"
  ON support_ticket_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM support_tickets
      WHERE support_tickets.id = support_ticket_messages.ticket_id
      AND support_tickets.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all ticket messages"
  ON support_ticket_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can create ticket messages"
  ON support_ticket_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Store settings policies
CREATE POLICY "Anyone can view store settings"
  ON store_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage store settings"
  ON store_settings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_warranty_claims_updated_at
  BEFORE UPDATE ON warranty_claims
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at
  BEFORE UPDATE ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_store_settings_updated_at
  BEFORE UPDATE ON store_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment review helpful count
CREATE OR REPLACE FUNCTION increment_review_helpful_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE reviews
  SET helpful_count = helpful_count + 1
  WHERE id = NEW.review_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER increment_review_helpful_count_trigger
  AFTER INSERT ON review_helpful_votes
  FOR EACH ROW
  EXECUTE FUNCTION increment_review_helpful_count();

-- Function to track warranty claim status changes
CREATE OR REPLACE FUNCTION track_warranty_claim_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO warranty_claim_history (claim_id, status, notes, updated_by)
    VALUES (NEW.id, NEW.status, NEW.resolution_notes, auth.uid());
    
    IF NEW.status = 'approved' OR NEW.status = 'completed' THEN
      NEW.resolved_at = NOW();
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER track_warranty_claim_status_change_trigger
  BEFORE UPDATE ON warranty_claims
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION track_warranty_claim_status_change();

-- Function to verify purchase for review
CREATE OR REPLACE FUNCTION verify_review_purchase()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_id IS NOT NULL THEN
    NEW.is_verified_purchase = EXISTS (
      SELECT 1 FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE oi.order_id = NEW.order_id
        AND oi.product_id = NEW.product_id
        AND o.user_id = NEW.user_id
        AND o.payment_status = 'completed'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER verify_review_purchase_trigger
  BEFORE INSERT ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION verify_review_purchase();

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to get product average rating
CREATE OR REPLACE FUNCTION get_product_avg_rating(product_id_param UUID)
RETURNS TABLE (
  average_rating DECIMAL,
  review_count BIGINT,
  rating_distribution JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ROUND(AVG(rating)::DECIMAL, 1) as average_rating,
    COUNT(*)::BIGINT as review_count,
    jsonb_object_agg(
      rating,
      count
    ) as rating_distribution
  FROM (
    SELECT
      r.rating,
      COUNT(*)::INTEGER as count
    FROM reviews r
    WHERE r.product_id = product_id_param
      AND r.is_approved = true
    GROUP BY r.rating
  ) subquery;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE reviews IS 'Product reviews and ratings';
COMMENT ON TABLE review_helpful_votes IS 'Helpful votes on reviews';
COMMENT ON TABLE warranty_claims IS 'Warranty and replacement claims';
COMMENT ON TABLE warranty_claim_history IS 'History of warranty claim status changes';
COMMENT ON TABLE support_tickets IS 'Customer support tickets';
COMMENT ON TABLE support_ticket_messages IS 'Messages within support tickets';
COMMENT ON TABLE notifications IS 'User notifications';
COMMENT ON TABLE store_settings IS 'Global store configuration';
