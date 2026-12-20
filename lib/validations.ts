import { z } from 'zod';

// Address validation
export const addressSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  address_line1: z.string().min(5, 'Address must be at least 5 characters').max(200),
  address_line2: z.string().max(200).optional(),
  city: z.string().min(2, 'City must be at least 2 characters').max(100),
  state: z.string().min(2, 'State must be at least 2 characters').max(100),
  postal_code: z.string().regex(/^[1-9][0-9]{5}$/, 'Invalid PIN code'),
  country: z.string().default('India'),
});

// Customer registration
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number').optional(),
});

// Customer login
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Password reset request
export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Password reset
export const passwordResetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

// Profile update
export const profileUpdateSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number').optional(),
});

// Product creation/update (Admin)
export const productSchema = z.object({
  category_id: z.string().uuid('Invalid category'),
  name: z.string().min(2, 'Product name must be at least 2 characters').max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z.string().max(5000).optional(),
  base_price: z.number().positive('Price must be positive'),
  compare_at_price: z.number().positive().optional(),
  sku: z.string().min(1, 'SKU is required').max(100),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  meta_title: z.string().max(200).optional(),
  meta_description: z.string().max(500).optional(),
});

// Product variant
export const variantSchema = z.object({
  product_id: z.string().uuid('Invalid product'),
  name: z.string().min(1, 'Variant name is required').max(200),
  sku: z.string().min(1, 'SKU is required').max(100),
  price: z.number().positive('Price must be positive'),
  compare_at_price: z.number().positive().optional(),
  stock_quantity: z.number().int().min(0, 'Stock cannot be negative'),
  low_stock_threshold: z.number().int().min(0).default(5),
  is_available: z.boolean().default(true),
  attributes: z.record(z.string()).optional(),
});

// Category creation/update
export const categorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters').max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z.string().max(1000).optional(),
  image_url: z.string().url().optional(),
  display_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

// Review submission
export const reviewSchema = z.object({
  product_id: z.string().uuid('Invalid product'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200).optional(),
  comment: z.string().min(10, 'Review must be at least 10 characters').max(2000).optional(),
});

// Warranty claim
export const warrantyClaimSchema = z.object({
  product_id: z.string().uuid('Invalid product'),
  order_id: z.string().uuid('Invalid order').optional(),
  issue_description: z.string().min(20, 'Please describe the issue in at least 20 characters').max(2000),
  invoice_url: z.string().url('Invalid invoice URL').optional(),
  product_images: z.array(z.string().url()).max(5, 'Maximum 5 images allowed').optional(),
});

// Support ticket
export const supportTicketSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(200),
  message: z.string().min(20, 'Message must be at least 20 characters').max(2000),
  order_number: z.string().max(50).optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number').optional(),
});

// Cart item
export const cartItemSchema = z.object({
  product_id: z.string().uuid('Invalid product'),
  variant_id: z.string().uuid('Invalid variant').optional(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(10, 'Maximum 10 items allowed'),
});

// Checkout
export const checkoutSchema = z.object({
  customer_email: z.string().email('Invalid email address'),
  customer_phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  shipping_address: addressSchema,
  billing_address: addressSchema.optional(),
  use_shipping_as_billing: z.boolean().default(true),
  payment_method: z.enum(['razorpay', 'cod'], {
    errorMap: () => ({ message: 'Invalid payment method' }),
  }),
});

// Order status update (Admin)
export const orderStatusUpdateSchema = z.object({
  status: z.enum(['pending_payment', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
  tracking_number: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
});

// Payment verification
export const paymentVerificationSchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
});

// Contact form
export const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number').optional(),
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(200),
  message: z.string().min(20, 'Message must be at least 20 characters').max(2000),
});

// Newsletter subscription
export const newsletterSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Export types
export type AddressInput = z.infer<typeof addressSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type VariantInput = z.infer<typeof variantSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type WarrantyClaimInput = z.infer<typeof warrantyClaimSchema>;
export type SupportTicketInput = z.infer<typeof supportTicketSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
export type PaymentVerificationInput = z.infer<typeof paymentVerificationSchema>;
export type ContactFormInput = z.infer<typeof contactFormSchema>;

