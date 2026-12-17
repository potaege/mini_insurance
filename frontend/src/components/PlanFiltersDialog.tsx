import { useEffect, useRef } from 'react'
import type { CoverageOption, PlanFilters } from '../types/plan'

interface PlanFiltersDialogProps {
  open: boolean
  types: string[]
  companies: string[]
  coverages: CoverageOption[]
  filters: PlanFilters
  onChange: (filters: PlanFilters) => void
  onReset: () => void
  onClose: () => void
  resultCount: number
}

function PlanFiltersDialog({
  open,
  types,
  companies,
  coverages,
  filters,
  onChange,
  onReset,
  onClose,
  resultCount,
}: PlanFiltersDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function toggleValue(key: 'types' | 'companies', value: string) {
    const values = filters[key]
    onChange({
      ...filters,
      [key]: values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    })
  }

  function toggleCoverageId(value: number) {
    const values = filters.coverageIds
    onChange({
      ...filters,
      coverageIds: values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    })
  }

  const invalidAgeRange = filters.ageFrom !== null
    && filters.ageTo !== null
    && filters.ageFrom > filters.ageTo

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="filterTitle"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="dialog-head">
        <h2 id="filterTitle">ตัวกรอง</h2>
        <button type="button" className="btn-link" onClick={onReset}>ล้างตัวกรอง</button>
      </div>

      <fieldset>
        <legend>ประเภทประกัน</legend>
        {types.map((type) => (
          <label className="check" key={type}>
            <input
              type="checkbox"
              checked={filters.types.includes(type)}
              onChange={() => toggleValue('types', type)}
            />
            {type}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>บริษัทประกัน</legend>
        {companies.map((company) => (
          <label className="check" key={company}>
            <input
              type="checkbox"
              checked={filters.companies.includes(company)}
              onChange={() => toggleValue('companies', company)}
            />
            {company}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>ความคุ้มครอง</legend>
        {coverages.map((coverage) => (
          <label className="check" key={coverage.id}>
            <input
              type="checkbox"
              checked={filters.coverageIds.includes(coverage.id)}
              onChange={() => toggleCoverageId(coverage.id)}
            />
            {coverage.name}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>เบี้ยเริ่มต้น ปีละไม่เกิน</legend>
        <input
          type="range"
          min={2000}
          max={40000}
          step={1000}
          value={filters.maxPrice}
          aria-label="เบี้ยเริ่มต้นสูงสุด"
          onChange={(event) => onChange({ ...filters, maxPrice: Number(event.target.value) })}
        />
        <div>{filters.maxPrice.toLocaleString('en-US')} บาท</div>
      </fieldset>

      <fieldset>
        <legend>อายุผู้เอาประกัน</legend>
        <div className="age-range">
          <label>
            ตั้งแต่อายุ
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={filters.ageFrom ?? ''}
              placeholder="ไม่กำหนด"
              onChange={(event) => onChange({
                ...filters,
                ageFrom: event.target.value === ''
                  ? null
                  : Math.min(100, Math.max(0, Math.trunc(Number(event.target.value)))),
              })}
            />
          </label>
          <label>
            ถึงอายุ
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={filters.ageTo ?? ''}
              placeholder="ไม่กำหนด"
              onChange={(event) => onChange({
                ...filters,
                ageTo: event.target.value === ''
                  ? null
                  : Math.min(100, Math.max(0, Math.trunc(Number(event.target.value)))),
              })}
            />
          </label>
        </div>
        {invalidAgeRange && <p className="validation-message" role="alert">อายุเริ่มต้นต้องไม่มากกว่าอายุสิ้นสุด</p>}
      </fieldset>

      <button
        type="button"
        className="btn btn-primary filter-submit"
        onClick={onClose}
        disabled={invalidAgeRange}
      >
        ดู {resultCount} แผน
      </button>
    </dialog>
  )
}

export default PlanFiltersDialog
