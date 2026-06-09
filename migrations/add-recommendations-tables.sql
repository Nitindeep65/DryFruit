-- ─── RECOMMENDATIONS & USER EVENTS TABLES ─────────────────────────────────────
-- Run this in your Neon SQL Editor

-- User Events table (track browsing, cart, purchase)
CREATE TABLE IF NOT EXISTS user_events (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(255), -- For anonymous users
  event_type VARCHAR(50) NOT NULL, -- 'view', 'add_to_cart', 'purchase', 'wishlist'
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  metadata JSONB, -- Additional context (price, category, etc)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Associations (frequently bought together)
CREATE TABLE IF NOT EXISTS product_associations (
  id SERIAL PRIMARY KEY,
  product_id_a INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_id_b INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  association_type VARCHAR(50) NOT NULL, -- 'frequently_bought_together', 'viewed_together', 'similar'
  score DECIMAL(5,4) DEFAULT 0, -- Association strength (0-1)
  purchase_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id_a, product_id_b, association_type)
);

-- User Recommendations (personalized)
CREATE TABLE IF NOT EXISTS user_recommendations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  recommendation_type VARCHAR(50) NOT NULL, -- 'personalized', 'reorder', 'favorites', 'trending'
  score DECIMAL(5,4) DEFAULT 0,
  reason VARCHAR(255), -- Why this recommendation (for transparency)
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id, recommendation_type)
);

-- Seasonal/Festival Bundles
CREATE TABLE IF NOT EXISTS seasonal_bundles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  festival_tag VARCHAR(100), -- 'diwali', 'ramadan', 'christmas', etc
  product_ids JSONB NOT NULL, -- Array of product IDs in bundle
  discount_percentage INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for recommendations
CREATE INDEX IF NOT EXISTS idx_user_events_user ON user_events(user_id);
CREATE INDEX IF NOT EXISTS idx_user_events_session ON user_events(session_id);
CREATE INDEX IF NOT EXISTS idx_user_events_product ON user_events(product_id);
CREATE INDEX IF NOT EXISTS idx_user_events_type ON user_events(event_type);
CREATE INDEX IF NOT EXISTS idx_user_events_created ON user_events(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_associations_product_a ON product_associations(product_id_a);
CREATE INDEX IF NOT EXISTS idx_associations_product_b ON product_associations(product_id_b);
CREATE INDEX IF NOT EXISTS idx_associations_type ON product_associations(association_type);
CREATE INDEX IF NOT EXISTS idx_associations_score ON product_associations(score DESC);

CREATE INDEX IF NOT EXISTS idx_user_recs_user ON user_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_user_recs_product ON user_recommendations(product_id);
CREATE INDEX IF NOT EXISTS idx_user_recs_type ON user_recommendations(recommendation_type);
CREATE INDEX IF NOT EXISTS idx_user_recs_score ON user_recommendations(score DESC);

CREATE INDEX IF NOT EXISTS idx_seasonal_active ON seasonal_bundles(is_active);
CREATE INDEX IF NOT EXISTS idx_seasonal_festival ON seasonal_bundles(festival_tag);

-- Insert some sample associations for testing (optional)
-- Kashmiri Walnuts + Kashmiri Almonds
INSERT INTO product_associations (product_id_a, product_id_b, association_type, score, purchase_count)
SELECT 
  (SELECT id FROM products WHERE slug = 'kashmiri-walnuts' LIMIT 1),
  (SELECT id FROM products WHERE slug = 'kashmiri-almonds' LIMIT 1),
  'frequently_bought_together', 
  0.85, 
  150
WHERE EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-walnuts')
  AND EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-almonds')
ON CONFLICT (product_id_a, product_id_b, association_type) DO NOTHING;

-- Kashmiri Almonds + Dates
INSERT INTO product_associations (product_id_a, product_id_b, association_type, score, purchase_count)
SELECT 
  (SELECT id FROM products WHERE slug = 'kashmiri-mamra-almonds' LIMIT 1),
  (SELECT id FROM products WHERE slug = 'kashmiri-dates' LIMIT 1),
  'frequently_bought_together', 
  0.72, 
  98
WHERE EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-mamra-almonds')
  AND EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-dates')
ON CONFLICT (product_id_a, product_id_b, association_type) DO NOTHING;

-- Kashmiri Walnuts + Dates  
INSERT INTO product_associations (product_id_a, product_id_b, association_type, score, purchase_count)
SELECT 
  (SELECT id FROM products WHERE slug = 'kashmiri-walnuts' LIMIT 1),
  (SELECT id FROM products WHERE slug = 'kashmiri-dates' LIMIT 1),
  'frequently_bought_together', 
  0.68, 
  85
WHERE EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-walnuts')
  AND EXISTS (SELECT 1 FROM products WHERE slug = 'kashmiri-dates')
ON CONFLICT (product_id_a, product_id_b, association_type) DO NOTHING;

-- Check tables were created
SELECT 
  'user_events' as table_name, 
  COUNT(*) as row_count 
FROM user_events
UNION ALL
SELECT 
  'product_associations', 
  COUNT(*) 
FROM product_associations
UNION ALL
SELECT 
  'user_recommendations', 
  COUNT(*) 
FROM user_recommendations
UNION ALL
SELECT 
  'seasonal_bundles', 
  COUNT(*) 
FROM seasonal_bundles;
