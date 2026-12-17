interface PlanSearchProps {
  query: string
  onQueryChange: (query: string) => void
  activeFilterCount: number
  onOpenFilters: () => void
}

function PlanSearch({
  query,
  onQueryChange,
  activeFilterCount,
  onOpenFilters,
}: PlanSearchProps) {
  return (
    <div className="search">
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        aria-label="ค้นหาแผนประกัน"
        placeholder="ค้นหาชื่อแผนหรือบริษัท"
      />
      <button type="button" className="btn btn-outline" onClick={onOpenFilters}>
        {activeFilterCount ? `ตัวกรอง (${activeFilterCount})` : 'ตัวกรอง'}
      </button>
    </div>
  )
}

export default PlanSearch
