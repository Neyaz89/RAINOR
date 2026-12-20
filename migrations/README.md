# RAINOR Database Migrations

This directory contains sequential SQL migration files for the RAINOR e-commerce platform database.

## Migration Files

1. **001_initial_schema.sql** - User management, profiles, addresses, authentication
2. **002_products_and_categories.sql** - Product catalog, categories, variants, images
3. **003_orders_and_payments.sql** - Orders, cart, payments, coupons, wishlists
4. **004_reviews_warranty_support.sql** - Reviews, warranty claims, support tickets, notifications

## How to Apply Migrations

### Using Supabase Dashboard

1. Log in to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open each migration file in sequential order (001, 002, 003, 004)
4. Copy and paste the SQL content
5. Click **Run** to execute the migration
6. Verify completion and check for any errors
7. Proceed to the next migration only after the current one succeeds

### Using Supabase CLI

```bash
# Apply all migrations
supabase db push

# Or apply specific migration
supabase db execute --file migrations/001_initial_schema.sql
supabase db execute --file migrations/002_products_and_categories.sql
supabase db execute --file migrations/003_orders_and_payments.sql
supabase db execute --file migrations/004_reviews_warranty_support.sql
```

## Migration Order Rules

**CRITICAL:** Migrations MUST be applied in sequential order:
- 001 → 002 → 003 → 004

Each migration depends on tables and functions created in previous migrations.

## After Applying Migrations

1. **Verify tables were created:**
   - Run `SELECT * FROM information_schema.tables WHERE table_schema = 'public';`
   
2. **Check Row Level Security is enabled:**
   - All tables should have RLS enabled
   - Verify policies are in place

3. **Create first admin user:**
   ```sql
   -- After signing up through the app, promote user to admin
   UPDATE profiles 
   SET role = 'super_admin' 
   WHERE email = 'your-admin-email@example.com';
   ```

## Database Schema Overview

### Core Entities

**Users & Auth**
- `profiles` - User profiles (extends auth.users)
- `addresses` - Shipping/billing addresses

**Products**
- `categories` - Product categories (Adaptors, Cables)
- `products` - Product master data
- `product_variants` - Variants (wattage, color, length)
- `product_images` - Product images

**Orders & Cart**
- `cart_items` - Shopping cart (guest + authenticated)
- `orders` - Customer orders
- `order_items` - Order line items
- `coupons` - Discount coupons
- `coupon_usages` - Coupon usage tracking
- `wishlist_items` - User wishlists

**Customer Service**
- `reviews` - Product reviews and ratings
- `review_helpful_votes` - Review helpful votes
- `warranty_claims` - Warranty claims
- `warranty_claim_history` - Claim status history
- `support_tickets` - Customer support tickets
- `support_ticket_messages` - Ticket messages
- `notifications` - User notifications

**Configuration**
- `store_settings` - Global store settings

## Security Features

### Row Level Security (RLS)

All tables have RLS enabled with appropriate policies:
- Customers can only access their own data
- Admins have full access to all data
- Public can view published products and approved reviews
- Guest users can manage cart via session_id

### Enums

Custom types for data consistency:
- `order_status` - Order lifecycle states
- `payment_status` - Payment states
- `warranty_status` - Warranty claim states
- `user_role` - User roles (customer, admin, super_admin)

## Helper Functions

The migrations include several helper functions:
- `update_updated_at_column()` - Auto-update timestamps
- `handle_new_user()` - Create profile on signup
- `validate_coupon()` - Coupon validation logic
- `get_product_avg_rating()` - Calculate product ratings
- `get_product_details()` - Get complete product info

## Troubleshooting

### If a migration fails:

1. **Check error message** - Read the specific error from Supabase
2. **Don't skip** - Fix the current migration before proceeding
3. **Don't re-number** - Keep the same migration file number
4. **Verify dependencies** - Ensure previous migrations completed successfully

### Common Issues:

**Foreign key errors:**
- Ensure parent tables exist (previous migrations applied)

**Permission errors:**
- Verify you're using the service role key (admin privileges)

**Duplicate table errors:**
- Migration may have been partially applied
- Check which tables exist: `\dt` in psql or query information_schema

## Production Deployment

Before production deployment:

1. ✅ Apply all migrations to production database
2. ✅ Verify RLS policies are active
3. ✅ Create admin user account
4. ✅ Backup database
5. ✅ Test critical flows:
   - User registration
   - Product creation
   - Order placement
   - Payment processing

## Never Do This:

❌ Edit a migration that has been applied to production  
❌ Delete production data to fix migration issues  
❌ Disable RLS on production tables  
❌ Skip migrations or apply out of order  
❌ Commit `.env` files with real credentials  

## Support

For migration issues:
1. Check Supabase logs in the dashboard
2. Review the migration SQL for syntax errors
3. Verify database connection and permissions
4. Consult Supabase documentation: https://supabase.com/docs
