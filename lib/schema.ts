import { 
  pgTable, 
  serial, 
  varchar, 
  text, 
  integer, 
  boolean, 
  timestamp, 
  json,
  jsonb,
  decimal,
  date,
  primaryKey,
  pgEnum
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const productCategoryEnum = pgEnum('product_category', [
  'nuts', 
  'dried-fruits', 
  'seeds', 
  'mixes', 
  'nut-butters', 
  'gift-boxes'
]);

export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
]);

export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'completed',
  'failed',
  'refunded'
]);

// Products table
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  shortDescription: text('short_description'),
  description: text('description'),
  category: productCategoryEnum('category').notNull(),
  origin: varchar('origin', { length: 100 }),
  images: json('images').$type<string[]>(),
  
  // Product flags
  isBestseller: boolean('is_bestseller').default(false),
  isNew: boolean('is_new').default(false),
  inStock: boolean('in_stock').default(true),
  
  // Nutrition & details
  nutritionFacts: json('nutrition_facts').$type<{
    servingSize: string;
    calories: number;
    protein: number;
    fats: number;
    carbs: number;
    fiber: number;
  }>(),
  ingredients: json('ingredients').$type<string[]>(),
  allergens: json('allergens').$type<string[]>(),
  certifications: json('certifications').$type<string[]>(),
  goals: json('goals').$type<string[]>(), // health goals tags
  
  // Ratings
  rating: decimal('rating', { precision: 2, scale: 1 }).default('0'),
  reviewCount: integer('review_count').default(0),
  tags: json('tags').$type<string[]>(),
  pairsWith: json('pairs_with').$type<string[]>(), // related product slugs
  
  // Metadata
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Product Variants (different weights/grades)
export const productVariants = pgTable('product_variants', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  sku: varchar('sku', { length: 100 }).notNull().unique(),
  weight: integer('weight').notNull(), // in grams
  weightUnit: varchar('weight_unit', { length: 10 }).default('g'),
  grade: varchar('grade', { length: 50 }), // premium, standard, etc.
  price: integer('price').notNull(), // in paise (divide by 100 for rupees)
  compareAtPrice: integer('compare_at_price'), // original price for discounts
  inStock: boolean('in_stock').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define relations
export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));
// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }),
  name: varchar('name', { length: 255 }),
  
  // Address info (can be extended to separate addresses table)
  addressLine1: varchar('address_line1', { length: 255 }),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  pincode: varchar('pincode', { length: 20 }),
  country: varchar('country', { length: 100 }).default('India'),
  
  // Metadata
  isAdmin: boolean('is_admin').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Orders table
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: varchar('order_number', { length: 50 }).notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  
  // Guest checkout info
  guestEmail: varchar('guest_email', { length: 255 }),
  guestPhone: varchar('guest_phone', { length: 20 }),
  guestName: varchar('guest_name', { length: 255 }),
  
  // Shipping address
  shippingAddress: json('shipping_address').$type<{
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  }>().notNull(),
  
  // Order totals
  subtotal: integer('subtotal').notNull(), // in paise
  shippingCost: integer('shipping_cost').default(0),
  discountAmount: integer('discount_amount').default(0),
  total: integer('total').notNull(), // in paise
  
  // Payment & status
  paymentStatus: paymentStatusEnum('payment_status').default('pending'),
  orderStatus: orderStatusEnum('order_status').default('pending'),
  paymentMethod: varchar('payment_method', { length: 50 }),
  razorpayOrderId: varchar('razorpay_order_id', { length: 255 }),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 255 }),
  
  // Tracking
  trackingNumber: varchar('tracking_number', { length: 100 }),
  courierName: varchar('courier_name', { length: 100 }),
  
  // Notes
  customerNote: text('customer_note'),
  adminNote: text('admin_note'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Order Items table
export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id').references(() => products.id),
  variantId: integer('variant_id').references(() => productVariants.id),
  
  // Snapshot of product at time of order
  productName: varchar('product_name', { length: 255 }).notNull(),
  productSlug: varchar('product_slug', { length: 255 }).notNull(),
  variantDetails: json('variant_details').$type<{
    weight: number;
    weightUnit: string;
    grade?: string;
  }>(),
  quantity: integer('quantity').notNull(),
  price: integer('price').notNull(), // price per unit in paise
  total: integer('total').notNull(), // price * quantity in paise
  
  createdAt: timestamp('created_at').defaultNow(),
});