// =============================================
// AFTER-SALES VALIDATION SCHEMAS
// =============================================

export const cancellationRequestSchema = z.object({
  order_id: z.string().uuid('Invalid order ID'),
  reason: z.string().min(5, 'Please provide a cancellation reason (minimum 5 characters)').max(255),
  description: z.string().max(1000).optional(),
});

export const returnRequestSchema = z.object({
  order_id: z.string().uuid('Invalid order ID'),
  order_item_id: z.string().uuid('Invalid order item ID').optional(),
  reason: z.string().min(5, 'Please provide a return reason (minimum 5 characters)').max(255),
  description: z.string().min(10, 'Please describe the issue in detail (minimum 10 characters)').max(1000).optional(),
  evidence_urls: z.array(z.string().url()).max(5, 'Maximum 5 images allowed').optional(),
});

export const replacementRequestSchema = z.object({
  order_id: z.string().uuid('Invalid order ID'),
  order_item_id: z.string().uuid('Invalid order item ID'),
  reason: z.string().min(5, 'Please provide a reason for replacement (minimum 5 characters)').max(255),
  description: z.string().min(10, 'Please describe the issue in detail (minimum 10 characters)').max(1000),
  evidence_urls: z.array(z.string().url()).min(1, 'At least one photo is required').max(5, 'Maximum 5 images allowed'),
});

export const adminReviewSchema = z.object({
  request_id: z.string().uuid('Invalid request ID'),
  action: z.enum(['approve', 'reject']),
  resolution_type: z.enum(['refund', 'replacement', 'exchange']).optional(),
  resolution_notes: z.string().max(1000).optional(),
  internal_notes: z.string().max(1000).optional(),
});

export const pickupScheduleSchema = z.object({
  request_id: z.string().uuid('Invalid request ID'),
  pickup_scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  pickup_instructions: z.string().min(10, 'Please provide detailed pickup instructions').max(1000),
  carrier_name: z.string().max(100).optional(),
  pickup_tracking_number: z.string().max(100).optional(),
});

export const inspectionSchema = z.object({
  request_id: z.string().uuid('Invalid request ID'),
  inspection_result: z.enum(['pending', 'passed', 'failed', 'partial']),
  condition_notes: z.string().max(1000).optional(),
  damage_found: z.boolean(),
  original_packaging: z.boolean().optional(),
  all_accessories_present: z.boolean().optional(),
  inspection_photos: z.array(z.string().url()).max(10).optional(),
  approved_for_refund: z.boolean().optional(),
  approved_for_replacement: z.boolean().optional(),
  restock_approved: z.boolean().optional(),
  restock_location: z.string().max(100).optional(),
});

export const refundInitiationSchema = z.object({
  request_id: z.string().uuid('Invalid request ID'),
  refund_amount: z.number().positive('Refund amount must be positive'),
  refund_method: z.string().min(1, 'Refund method is required'),
  items_refund: z.number().nonnegative('Items refund must be non-negative'),
  shipping_refund: z.number().nonnegative('Shipping refund must be non-negative'),
  tax_refund: z.number().nonnegative('Tax refund must be non-negative'),
  admin_notes: z.string().max(1000).optional(),
}).refine(
  (data) => data.refund_amount === data.items_refund + data.shipping_refund + data.tax_refund,
  { message: 'Refund amount must equal sum of items, shipping, and tax refunds' }
);

export type CancellationRequestInput = z.infer<typeof cancellationRequestSchema>;
export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
export type ReplacementRequestInput = z.infer<typeof replacementRequestSchema>;
export type AdminReviewInput = z.infer<typeof adminReviewSchema>;
export type PickupScheduleInput = z.infer<typeof pickupScheduleSchema>;
export type InspectionInput = z.infer<typeof inspectionSchema>;
export type RefundInitiationInput = z.infer<typeof refundInitiationSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
