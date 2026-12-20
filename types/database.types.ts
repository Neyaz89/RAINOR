// Database types will be generated from Supabase schema
// This file contains manual type definitions for the application

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          role: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          phone?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          display_order?: number
          is_active?: boolean
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          category_id: string
          name: string
          slug: string
          description: string | null
          base_price: number
          price: number | null
          original_price: number | null
          compare_at_price: number | null
          sku: string
          stock: number | null
          images: string[] | null
          specifications: Json | null
          is_published: boolean
          is_featured: boolean
          is_active: boolean
          meta_title: string | null
          meta_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id: string
          name: string
          slug: string
          description?: string | null
          base_price: number
          price?: number | null
          original_price?: number | null
          compare_at_price?: number | null
          sku: string
          stock?: number | null
          images?: string[] | null
          specifications?: Json | null
          is_published?: boolean
          is_featured?: boolean
          is_active?: boolean
          meta_title?: string | null
          meta_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          name?: string
          slug?: string
          description?: string | null
          base_price?: number
          price?: number | null
          original_price?: number | null
          compare_at_price?: number | null
          sku?: string
          stock?: number | null
          images?: string[] | null
          specifications?: Json | null
          is_published?: boolean
          is_featured?: boolean
          is_active?: boolean
          meta_title?: string | null
          meta_description?: string | null
          updated_at?: string
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          name: string
          sku: string
          price: number
          compare_at_price: number | null
          stock_quantity: number
          low_stock_threshold: number
          is_available: boolean
          attributes: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          name: string
          sku: string
          price: number
          compare_at_price?: number | null
          stock_quantity?: number
          low_stock_threshold?: number
          is_available?: boolean
          attributes?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          sku?: string
          price?: number
          compare_at_price?: number | null
          stock_quantity?: number
          low_stock_threshold?: number
          is_available?: boolean
          attributes?: Json
          updated_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          variant_id: string | null
          url: string
          alt_text: string | null
          display_order: number
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          variant_id?: string | null
          url: string
          alt_text?: string | null
          display_order?: number
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          url?: string
          alt_text?: string | null
          display_order?: number
          is_primary?: boolean
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string | null
          order_number: string
          status: string
          payment_status: string
          subtotal: number
          shipping_cost: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          currency: string
          customer_email: string
          customer_phone: string
          shipping_address: Json
          billing_address: Json | null
          payment_method: string
          payment_id: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          tracking_number: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          order_number: string
          status?: string
          payment_status?: string
          subtotal: number
          shipping_cost?: number
          tax_amount?: number
          discount_amount?: number
          total_amount: number
          currency?: string
          customer_email: string
          customer_phone: string
          shipping_address: Json
          billing_address?: Json | null
          payment_method: string
          payment_id?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          tracking_number?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          payment_status?: string
          payment_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          tracking_number?: string | null
          notes?: string | null
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          variant_id: string | null
          product_name: string
          variant_name: string | null
          sku: string
          quantity: number
          unit_price: number
          total_price: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          variant_id?: string | null
          product_name: string
          variant_name?: string | null
          sku: string
          quantity: number
          unit_price: number
          total_price: number
          created_at?: string
        }
        Update: {
          quantity?: number
          unit_price?: number
          total_price?: number
        }
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          order_id: string | null
          rating: number
          title: string | null
          comment: string | null
          verified_purchase: boolean
          is_verified_purchase: boolean
          is_approved: boolean
          status: string
          helpful_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          order_id?: string | null
          rating: number
          title?: string | null
          comment?: string | null
          verified_purchase?: boolean
          is_verified_purchase?: boolean
          is_approved?: boolean
          status?: string
          helpful_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          rating?: number
          title?: string | null
          comment?: string | null
          is_approved?: boolean
          status?: string
          helpful_count?: number
          updated_at?: string
        }
      }
      warranty_claims: {
        Row: {
          id: string
          user_id: string
          order_id: string | null
          product_id: string
          claim_number: string
          status: string
          issue_description: string
          invoice_url: string | null
          product_images: string[] | null
          resolution_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          order_id?: string | null
          product_id: string
          claim_number: string
          status?: string
          issue_description: string
          invoice_url?: string | null
          product_images?: string[] | null
          resolution_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          resolution_notes?: string | null
          updated_at?: string
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          label: string
          full_name: string
          phone: string
          address_line1: string
          address_line2: string | null
          city: string
          state: string
          postal_code: string
          country: string
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          label: string
          full_name: string
          phone: string
          address_line1: string
          address_line2?: string | null
          city: string
          state: string
          postal_code: string
          country?: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          label?: string
          full_name?: string
          phone?: string
          address_line1?: string
          address_line2?: string | null
          city?: string
          state?: string
          postal_code?: string
          country?: string
          is_default?: boolean
          updated_at?: string
        }
      }
      carts: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          updated_at?: string
        }
      }
      cart_items: {
        Row: {
          id: string
          cart_id: string
          product_id: string
          variant_id: string | null
          user_id: string | null
          session_id: string | null
          quantity: number
          price: number
          created_at: string
        }
        Insert: {
          id?: string
          cart_id: string
          product_id: string
          variant_id?: string | null
          user_id?: string | null
          session_id?: string | null
          quantity: number
          price: number
          created_at?: string
        }
        Update: {
          quantity?: number
          price?: number
        }
      }
      after_sales_requests: {
        Row: {
          id: string
          user_id: string
          order_id: string
          order_item_id: string | null
          request_number: string
          request_type: string
          status: string
          reason: string
          description: string | null
          evidence_urls: string[] | null
          resolution_type: string | null
          resolution_notes: string | null
          admin_notes: string | null
          submitted_at: string
          reviewed_at: string | null
          resolved_at: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          order_id: string
          order_item_id?: string | null
          request_number: string
          request_type: string
          status?: string
          reason: string
          description?: string | null
          evidence_urls?: string[] | null
          resolution_type?: string | null
          resolution_notes?: string | null
          admin_notes?: string | null
          submitted_at?: string
          reviewed_at?: string | null
          resolved_at?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          resolution_type?: string | null
          resolution_notes?: string | null
          admin_notes?: string | null
          reviewed_at?: string | null
          resolved_at?: string | null
          metadata?: Json | null
          updated_at?: string
        }
      }
      refunds: {
        Row: {
          id: string
          request_id: string
          order_id: string
          refund_number: string
          refund_amount: number
          refund_method: string
          currency: string
          status: string
          original_payment_id: string | null
          razorpay_refund_id: string | null
          refund_transaction_id: string | null
          items_refund: number | null
          shipping_refund: number | null
          tax_refund: number | null
          initiated_by: string
          initiated_at: string
          processed_at: string | null
          completed_at: string | null
          failed_at: string | null
          failure_reason: string | null
          admin_notes: string | null
          idempotency_key: string
          created_at: string
        }
        Insert: {
          id?: string
          request_id: string
          order_id: string
          refund_number: string
          refund_amount: number
          refund_method: string
          currency?: string
          status?: string
          original_payment_id?: string | null
          razorpay_refund_id?: string | null
          refund_transaction_id?: string | null
          items_refund?: number | null
          shipping_refund?: number | null
          tax_refund?: number | null
          initiated_by: string
          initiated_at?: string
          processed_at?: string | null
          completed_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          admin_notes?: string | null
          idempotency_key: string
          created_at?: string
        }
        Update: {
          status?: string
          razorpay_refund_id?: string | null
          refund_transaction_id?: string | null
          processed_at?: string | null
          completed_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          admin_notes?: string | null
        }
      }
      pickup_details: {
        Row: {
          id: string
          request_id: string
          pickup_scheduled_date: string | null
          pickup_instructions: string | null
          carrier_name: string | null
          pickup_tracking_number: string | null
          pickup_address: Json
          pickup_status: string
          product_received_at: string | null
          received_by: string | null
          pickup_completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          request_id: string
          pickup_scheduled_date?: string | null
          pickup_instructions?: string | null
          carrier_name?: string | null
          pickup_tracking_number?: string | null
          pickup_address: Json
          pickup_status?: string
          product_received_at?: string | null
          received_by?: string | null
          pickup_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          pickup_scheduled_date?: string | null
          pickup_instructions?: string | null
          carrier_name?: string | null
          pickup_tracking_number?: string | null
          pickup_status?: string
          product_received_at?: string | null
          received_by?: string | null
          pickup_completed_at?: string | null
          updated_at?: string
        }
      }
      inspection_records: {
        Row: {
          id: string
          request_id: string
          pickup_id: string | null
          inspected_by: string
          inspection_date: string
          inspection_result: string
          condition_notes: string | null
          damage_found: boolean
          original_packaging: boolean | null
          all_accessories_present: boolean | null
          inspection_photos: string[] | null
          approved_for_refund: boolean | null
          approved_for_replacement: boolean | null
          restock_approved: boolean | null
          restock_location: string | null
          created_at: string
        }
        Insert: {
          id?: string
          request_id: string
          pickup_id?: string | null
          inspected_by: string
          inspection_date: string
          inspection_result: string
          condition_notes?: string | null
          damage_found: boolean
          original_packaging?: boolean | null
          all_accessories_present?: boolean | null
          inspection_photos?: string[] | null
          approved_for_refund?: boolean | null
          approved_for_replacement?: boolean | null
          restock_approved?: boolean | null
          restock_location?: string | null
          created_at?: string
        }
        Update: {
          inspection_result?: string
          condition_notes?: string | null
          approved_for_refund?: boolean | null
          approved_for_replacement?: boolean | null
        }
      }
      replacement_orders: {
        Row: {
          id: string
          original_request_id: string
          original_order_id: string
          original_order_item_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          status: string
          stock_reserved: boolean
          stock_reserved_at: string | null
          tracking_number: string | null
          carrier_name: string | null
          shipped_at: string | null
          delivered_at: string | null
          shipping_address: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          original_request_id: string
          original_order_id: string
          original_order_item_id: string
          product_id: string
          variant_id?: string | null
          quantity: number
          status?: string
          stock_reserved?: boolean
          stock_reserved_at?: string | null
          tracking_number?: string | null
          carrier_name?: string | null
          shipped_at?: string | null
          delivered_at?: string | null
          shipping_address: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          stock_reserved?: boolean
          tracking_number?: string | null
          carrier_name?: string | null
          shipped_at?: string | null
          delivered_at?: string | null
          updated_at?: string
        }
      }
      request_status_history: {
        Row: {
          id: string
          request_id: string
          from_status: string | null
          to_status: string
          changed_by: string | null
          change_reason: string | null
          customer_visible_message: string | null
          internal_notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          request_id: string
          from_status?: string | null
          to_status: string
          changed_by?: string | null
          change_reason?: string | null
          customer_visible_message?: string | null
          internal_notes?: string | null
          created_at?: string
        }
        Update: Record<string, never>
      }
      product_views: {
        Row: {
          id: string
          product_id: string
          user_id: string | null
          session_id: string | null
          viewed_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id?: string | null
          session_id?: string | null
          viewed_at?: string
        }
        Update: Record<string, never>
      }
      search_queries: {
        Row: {
          id: string
          query: string
          user_id: string | null
          session_id: string | null
          results_count: number
          searched_at: string
        }
        Insert: {
          id?: string
          query: string
          user_id?: string | null
          session_id?: string | null
          results_count?: number
          searched_at?: string
        }
        Update: Record<string, never>
      }
      wishlist_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          created_at?: string
        }
        Update: Record<string, never>
      }
      support_tickets: {
        Row: {
          id: string
          user_id: string | null
          ticket_number: string
          subject: string
          category: string
          priority: string
          description: string
          order_number: string | null
          contact_name: string
          contact_email: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          ticket_number: string
          subject: string
          category: string
          priority: string
          description: string
          order_number?: string | null
          contact_name: string
          contact_email: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_return_eligibility: {
        Args: {
          p_order_id: string
          p_order_item_id: string | null
        }
        Returns: {
          eligible: boolean
          reason: string
          days_remaining: number
        }
      }
      generate_request_number: {
        Args: {
          p_type: string
        }
        Returns: string
      }
      calculate_refund_amount: {
        Args: {
          p_order_id: string
          p_order_item_ids: string[] | null
        }
        Returns: {
          total_refund: number
          items_refund: number
          shipping_refund: number
          tax_refund: number
        }
      }
      increment_stock: {
        Args: {
          p_variant_id: string
          p_quantity: number
        }
        Returns: void
      }
      decrement_stock: {
        Args: {
          p_variant_id: string
          p_quantity: number
        }
        Returns: void
      }
    }
    Enums: {
      order_status: 'pending_payment' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
      payment_status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'
      warranty_status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'completed'
    }
  }
}
