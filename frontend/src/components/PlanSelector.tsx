import { useMemo, useState } from 'react'
import PlanFiltersDialog from './PlanFiltersDialog'
import PlanSearch from './PlanSearch'
import PlanTable from './PlanTable'
import SelectionBar from './SelectionBar'
import type { InsurancePlan, PlanFilters, PlanSortOrder } from '../types/plan'

const INITIAL_FILTERS: PlanFilters = {
  types: [],
  companies: [],
  coverageTerms: [],
  maxPrice: 40000,
  ageFrom: null,
  ageTo: null,
}

interface PlanSelectorProps {
  plans: InsurancePlan[]
  companyOptions: string[]
  typeOptions: string[]
  onContinue?: (selectedPlans: InsurancePlan[]) => void
  continueMessage?: string
}

function PlanSelector({
  plans,
  companyOptions,
  typeOptions,
  onContinue,
  continueMessage,
}: PlanSelectorProps) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<PlanSortOrder>('low')
  const [filters, setFilters] = useState<PlanFilters>(INITIAL_FILTERS)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set())
  const [filterOpen, setFilterOpen] = useState(false)

  const types = useMemo(() => [...new Set(typeOptions)], [typeOptions])
  const companies = useMemo(() => [...new Set(companyOptions)], [companyOptions])
  const coverageTerms = useMemo(
    () => [...new Set(plans.flatMap((plan) => plan.coverages.map((coverage) => coverage.term)))],
    [plans],
  )
  const shownPlans = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()

    return plans
      .filter((plan) => (
        `${plan.name} ${plan.company}`.toLocaleLowerCase().includes(normalizedQuery)
        && (!filters.types.length || filters.types.includes(plan.type))
        && (!filters.companies.length || filters.companies.includes(plan.company))
        && (!filters.coverageTerms.length
          || plan.coverages.some((coverage) => filters.coverageTerms.includes(coverage.term)))
        && (filters.maxPrice === 40000 || (plan.price !== null && plan.price <= filters.maxPrice))
        && (filters.ageFrom === null && filters.ageTo === null
          || plan.minAge !== null
            && plan.maxAge !== null
            && (filters.ageFrom === null || plan.minAge <= filters.ageFrom)
            && (filters.ageTo === null || plan.maxAge >= filters.ageTo))
      ))
      .sort((a, b) => {
        if (sort === 'cover') return b.cover - a.cover
        if (a.price === null) return b.price === null ? 0 : 1
        if (b.price === null) return -1
        return sort === 'high' ? b.price - a.price : a.price - b.price
      })
  }, [filters, plans, query, sort])

  const selectedPlans = useMemo(
    () => plans.filter((plan) => selectedIds.has(plan.id)),
    [plans, selectedIds],
  )
  const activeFilterCount = filters.types.length
    + filters.companies.length
    + filters.coverageTerms.length
    + Number(filters.maxPrice < 40000)
    + Number(filters.ageFrom !== null || filters.ageTo !== null)

  function togglePlan(id: number) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS)
    setQuery('')
  }

  function continueSelection() {
    onContinue?.(selectedPlans)
  }

  return (
    <>
      <header className="header">
        <div className="wrap header-content">
          <div>
            <h1>เลือกแผนประกัน</h1>
            <div className="muted">ค้นหา กรอง แล้วเลือกแผนที่สนใจ</div>
          </div>
          <PlanSearch
            query={query}
            onQueryChange={setQuery}
            activeFilterCount={activeFilterCount}
            onOpenFilters={() => setFilterOpen(true)}
          />
        </div>
      </header>

      <main className="main">
        <div className="toolbar">
          <div aria-live="polite">พบ <strong>{shownPlans.length}</strong> แผน</div>
          <label className="sort-control">
            เรียงตาม
            <select value={sort} onChange={(event) => setSort(event.target.value as PlanSortOrder)}>
              <option value="low">เบี้ยต่ำไปสูง</option>
              <option value="high">เบี้ยสูงไปต่ำ</option>
              <option value="cover">วงเงินคุ้มครองสูงสุด</option>
            </select>
          </label>
        </div>
        <PlanTable plans={shownPlans} selectedIds={selectedIds} onTogglePlan={togglePlan} />
        <p className="muted data-note">ข้อมูลแผนประกันจาก /api/plans/details</p>
        {continueMessage && <p className="continue-message" role="status">{continueMessage}</p>}
      </main>

      <SelectionBar
        plans={selectedPlans}
        onRemove={togglePlan}
        onContinue={continueSelection}
      />

      <PlanFiltersDialog
        open={filterOpen}
        types={types}
        companies={companies}
        coverageTerms={coverageTerms}
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        onClose={() => setFilterOpen(false)}
        resultCount={shownPlans.length}
      />
    </>
  )
}

export default PlanSelector
