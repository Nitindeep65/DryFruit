# Smart Product Recommendations System

## Overview

This document describes the smart product recommendations feature built for ValleyNuts. The system uses a hybrid approach combining rule-based logic with behavioral tracking to provide personalized product recommendations that boost conversion rates.

## Features Implemented

### 1. **Frequently Bought Together** (Product Pages)
- Shows products commonly purchased together with the current product
- Displayed on individual product detail pages
- Users can select multiple products and add them all to cart at once
- Shows pricing, discounts, and total savings

**Location**: Product detail pages (`/product/[slug]`)

**Component**: `FrequentlyBoughtTogether`

### 2. **Personalized Recommendations** (Homepage)
- Displays products based on user's browsing history and preferences
- Only shown to logged-in users
- Learns from user behavior over time

**Location**: Homepage (`/`)

**Type**: `personalized`

### 3. **Trending Products** (Homepage)
- Shows most popular products based on recent views and purchases
- Available to all users (logged-in and anonymous)
- Updated based on last 7 days of activity

**Location**: Homepage (`/`)

**Type**: `trending`

### 4. **Reorder Quickly** (Homepage)
- Shows products user has previously purchased
- Only for logged-in users with purchase history
- Sorted by most recent purchase

**Location**: Homepage (`/`)

**Type**: `reorder`

### 5. **Your Favorites** (Can be added anywhere)
- Shows products user has viewed multiple times
- Only for logged-in users
- Identifies products user is interested in

**Type**: `favorites`

## Technical Architecture

### Database Tables

#### `user_events`
Tracks all user interactions with products:
- `event_type`: 'view', 'add_to_cart', 'purchase', 'wishlist'
- `product_id`: Product being interacted with
- `user_id` or `session_id`: User identification
- `metadata`: Additional context (price, category, etc)

#### `product_associations`
Stores relationships between products:
- `product_id_a` and `product_id_b`: Product pair
- `association_type`: 'frequently_bought_together', 'viewed_together', 'similar'
- `score`: Association strength (0-1)
- `purchase_count`: How many times bought together

#### `user_recommendations`
Pre-computed personalized recommendations:
- `user_id`: User receiving recommendation
- `product_id`: Recommended product
- `recommendation_type`: Type of recommendation
- `score`: Recommendation strength
- `reason`: Why this was recommended

#### `seasonal_bundles`
Festival and seasonal product bundles:
- `festival_tag`: 'diwali', 'ramadan', 'christmas', etc
- `product_ids`: Products in the bundle
- `discount_percentage`: Bundle discount
- `start_date` and `end_date`: Active period

### API Endpoints

#### `POST /api/events/track`
Track user events (views, cart additions, purchases)

**Request Body**:
```json
{
  "userId": "user123",  // or null for anonymous
  "sessionId": "session_xyz",  // for anonymous users
  "eventType": "view",  // 'view', 'add_to_cart', 'purchase', 'wishlist'
  "productId": 1,
  "variantId": 5,  // optional
  "quantity": 1,  // optional, default 1
  "metadata": {  // optional
    "category": "nuts",
    "price": 39900
  }
}
```

#### `GET /api/events/track`
Retrieve user's event history

**Query Parameters**:
- `userId` or `sessionId` (required)
- `eventType` (optional): Filter by event type
- `limit` (optional): Max results (default 50)

#### `GET /api/recommendations`
Get product recommendations

**Query Parameters**:
- `type` (required): 'frequently_bought_together', 'personalized', 'trending', 'reorder', 'favorites'
- `productId`: Required for 'frequently_bought_together'
- `userId`: Required for 'personalized', 'reorder', 'favorites'
- `limit` (optional): Max results (default 4)

**Example**:
```
GET /api/recommendations?type=frequently_bought_together&productId=1&limit=3
GET /api/recommendations?type=personalized&userId=user123&limit=4
GET /api/recommendations?type=trending&limit=4
```

### Frontend Components

#### `useTracking()` Hook
React hook for tracking user events

**Methods**:
- `trackView(productId, metadata?)`: Track product view
- `trackAddToCart(productId, variantId?, quantity?, metadata?)`: Track cart addition
- `trackPurchase(productId, variantId?, quantity?, metadata?)`: Track purchase
- `trackWishlist(productId, metadata?)`: Track wishlist addition

**Usage**:
```tsx
import { useTracking } from "@/lib/use-tracking";

function ProductPage() {
  const { trackView, trackAddToCart } = useTracking();
  
  useEffect(() => {
    trackView(productId, { category: "nuts" });
  }, []);
  
  const handleAddToCart = () => {
    trackAddToCart(productId, variantId, 1, { price: 39900 });
    // ... add to cart logic
  };
}
```

#### `<FrequentlyBoughtTogether />` Component
Displays frequently bought together products

**Props**:
- `currentProductId`: ID of current product
- `currentProductName`: Name of current product

**Usage**:
```tsx
<FrequentlyBoughtTogether 
  currentProductId={product.id}
  currentProductName={product.name}
/>
```

#### `<PersonalizedRecommendations />` Component
Displays personalized product recommendations

**Props**:
- `type`: 'personalized' | 'trending' | 'reorder' | 'favorites'
- `title` (optional): Custom section title
- `subtitle` (optional): Custom section subtitle
- `limit` (optional): Number of products (default 4)

