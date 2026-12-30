-- ValleyNuts PostgreSQL Schema
-- Run this in your Neon SQL Editor

-- Drop existing tables (clean slate)
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS product_variants CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop enums
DROP TYPE IF EXISTS product_category CASCADE;
DROP TYPE IF EXISTS order_status CASCADE;
DROP TYPE IF EXISTS payment_status CASCADE;

-- Create enums
CREATE TYPE product_category AS ENUM (
  'nuts', 
  'dried-fruits', 
  'seeds', 
  'mixes', 
  'nut-butters', 
  'gift-boxes'
);

CREATE TYPE order_status AS ENUM (
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'completed',
  'failed',
  'refunded'
);

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  name VARCHAR(255),
  address_line1 VARCHAR(255),
  address_line2 VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(20),
  country VARCHAR(100) DEFAULT 'India',
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  short_description TEXT,
  description TEXT,
  category product_category NOT NULL,
  origin VARCHAR(100),
  images JSONB DEFAULT '[]',
  is_bestseller BOOLEAN DEFAULT FALSE,
  is_new BOOLEAN DEFAULT FALSE,
  in_stock BOOLEAN DEFAULT TRUE,
  nutrition_facts JSONB,
  ingredients JSONB,
  allergens JSONB,
  certifications JSONB,
  goals JSONB,
  rating DECIMAL(2,1) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  tags JSONB,
  pairs_with JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Variants table
