export type Role = 'Admin' | 'Manager' | 'Viewer';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface ApiResponse<T> { success: boolean; message: string; data: T; }
export interface Page<T> { items: T[]; total: number; page: number; size: number; }
export interface Product { id: number; name: string; sku: string; description?: string; price: string; quantity_in_stock: number; reorder_threshold: number; category: string; created_at: string; updated_at: string; }
export interface Customer { id: number; full_name: string; email: string; phone?: string; address?: string; created_at: string; updated_at: string; }
export interface OrderItem { id: number; product_id: number; quantity: number; unit_price: string; subtotal: string; }
export interface Order { id: number; customer_id: number; status: OrderStatus; total_amount: string; created_at: string; updated_at: string; items: OrderItem[]; }
export interface Summary { total_products: number; total_customers: number; total_orders: number; revenue: number; low_stock_products: Array<{ id: number; name: string; sku: string; quantity_in_stock: number; reorder_threshold: number }>; top_products: Array<{ name: string; units: number }>; }
