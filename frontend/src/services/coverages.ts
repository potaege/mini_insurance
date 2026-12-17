import { apiGet } from './api'
import type { CoverageOption } from '../types/plan'

export function getCoverages(signal?: AbortSignal): Promise<CoverageOption[]> {
  return apiGet<CoverageOption[]>('/api/coverages', { signal })
}
