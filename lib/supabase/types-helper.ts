/**
 * Supabase Type Helper
 * Utility to bypass never types from Supabase queries
 */

export type SupabaseQueryData<T> = T extends { data: infer D } ? D : never;

/**
 * Type assertion helper for Supabase operations
 * Use this to bypass TypeScript's never type issues
 */
export function bypassSupabaseTypes<T>(data: unknown): T {
  return data as T;
}

/**
 * Helper for update operations
 */
export function updateData<T>(data: T): any {
  return data as any;
}

/**
 * Helper for insert operations
 */
export function insertData<T>(data: T | T[]): any {
  return data as any;
}

/**
 * Helper for RPC calls
 */
export function rpcArgs<T>(args: T): any {
  return args as any;
}
