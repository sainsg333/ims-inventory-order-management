import { api } from './client';
import type { ApiResponse, Customer, Order, Page, Product, Summary } from '../types/domain';

export const login = async (email: string, password: string) => (await api.post<ApiResponse<{ access_token: string; refresh_token: string }>>('/auth/login', { email, password })).data.data;
export const bootstrapAdmin = async (payload: { full_name: string; email: string; password: string }) => (await api.post<ApiResponse<{ access_token: string; refresh_token: string }>>('/auth/bootstrap', payload)).data.data;
export const getSummary = async () => (await api.get<ApiResponse<Summary>>('/dashboard/summary')).data.data;
export const getProducts = async (q = '') => (await api.get<ApiResponse<Page<Product>>>('/products', { params: { q } })).data.data;
export const createProduct = async (payload: Partial<Product>) => (await api.post<ApiResponse<Product>>('/products', payload)).data.data;
export const getCustomers = async (q = '') => (await api.get<ApiResponse<Page<Customer>>>('/customers', { params: { q } })).data.data;
export const createCustomer = async (payload: Partial<Customer>) => (await api.post<ApiResponse<Customer>>('/customers', payload)).data.data;
export const getOrders = async () => (await api.get<ApiResponse<Page<Order>>>('/orders')).data.data;
export const createOrder = async (payload: { customer_id: number; items: Array<{ product_id: number; quantity: number }> }) => (await api.post<ApiResponse<Order>>('/orders', payload)).data.data;
export const cancelOrder = async (id: number) => (await api.post<ApiResponse<Order>>(`/orders/${id}/cancel`)).data.data;
export const getInsights = async () => (await api.post<ApiResponse<{ inventory_health_score: number; restocking_suggestions: string[]; low_stock_recommendations: unknown[] }>>('/ai/product-insights')).data.data;
