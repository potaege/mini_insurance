import type { CreatedOrderPlan } from '../services/orders'
import { formatCurrency } from '../utils/formatCurrency'

interface OrderPlanSummaryProps {
  plan: CreatedOrderPlan
  planNumber: number
}

function OrderPlanSummary({ plan, planNumber }: OrderPlanSummaryProps) {
  return (
    <article className="quote-plan-card">
      <div className="quote-plan-heading">
        <div>
          <p className="quote-plan-number">แผนที่ {planNumber}</p>
          <h3>{plan.plan_name}</h3>
        </div>
        <div className="quote-plan-total">
          <span>ยอดรวมแผนนี้</span>
          <strong>{formatCurrency(plan.total)} บาท</strong>
        </div>
      </div>

      <h4>ผู้เอาประกัน</h4>
      {plan.insureds.length > 0 ? (
        <ul className="quote-insured-list">
          {plan.insureds.map((insured) => (
            <li key={insured.id}>
              <div>
                <strong>{insured.first_name} {insured.last_name}</strong>
                <span>วันเกิด {insured.birthday}</span>
              </div>
              <div className="quote-insured-premium">
                <span>เบี้ยประกัน</span>
                <strong>{formatCurrency(insured.premium)} บาท</strong>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">ไม่มีข้อมูลผู้เอาประกัน</p>
      )}
    </article>
  )
}

export default OrderPlanSummary
