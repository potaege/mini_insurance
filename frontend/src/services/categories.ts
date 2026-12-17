import { apiGet } from './api'
import type { InsuranceCategory } from '../types/category'

export function getCategories(signal?: AbortSignal): Promise<InsuranceCategory[]> {
  return apiGet<InsuranceCategory[]>('/api/categories', { signal })
}