// Cart items (for persistent cart across devices)
export const cartItems = pgTable('cart_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  sessionId: varchar('session_id', { length: 255 }), // for guest carts
  
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  variantId: integer('variant_id').references(() => productVariants.id),
  quantity: integer('quantity').notNull().default(1),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Reviews table
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  userId: integer('user_id').references(() => users.id),
  orderId: integer('order_id').references(() => orders.id), // verify purchase
  
  // Review content
  rating: integer('rating').notNull(), // 1-5
  title: varchar('title', { length: 255 }),
  content: text('content'),
  
  // Metadata
  isVerifiedPurchase: boolean('is_verified_purchase').default(false),
  isApproved: boolean('is_approved').default(false), // moderation
  helpfulCount: integer('helpful_count').default(0),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  cartItems: many(cartItems),
  reviews: many(reviews),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// Export types
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;

export type CartItem = typeof cartItems.$inferSelect;
export type NewCartItem = typeof cartItems.$inferInsert;

export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;

// ─── COUNTERS ───────────────────────────────────────────────────────────────

/** Totals per day, such as visits and clicks. Nothing about a person, except how often somebody tried to sign in to the admin area, under a code made from the address. The site adds this table by itself. See lib/persistence/counters.ts. */
export const counters = pgTable('counters', {
  day: date('day').notNull(), // the day in India
  kind: varchar('kind', { length: 20 }).notNull(), // 'visit', 'page', 'click', ...
  name: varchar('name', { length: 160 }).notNull(), // 'google', '/shop', 'add-to-cart', ...
  count: integer('count').notNull(),
}, (table) => [primaryKey({ columns: [table.day, table.kind, table.name] })]);

// ─── PICTURES ───────────────────────────────────────────────────────────────

/** Product pictures uploaded in the admin area, made small before they are sent. The site adds this table by itself. See lib/persistence/pictures.ts. */
export const pictures = pgTable('pictures', {
  id: varchar('id', { length: 40 }).primaryKey(),
  type: varchar('type', { length: 20 }).notNull(), // 'image/webp', ...
  data: text('data').notNull(), // base64
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── SETTINGS ───────────────────────────────────────────────────────────────

/** What the owner sets at /admin/settings: fees, delivery, contact, discount codes. The site adds this table by itself. See lib/persistence/settings.ts. */
export const shopSettings = pgTable('shop_settings', {
  name: varchar('name', { length: 40 }).primaryKey(), // 'rules', 'coupons', 'prices', 'alerts'
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/** How the visit of an order began: 'google', 'direct', ... The site adds this table by itself. See lib/persistence/order-sources.ts. */
export const orderSources = pgTable('order_sources', {
  orderNumber: varchar('order_number', { length: 50 }).primaryKey(),
  source: varchar('source', { length: 20 }).notNull(),
});

// ─── CMS CONTENT TABLES ─────────────────────────────────────────────────────

// Hero Section Content
export const heroContent = pgTable('hero_content', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(), // 'main', 'secondary'
  headline: varchar('headline', { length: 255 }).notNull(),
  subheadline: text('subheadline'),
  ctaText: varchar('cta_text', { length: 100 }),
  ctaLink: varchar('cta_link', { length: 255 }),
  secondaryCtaText: varchar('secondary_cta_text', { length: 100 }),
  secondaryCtaLink: varchar('secondary_cta_link', { length: 255 }),
  imageUrl: varchar('image_url', { length: 500 }),
  badgeText: varchar('badge_text', { length: 100 }),
  isActive: boolean('is_active').default(true),
  showcase: json('showcase').$type<Array<{
    productSlug: string;
    emoji: string;
    badge: string;
    color: string;
  }>>(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Stats/Counters
export const stats = pgTable('stats', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(), // 'customers', 'rating', etc.
  value: varchar('value', { length: 50 }).notNull(),
  label: varchar('label', { length: 100 }).notNull(),
  suffix: varchar('suffix', { length: 10 }), // '+', '%', '★'
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Features/Trust Badges
export const features = pgTable('features', {
  id: serial('id').primaryKey(),
  icon: varchar('icon', { length: 50 }).notNull(), // lucide icon name or emoji
  title: varchar('title', { length: 100 }).notNull(),
  description: text('description'),
  section: varchar('section', { length: 50 }).default('hero'), // 'hero', 'footer', 'checkout'
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Trust Badges (FSSAI, ISO, etc.)
export const trustBadges = pgTable('trust_badges', {
  id: serial('id').primaryKey(),
  icon: varchar('icon', { length: 50 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  description: varchar('description', { length: 255 }),
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Quality Certifications Section
export const qualityContent = pgTable('quality_content', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(),
  eyebrow: varchar('eyebrow', { length: 100 }),
  headline: varchar('headline', { length: 255 }).notNull(),
  subheadline: text('subheadline'),
  ctaText: varchar('cta_text', { length: 100 }),
  ctaLink: varchar('cta_link', { length: 255 }),
  steps: json('steps').$type<Array<{ step: string; label: string }>>(),
  isActive: boolean('is_active').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Quality Stats (6-Step, 100%, etc.)
export const qualityStats = pgTable('quality_stats', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(),
  value: varchar('value', { length: 20 }).notNull(),
  label: varchar('label', { length: 100 }).notNull(),
  sub: varchar('sub', { length: 100 }),
  icon: varchar('icon', { length: 50 }),
  isActive: boolean('is_active').default(true),
  isHighlighted: boolean('is_highlighted').default(false),
  sortOrder: integer('sort_order').default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// CTA/Final Section Content
export const ctaContent = pgTable('cta_content', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(),
  eyebrow: varchar('eyebrow', { length: 100 }),
  headline: varchar('headline', { length: 255 }).notNull(),
  subheadline: text('subheadline'),
  ctaText: varchar('cta_text', { length: 100 }),
  ctaLink: varchar('cta_link', { length: 255 }),
  secondaryCtaText: varchar('secondary_cta_text', { length: 100 }),
  secondaryCtaLink: varchar('secondary_cta_link', { length: 255 }),
  isActive: boolean('is_active').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Export CMS types
export type HeroContent = typeof heroContent.$inferSelect;
export type NewHeroContent = typeof heroContent.$inferInsert;

export type Stat = typeof stats.$inferSelect;
export type NewStat = typeof stats.$inferInsert;

export type Feature = typeof features.$inferSelect;
export type NewFeature = typeof features.$inferInsert;

export type TrustBadge = typeof trustBadges.$inferSelect;
export type NewTrustBadge = typeof trustBadges.$inferInsert;

export type QualityContent = typeof qualityContent.$inferSelect;
export type NewQualityContent = typeof qualityContent.$inferInsert;

export type QualityStat = typeof qualityStats.$inferSelect;
export type NewQualityStat = typeof qualityStats.$inferInsert;

export type CtaContent = typeof ctaContent.$inferSelect;
export type NewCtaContent = typeof ctaContent.$inferInsert;
