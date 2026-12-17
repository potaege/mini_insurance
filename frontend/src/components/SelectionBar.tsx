import type { InsurancePlan } from '../types/plan'

interface SelectionBarProps {
  plans: InsurancePlan[]
  onRemove: (id: number) => void
  onContinue: () => void
}

function SelectionBar({ plans, onRemove, onContinue }: SelectionBarProps) {
  const hasUnpricedPlans = plans.some((plan) => plan.price === null)
  const total = plans.reduce((sum, plan) => sum + (plan.price ?? 0), 0)

  return (
    <section className="bar" aria-label="แผนที่เลือก">
      <div className="bar-content">
        <strong className="count" aria-live="polite">
          เลือกแล้ว <span>{plans.length}</span> แผน
        </strong>
        <div className="chips">
          {plans.length ? plans.map((plan) => (
            <button
              type="button"
              className="chip"
              key={plan.id}
              onClick={() => onRemove(plan.id)}
              aria-label={`เอา ${plan.name} ออก`}
            >
              {plan.name} ×
            </button>
          )) : <span className="muted">ยังไม่ได้เลือก กด “เลือก” ในตารางได้เลย</span>}
        </div>
        <div className="total">
          <span className="muted">ราคารวมเริ่มต้น ปีละ</span>
          <strong>
            <span>{hasUnpricedPlans ? '—' : total.toLocaleString('en-US')}</span>
            {!hasUnpricedPlans && ' บาท'}
          </strong>
          <div className="warning" role="note">
            {hasUnpricedPlans
              ? 'มีแผนที่ยังไม่ระบุเบี้ย จึงคำนวณยอดรวมไม่ได้'
              : 'เป็นราคาเริ่มต้น อาจเปลี่ยนแปลงตามช่วงอายุ'}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary next-button"
          onClick={onContinue}
          disabled={plans.length === 0}
        >
          ดำเนินการต่อ
        </button>
      </div>
    </section>
  )
}

export default SelectionBar
