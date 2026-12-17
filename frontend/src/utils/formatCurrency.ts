export function formatCurrency(value: number | string): string {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return String(value)

  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