**Usage**:
```tsx
// Personalized recommendations
<PersonalizedRecommendations type="personalized" limit={4} />

// Trending products
<PersonalizedRecommendations type="trending" limit={4} />

// Quick reorder
<PersonalizedRecommendations type="reorder" limit={4} />

// User favorites
<PersonalizedRecommendations type="favorites" limit={4} />
```

## Recommendation Algorithm

### Frequently Bought Together
1. **Primary**: Check `product_associations` table for products with high co-purchase counts
2. **Fallback 1**: Use manual `pairsWith` relationships from product data
3. **Fallback 2**: Show products from same category with high ratings

### Personalized Recommendations
1. **Primary**: Use pre-computed `user_recommendations` table
2. **Fallback**: Analyze last 30 days of user events to find frequently viewed categories

### Trending Products
1. **Primary**: Count views and purchases in last 7 days
2. **Fallback**: Show bestseller products

### Reorder
- Query `order_items` for user's past purchases
- Sort by most recent purchase date
- Only show items from delivered/shipped orders

### Favorites
- Count product views per user
- Filter products viewed 2+ times
- Sort by view count and recency

## Future Enhancements

### Phase 2: ML-Based Collaborative Filtering
- Implement collaborative filtering using user-item matrix
- Use FastAPI microservice for ML model serving
- Train model on purchase history and user behavior
- Update recommendations daily via cron job

### Phase 3: Advanced Features
- **Similar products**: "Customers who bought this also viewed..."
- **Cart abandonment**: Remind users of viewed but not purchased items
- **Price drop alerts**: Notify when favorited items go on sale
- **Seasonal bundles**: Auto-generate festival gift boxes
- **A/B testing**: Test different recommendation strategies
- **Recommendation reasons**: Show why each product was recommended

## Monitoring & Analytics

### Key Metrics to Track
1. **Click-through rate (CTR)**: % of users clicking recommended products
2. **Conversion rate**: % of recommended products actually purchased
3. **Revenue attribution**: Sales generated from recommendations
4. **Average order value (AOV)**: Impact on cart size
5. **User engagement**: Time spent on pages with recommendations

### Database Queries for Analytics
```sql
-- Most frequently bought together pairs
SELECT 
  product_id_a, 
  product_id_b, 
  purchase_count,
  score
FROM product_associations
WHERE association_type = 'frequently_bought_together'
ORDER BY purchase_count DESC
LIMIT 20;

-- Top trending products (last 7 days)
SELECT 
  product_id,
  COUNT(*) as event_count,
  SUM(CASE WHEN event_type = 'purchase' THEN 1 ELSE 0 END) as purchases
FROM user_events
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY product_id
ORDER BY event_count DESC
LIMIT 10;

-- User engagement with recommendations
SELECT 
  DATE(created_at) as date,
  COUNT(DISTINCT user_id) as active_users,
  COUNT(*) as total_events,
  COUNT(*) FILTER (WHERE event_type = 'purchase') as purchases
FROM user_events
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

## Data Privacy & GDPR Compliance

- Anonymous users tracked via session ID (not stored beyond 30 days)
- User events anonymized after user account deletion
- Users can request data export/deletion via support
- No PII stored in events table
- Session IDs stored in browser sessionStorage (cleared on tab close)

## Performance Considerations

- All recommendation queries use database indexes
- Pre-compute recommendations daily for frequent users
- Cache trending products for 1 hour
- Lazy load recommendation components
- Track events asynchronously (non-blocking)

## Setup Instructions

### 1. Run Database Migrations
```bash
# Execute the updated schema.sql in your Neon database
psql $DATABASE_URL -f schema.sql
```

### 2. Environment Variables
No additional environment variables needed - uses existing `DATABASE_URL`

### 3. Test the Feature
1. Browse products to generate view events
2. Add products to cart to track cart events
3. Complete a purchase to track purchase events
4. Check homepage for personalized recommendations (requires login)
5. Check product pages for "frequently bought together"

### 4. Seed Sample Data (Optional)
```sql
-- Manually create some associations for testing
INSERT INTO product_associations (product_id_a, product_id_b, association_type, score, purchase_count)
VALUES 
  (1, 2, 'frequently_bought_together', 0.85, 150),
  (1, 3, 'frequently_bought_together', 0.72, 98),
  (2, 4, 'frequently_bought_together', 0.68, 85);
```

## Maintenance

### Daily Tasks (Automated via Cron)
- Update product associations based on new purchases
- Regenerate personalized recommendations
- Update trending products cache
- Clean up old anonymous sessions (>30 days)

### Weekly Tasks
- Analyze recommendation performance metrics
- Review and update seasonal bundles
- A/B test different recommendation strategies

### Monthly Tasks
- Audit data quality
- Review and optimize database queries
- Update ML models (when implemented)

## Support & Troubleshooting

### Common Issues

**No recommendations showing**:
- Check if user has browsing history
- Verify database tables were created
- Check browser console for API errors

**Recommendations not relevant**:
- May need more user data (cold start problem)
- Check association scores in database
- Verify tracking events are firing

**Performance issues**:
- Check database indexes are created
- Enable query caching
- Consider using Redis for hot data

## Contact

For questions or issues with the recommendations system, refer to the development team or check the inline code comments.
