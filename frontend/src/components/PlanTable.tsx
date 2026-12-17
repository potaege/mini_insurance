import { useState } from 'react'
import type { InsurancePlan } from '../types/plan'
import PlanDetailsDialog from './PlanDetailsDialog'

interface PlanTableProps {
  plans: InsurancePlan[]
  selectedIds: Set<number>
  isLoading?: boolean
  onTogglePlan: (id: number) => void
}

function PlanTable({ plans, selectedIds, isLoading = false, onTogglePlan }: PlanTableProps) {
  const [detailsPlan, setDetailsPlan] = useState<InsurancePlan | null>(null)
  let message = ''
  if (isLoading) message = 'กำลังโหลดข้อมูล...'
  else if (plans.length === 0) message = 'ไม่พบแผนที่ตรงกับเงื่อนไข'

  return (
    <>
      <div className="table-box">
        <table>
          <thead>
            <tr>
              <th scope="col">เลือก</th>
              <th scope="col">ชื่อแผน</th>
              <th scope="col">บริษัทประกัน</th>
              <th scope="col">ประเภท</th>
              <th scope="col">เบี้ยเริ่มต้น</th>
              <th scope="col">รายละเอียดความคุ้มครอง</th>
            </tr>
          </thead>
          <tbody>
            {message ? (
              <tr><td className="empty" colSpan={6}>{message}</td></tr>
            ) : plans.map((plan) => {
              const selected = selectedIds.has(plan.id)
              return (
                <tr className={selected ? 'selected' : undefined} key={plan.id}>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-select ${selected ? 'btn-primary' : 'btn-outline'}`}
                      aria-pressed={selected}
                      onClick={() => onTogglePlan(plan.id)}
                    >
                      {selected ? '✓ เลือกแล้ว' : 'เลือก'}
                    </button>
                  </td>
                  <th scope="row"><strong>{plan.name}</strong></th>
                  <td>{plan.company}</td>
                  <td>{plan.type}</td>
                  <td>
                    {plan.price === null ? (
                      <span className="muted">ไม่ระบุ</span>
                    ) : (
                      <>
                        <div className="muted">เริ่มต้น ปีละ</div>
                        <div className="price">{plan.price.toLocaleString('en-US')} บาท</div>
                      </>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-details"
                      onClick={() => setDetailsPlan(plan)}
                    >
                      ดูรายละเอียด
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <PlanDetailsDialog plan={detailsPlan} onClose={() => setDetailsPlan(null)} />
    </>
  )
}

export default PlanTable
