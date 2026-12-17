import { apiGet } from './api'
import type { InsuranceCompany } from '../types/insurer'

export function getInsurers(signal?: AbortSignal): Promise<InsuranceCompany[]> {
  return apiGet<InsuranceCompany[]>('/api/insurers', { signal })
}
