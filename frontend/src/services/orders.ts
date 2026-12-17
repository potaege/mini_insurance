import { apiPatch, apiPost } from './api'

export interface CreateOrderRequest {
  purchaser_first_name: string
  purchaser_last_name: string
  purchaser_email: string
  purchaser_phone: string
  shipping_address: string
  order_plans: {
    plan_id: number
    plan_name: string
    insureds: {
      first_name: string
      last_name: string
      birthday: string
      national_id: string
    }[]
  }[]
}

export interface CreatedOrderInsured {
  id: number
  order_plan_id: number
  first_name: string
  last_name: string
  birthday: string
  premium: string
  national_id: string
  created_at: string
  updated_at: string
}

export interface CreatedOrderPlan {
  id: number
  order_id: number
  plan_id: number
  plan_name: string
  total: string
  insureds: CreatedOrderInsured[]
  created_at: string
  updated_at: string
}

export interface CreatedOrder {
  id: number
  purchaser_first_name: string
  purchaser_last_name: string
  purchaser_email: string
  purchaser_phone: string
  shipping_address: string
  total: string
  status: string
  order_plans: CreatedOrderPlan[]
  created_at: string
  updated_at: string
}

export interface OrderStatusResponse {
  id: number
  status: string
  updated_at: string
}

export function createOrder(order: CreateOrderRequest): Promise<CreatedOrder> {
  return apiPost<CreatedOrder>('/api/orders', order)
}

export function cancelOrder(orderId: number): Promise<void> {
  return apiPatch<void>(`/api/orders/${orderId}/cancel`)
}

export function completeOrder(orderId: number): Promise<OrderStatusResponse> {
  return apiPatch<OrderStatusResponse>(`/api/orders/${orderId}/complete`)
}