CREATE TABLE product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(100) NOT NULL UNIQUE,
  weight INTEGER NOT NULL,
  weight_unit VARCHAR(10) DEFAULT 'g',
  grade VARCHAR(50),
  price INTEGER NOT NULL, -- in paise
  compare_at_price INTEGER,
  in_stock BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id),
  guest_email VARCHAR(255),
  guest_phone VARCHAR(20),
  guest_name VARCHAR(255),
  shipping_address JSONB NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping_cost INTEGER DEFAULT 0,
  discount_amount INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  payment_status payment_status DEFAULT 'pending',
  order_status order_status DEFAULT 'pending',
  payment_method VARCHAR(50),
  razorpay_order_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  tracking_number VARCHAR(100),
  courier_name VARCHAR(100),
  customer_note TEXT,
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items table
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  variant_id INTEGER REFERENCES product_variants(id),
  product_name VARCHAR(255) NOT NULL,
  product_slug VARCHAR(255) NOT NULL,
  variant_details JSONB,
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cart Items table (for persistent cart)
CREATE TABLE cart_items (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(255),
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  order_id INTEGER REFERENCES orders(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255),
  content TEXT,
  is_verified_purchase BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT FALSE,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_bestseller ON products(is_bestseller);
CREATE INDEX idx_products_new ON products(is_new);
CREATE INDEX idx_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_variants_sku ON product_variants(sku);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(order_status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_cart_user_id ON cart_items(user_id);
CREATE INDEX idx_cart_session_id ON cart_items(session_id);

-- Seed some sample data
INSERT INTO products (slug, name, short_description, description, category, origin, images, is_bestseller, is_new, in_stock, nutrition_facts, ingredients, allergens, tags, rating, review_count) VALUES
('kashmiri-walnuts', 'Kashmiri Walnuts (Akhrot)', 'Light walnut kernels from Kulgam and Shopian, mild and buttery.', 'The kernels are light in colour with a mild, buttery taste. Eat them plain, with dates, in chutney or baked into bread. Walnuts are rich in oil, so keep them in a closed jar in the fridge once the pack is open.', 'nuts', 'Kulgam & Shopian, Kashmir', '["/products/walnuts.jpg"]', true, false, true, '{"servingSize": "30g", "calories": 196, "protein": 5, "fats": 20, "carbs": 4, "fiber": 2}', '["Kashmiri Walnuts"]', '["Tree Nuts"]', '["akhrot", "kernels", "kashmiri", "baking"]', '0', 0);

INSERT INTO product_variants (product_id, sku, weight, weight_unit, grade, price, compare_at_price, in_stock) VALUES
(1, 'WAL-250-P', 250, 'g', 'Premium', 39900, 49900, true),
(1, 'WAL-500-P', 500, 'g', 'Premium', 74900, 89900, true),
(1, 'WAL-1000-P', 1000, 'g', 'Premium', 139900, 169900, true);

-- ─── CMS CONTENT TABLES ─────────────────────────────────────────────────────

-- Hero Content Table
CREATE TABLE hero_content (
  id SERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL UNIQUE,
  headline VARCHAR(255) NOT NULL,
  subheadline TEXT,
  cta_text VARCHAR(100),
  cta_link VARCHAR(255),
  secondary_cta_text VARCHAR(100),
  secondary_cta_link VARCHAR(255),
  image_url VARCHAR(500),
  badge_text VARCHAR(100),
  showcase JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stats Table
CREATE TABLE stats (
  id SERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL UNIQUE,
  value VARCHAR(50) NOT NULL,
  label VARCHAR(100) NOT NULL,
  suffix VARCHAR(10),
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Features Table
CREATE TABLE features (
  id SERIAL PRIMARY KEY,
  icon VARCHAR(50) NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  section VARCHAR(50) DEFAULT 'hero',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trust Badges Table
CREATE TABLE trust_badges (
  id SERIAL PRIMARY KEY,
  icon VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quality Content Table
CREATE TABLE quality_content (
  id SERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL UNIQUE,
  eyebrow VARCHAR(100),
  headline VARCHAR(255) NOT NULL,
  subheadline TEXT,
  cta_text VARCHAR(100),
  cta_link VARCHAR(255),
  steps JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quality Stats Table
CREATE TABLE quality_stats (
  id SERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL UNIQUE,
  value VARCHAR(20) NOT NULL,
  label VARCHAR(100) NOT NULL,
  sub VARCHAR(100),
  icon VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  is_highlighted BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CTA Content Table
CREATE TABLE cta_content (
  id SERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL UNIQUE,
  eyebrow VARCHAR(100),
  headline VARCHAR(255) NOT NULL,
  subheadline TEXT,
  cta_text VARCHAR(100),
  cta_link VARCHAR(255),
  secondary_cta_text VARCHAR(100),
  secondary_cta_link VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for CMS tables
CREATE INDEX idx_hero_active ON hero_content(is_active);
CREATE INDEX idx_stats_active ON stats(is_active);
CREATE INDEX idx_stats_order ON stats(sort_order);
CREATE INDEX idx_features_section ON features(section);
CREATE INDEX idx_features_active ON features(is_active);
CREATE INDEX idx_trust_badges_active ON trust_badges(is_active);

-- ─── SEED CMS CONTENT ─────────────────────────────────────────────────────────

-- Hero Content
INSERT INTO hero_content (key, headline, subheadline, cta_text, cta_link, secondary_cta_text, secondary_cta_link, badge_text) VALUES
('main', 'Premium Dry Fruits From Kashmir', 'Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.', 'Shop Now', '/shop', 'Our Story', '/why-us', 'FSSAI Certified'),
('mobile', 'Kashmir''s Best Dry Fruits', 'Premium quality. Honest prices.', 'Shop Now', '/shop', NULL, NULL, '4.8 ★ Rating');

-- Hero Stats
INSERT INTO stats (key, value, label, suffix, sort_order) VALUES
('customers', '50K+', 'Happy customers', '+', 1),
('rating', '4.8', 'Average rating', '★', 2),
('products', '100%', 'Natural & certified', '', 3);

-- Hero Features/Trust Badges
INSERT INTO features (icon, title, description, section, sort_order) VALUES
('🚚', 'Free Shipping', 'Free shipping on orders above ₹499', 'hero', 1),
('🔬', 'Lab Tested', 'Every batch tested for purity', 'hero', 2),
('🌿', 'No Preservatives', '100% natural, no additives', 'hero', 3),
('📦', 'Fast Delivery', 'Delivered in 3–5 days', 'hero', 4);

-- Trust Badges (Certifications)
INSERT INTO trust_badges (icon, name, description, sort_order) VALUES
('🏛️', 'FSSAI', 'Food Safety Authority', 1),
('📋', 'ISO 22000', 'Food Safety Management', 2),
('🔬', 'HACCP', 'Hazard Analysis Certified', 3),
('🏭', 'GMP', 'Good Manufacturing Practice', 4);

-- Quality Section Content
INSERT INTO quality_content (key, eyebrow, headline, subheadline, cta_text, cta_link, steps) VALUES
('main', 'Certified Quality', 'Every Batch Tested. Every Standard Met.', 'We source directly from Kashmiri farms and run every batch through independent third-party labs before it ships. Not once. Every. Single. Time.', 'See Our Quality Process', '/why-us', 
'[{"step": "01", "label": "Hand-harvested at peak quality"}, {"step": "02", "label": "Farm-level quality inspection"}, {"step": "03", "label": "Independent lab testing for pesticides & heavy metals"}, {"step": "04", "label": "FSSAI compliance check before dispatch"}]');

-- Quality Stats
INSERT INTO quality_stats (key, value, label, sub, icon, is_highlighted, sort_order) VALUES
('process', '6-Step', 'Quality Process', 'Farm to your doorstep', '✅', true, 1),
('lab', '100%', 'Lab Tested', 'Every single batch', '🔬', false, 2),
('regions', '5+', 'Sourcing Regions', 'Across Kashmir & Ladakh', '🗺️', false, 3),
('preservatives', 'Zero', 'Preservatives', 'Always 100% natural', '🌿', false, 4);

-- CTA Section Content
INSERT INTO cta_content (key, eyebrow, headline, subheadline, cta_text, cta_link, secondary_cta_text, secondary_cta_link) VALUES
('main', 'Start Today', 'Your Daily Dose of Kashmir''s Best', 'Premium, lab-tested dry fruits delivered to your door. No middlemen, no markups — just honest nutrition at honest prices.', 'Shop Now', '/shop', '🎁 Gift Someone', '/gifting');

-- ─── RECOMMENDATIONS & USER EVENTS TABLES ─────────────────────────────────────

-- User Events table (track browsing, cart, purchase)
CREATE TABLE user_events (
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
CREATE TABLE product_associations (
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
CREATE TABLE user_recommendations (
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
CREATE TABLE seasonal_bundles (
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
CREATE INDEX idx_user_events_user ON user_events(user_id);
CREATE INDEX idx_user_events_session ON user_events(session_id);
CREATE INDEX idx_user_events_product ON user_events(product_id);
CREATE INDEX idx_user_events_type ON user_events(event_type);
CREATE INDEX idx_user_events_created ON user_events(created_at DESC);

CREATE INDEX idx_associations_product_a ON product_associations(product_id_a);
CREATE INDEX idx_associations_product_b ON product_associations(product_id_b);
CREATE INDEX idx_associations_type ON product_associations(association_type);
CREATE INDEX idx_associations_score ON product_associations(score DESC);

CREATE INDEX idx_user_recs_user ON user_recommendations(user_id);
CREATE INDEX idx_user_recs_product ON user_recommendations(product_id);
CREATE INDEX idx_user_recs_type ON user_recommendations(recommendation_type);
CREATE INDEX idx_user_recs_score ON user_recommendations(score DESC);

CREATE INDEX idx_seasonal_active ON seasonal_bundles(is_active);
CREATE INDEX idx_seasonal_festival ON seasonal_bundles(festival_tag);
