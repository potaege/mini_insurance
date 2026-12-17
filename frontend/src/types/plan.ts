export interface InsurancePlan {
  id: number
  name: string
  company: string
  type: string
  cover: number
  coverages: PlanCoverage[]
  price: number | null
  minAge: number | null
  maxAge: number | null
}

export interface PlanCoverage {
  id: number
  name: string
  amount: number
  term: CoverageTerm
}

export type CoverageTerm = 'ต่อปี' | 'ต่อครั้ง' | 'ต่อวัน' | 'ไม่ระบุ'
export type PlanSortOrder = 'low' | 'high' | 'cover'

export interface PlanFilters {
  types: string[]
  companies: string[]
  coverageIds: number[]
  maxPrice: number
  ageFrom: number | null
  ageTo: number | null
}

export interface CoverageOption {
  id: number
  name: string
}
