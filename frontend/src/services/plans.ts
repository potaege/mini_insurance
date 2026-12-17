import { apiGet } from './api'
import type { CoverageTerm, InsurancePlan, PlanCoverage } from '../types/plan'

interface PlanDetailsResponse {
  id: number
  name: string
  insurer_name: string
  category_name: string
  coverages: {
    coverage_id: number
    coverage_name: string
    sum_insured: number | string
    limit_type: 'PER_YEAR' | 'PER_TIME' | 'PER_DAY' | null
  }[]
  min_age: number | null
  max_age: number | null
  starting_price: number | string | null
}

function toFiniteNumber(value: number | string, field: string, planId: number): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error(`ข้อมูล ${field} ของแผนรหัส ${planId} ไม่ถูกต้อง`)
  }
  return parsed
}

function toNullableNumber(
  value: number | string | null,
  field: string,
  planId: number,
): number | null {
  return value === null ? null : toFiniteNumber(value, field, planId)
}

function requirePositive(value: number, field: string, planId: number): number {
  if (value <= 0) throw new Error(`ข้อมูล ${field} ของแผนรหัส ${planId} ต้องมากกว่า 0`)
  return value
}

function toCoverageTerm(limitType: PlanDetailsResponse['coverages'][number]['limit_type']): CoverageTerm {
  switch (limitType) {
    case 'PER_YEAR':
      return 'ต่อปี'
    case 'PER_TIME':
      return 'ต่อครั้ง'
    case 'PER_DAY':
      return 'ต่อวัน'
    case null:
      return 'ไม่ระบุ'
    default:
      throw new Error(`ไม่รองรับเงื่อนไขความคุ้มครอง: ${limitType}`)
  }
}

export async function getPlans(signal?: AbortSignal): Promise<InsurancePlan[]> {
  const plans = await apiGet<PlanDetailsResponse[]>('/api/plans/details', { signal })

  return plans.map((plan) => {
    const coverages: PlanCoverage[] = plan.coverages.map((coverage) => ({
      id: coverage.coverage_id,
      name: coverage.coverage_name,
      amount: requirePositive(
        toFiniteNumber(coverage.sum_insured, 'วงเงินคุ้มครอง', plan.id),
        'วงเงินคุ้มครอง',
        plan.id,
      ),
      term: toCoverageTerm(coverage.limit_type),
    }))
    const minAge = toNullableNumber(plan.min_age, 'อายุเริ่มต้น', plan.id)
    const maxAge = toNullableNumber(plan.max_age, 'อายุสิ้นสุด', plan.id)

    if ((minAge === null) !== (maxAge === null)
      || (minAge !== null && maxAge !== null
        && (!Number.isInteger(minAge) || !Number.isInteger(maxAge) || minAge < 0 || maxAge < minAge))) {
      throw new Error(`ช่วงอายุของแผนรหัส ${plan.id} ไม่ถูกต้อง`)
    }

    const price = toNullableNumber(plan.starting_price, 'เบี้ยประกันเริ่มต้น', plan.id)

    return {
      id: plan.id,
      name: plan.name,
      company: plan.insurer_name,
      type: plan.category_name,
      cover: coverages.reduce((highest, coverage) => Math.max(highest, coverage.amount), 0),
      coverages,
      price: price === null ? null : requirePositive(price, 'เบี้ยประกันเริ่มต้น', plan.id),
      minAge,
      maxAge,
    }
  })
}
