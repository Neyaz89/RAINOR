import { Database } from './database.types';

// Product Types
export type Category = Database['public']['Tables']['categories']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type ProductVariant = Database['public']['Tables']['product_variants']['Row'];
export type ProductImage = Database['public']['Tables']['product_images']['Row'];

export interface ProductWithDetails extends Product {
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  reviews?: Review[];
  average_rating?: number;
  review_count?: number;
}

// Cart Types
export interface CartItem {
  id: string;
  product_id: string;
  variant_id?: string | null;
  product_name: string;
  product_slug?: string;
  variant_name?: string | null;
  sku: string;
  quantity: number;
  unit_price: number;
  image_url?: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  total_items: number;
}

// Order Types
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type OrderStatus = Database['public']['Enums']['order_status'];
export type PaymentStatus = Database['public']['Enums']['payment_status'];

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

// Address Types
export interface Address {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

// Review Types
export type Review = Database['public']['Tables']['reviews']['Row'];

export interface ReviewWithUser extends Review {
  user: {
    full_name: string | null;
  };
}

// Warranty Types
export type WarrantyClaim = Database['public']['Tables']['warranty_claims']['Row'];
export type WarrantyStatus = Database['public']['Enums']['warranty_status'];

// After-Sales Types
export type RequestType = 'cancellation' | 'return' | 'replacement';
export type RequestStatus = 
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'pickup_arranged'
  | 'product_received'
  | 'inspection_in_progress'
  | 'inspection_completed'
  | 'replacement_processing'
  | 'replacement_shipped'
  | 'refund_initiated'
  | 'refund_processing'
  | 'refund_completed'
  | 'refund_failed'
  | 'completed'
  | 'cancelled';

export type RefundStatus = 'pending' | 'initiated' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type InspectionResult = 'pending' | 'passed' | 'failed' | 'partial';

export interface AfterSalesRequest {
  id: string;
  request_number: string;
  request_type: RequestType;
  user_id: string | null;
  order_id: string;
  order_item_id: string | null;
  reason: string;
  description: string | null;
  evidence_urls: string[] | null;
  status: RequestStatus;
  resolution_type: string | null;
  resolution_notes: string | null;
  admin_notes: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  metadata: Record<string, any>;
}

export interface AfterSalesRequestWithDetails extends AfterSalesRequest {
  order: Order;
  order_item?: OrderItem;
  status_history: RequestStatusHistory[];
  pickup_details?: PickupDetails;
  inspection_record?: InspectionRecord;
  refund?: Refund;
  replacement_order?: ReplacementOrder;
}

export interface RequestStatusHistory {
  id: string;
  request_id: string;
  from_status: RequestStatus | null;
  to_status: RequestStatus;
  changed_by: string | null;
  change_reason: string | null;
  customer_visible_message: string | null;
  internal_notes: string | null;
  created_at: string;
}

export interface PickupDetails {
  id: string;
  request_id: string;
  pickup_scheduled_date: string | null;
  pickup_instructions: string | null;
  carrier_name: string | null;
  pickup_tracking_number: string | null;
  pickup_address: Address;
  pickup_status: string;
  pickup_attempted_at: string | null;
  pickup_completed_at: string | null;
  product_received_at: string | null;
  received_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface InspectionRecord {
  id: string;
  request_id: string;
  pickup_id: string | null;
  inspected_by: string | null;
  inspection_date: string;
  inspection_result: InspectionResult;
  condition_notes: string | null;
  damage_found: boolean;
  original_packaging: boolean | null;
  all_accessories_present: boolean | null;
  inspection_photos: string[] | null;
  approved_for_refund: boolean | null;
  approved_for_replacement: boolean | null;
  restock_approved: boolean | null;
  restock_location: string | null;
  created_at: string;
  updated_at: string;
}

export interface Refund {
  id: string;
  refund_number: string;
  request_id: string;
  order_id: string;
  refund_amount: number;
  refund_method: string;
  currency: string;
  original_payment_id: string | null;
  razorpay_refund_id: string | null;
  refund_transaction_id: string | null;
  items_refund: number;
  shipping_refund: number;
  tax_refund: number;
  status: RefundStatus;
  initiated_by: string | null;
  initiated_at: string | null;
  processed_at: string | null;
  completed_at: string | null;
  failed_at: string | null;
  failure_reason: string | null;
  idempotency_key: string | null;
  admin_notes: string | null;
  customer_notification_sent: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReplacementOrder {
  id: string;
  original_request_id: string;
  original_order_id: string;
  original_order_item_id: string;
  replacement_order_id: string | null;
  replacement_order_item_id: string | null;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  status: string;
  stock_reserved: boolean;
  stock_reserved_at: string | null;
  shipping_address: Address;
  tracking_number: string | null;
  carrier_name: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AfterSalesConfig {
  id: string;
  key: string;
  value: any;
  description: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReturnEligibility {
  eligible: boolean;
  reason: string;
  days_remaining: number;
}

export interface RefundCalculation {
  total_refund: number;
  items_refund: number;
  shipping_refund: number;
  tax_refund: number;
}

// Request creation inputs
export interface CancellationRequestInput {
  order_id: string;
  reason: string;
  description?: string;
}

export interface ReturnRequestInput {
  order_id: string;
  order_item_id?: string; // Optional for full order return
  reason: string;
  description?: string;
  evidence_urls?: string[];
}

export interface ReplacementRequestInput {
  order_id: string;
  order_item_id: string;
  reason: string;
  description?: string;
  evidence_urls?: string[];
}

// Admin actions
export interface AdminReviewInput {
  request_id: string;
  action: 'approve' | 'reject';
  resolution_type?: 'refund' | 'replacement' | 'exchange';
  resolution_notes?: string;
  internal_notes?: string;
}

export interface PickupScheduleInput {
  request_id: string;
  pickup_scheduled_date: string;
  pickup_instructions: string;
  carrier_name?: string;
  pickup_tracking_number?: string;
}

export interface InspectionInput {
  request_id: string;
  inspection_result: InspectionResult;
  condition_notes?: string;
  damage_found: boolean;
  original_packaging?: boolean;
  all_accessories_present?: boolean;
  inspection_photos?: string[];
  approved_for_refund?: boolean;
  approved_for_replacement?: boolean;
  restock_approved?: boolean;
  restock_location?: string;
}

export interface RefundInitiationInput {
  request_id: string;
  refund_amount: number;
  refund_method: string;
  items_refund: number;
  shipping_refund: number;
  tax_refund: number;
  admin_notes?: string;
}

// User Types
export type Profile = Database['public']['Tables']['profiles']['Row'];

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Payment Types
export interface RazorpayOrderOptions {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayPaymentVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

// Filter and Sort Types
export interface ProductFilters {
  category_id?: string;
  min_price?: number;
  max_price?: number;
  search?: string;
  is_featured?: boolean;
  in_stock?: boolean;
}

export type ProductSortOption = 
  | 'name_asc' 
  | 'name_desc' 
  | 'price_asc' 
  | 'price_desc' 
  | 'newest' 
  | 'popular';

// Pagination Types
export interface PaginationParams {
  page: number;
  per_page: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}
