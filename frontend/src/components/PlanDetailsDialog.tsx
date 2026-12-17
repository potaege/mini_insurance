import { useEffect, useRef } from 'react'
import type { InsurancePlan } from '../types/plan'

interface PlanDetailsDialogProps {
  plan: InsurancePlan | null
  onClose: () => void
}

function PlanDetailsDialog({ plan, onClose }: PlanDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (plan && !dialog.open) dialog.showModal()
    if (!plan && dialog.open) dialog.close()
  }, [plan])

  return (
    <dialog
      ref={dialogRef}
      className="plan-details-dialog"
      aria-labelledby="planDetailsTitle"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {plan && (
        <>
          <div className="dialog-head">
            <div>
              <h2 id="planDetailsTitle">รายละเอียดความคุ้มครอง</h2>
              <p className="muted">{plan.name}</p>
            </div>
            <button type="button" className="btn-link" onClick={onClose}>ปิด</button>
          </div>

          <dl className="plan-detail-summary">
            <div><dt>บริษัทประกัน</dt><dd>{plan.company}</dd></div>
            <div><dt>ประเภท</dt><dd>{plan.type}</dd></div>
            <div>
              <dt>เบี้ยเริ่มต้น</dt>
              <dd>{plan.price === null ? 'ไม่ระบุ' : `${plan.price.toLocaleString('en-US')} บาท/ปี`}</dd>
            </div>
            <div>
              <dt>อายุรับประกัน</dt>
              <dd>
                {plan.minAge === null || plan.maxAge === null
                  ? 'ไม่ระบุ'
                  : `${plan.minAge}–${plan.maxAge} ปี`}
              </dd>
            </div>
          </dl>

          <section className="plan-detail-coverages" aria-labelledby="coverageDetailsTitle">
            <h3 id="coverageDetailsTitle">รายการความคุ้มครอง</h3>
            {plan.coverages.length ? (
              <ul>
                {plan.coverages.map((coverage) => (
                  <li key={coverage.id}>
                    <strong>{coverage.name}</strong>
                    <span>{coverage.amount.toLocaleString('en-US')} บาท</span>
                    <span className="coverage-term">{coverage.term}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="detail-empty">ยังไม่มีข้อมูลรายละเอียดความคุ้มครอง</p>
            )}
          </section>
          <button type="button" className="btn btn-primary details-close" onClick={onClose}>
            ปิดรายละเอียด
          </button>
        </>
      )}
    </dialog>
  )
}

export default PlanDetailsDialog
