import { useState } from 'react'
import OrderPlanSummary from '../components/OrderPlanSummary'
import OrderPurchaserSummary from '../components/OrderPurchaserSummary'
import { cancelOrder, completeOrder } from '../services/orders'
import type { CreatedOrder } from '../services/orders'
import { formatCurrency } from '../utils/formatCurrency'

interface OrderQuotePageProps {
  order: CreatedOrder
  onHome: (message?: string) => void
}

function OrderQuotePage({ order, onHome }: OrderQuotePageProps) {
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false)
  const [isUpdating, setIsUpdating] = useState<'cancel' | 'complete' | null>(null)
  const [actionError, setActionError] = useState('')

  async function handleCancel() {
    setIsUpdating('cancel')
    setActionError('')
    try {
      await cancelOrder(order.id)
    } catch (reason) {
      setIsUpdating(null)
      setIsConfirmingCancel(false)
      setActionError(reason instanceof Error ? reason.message : 'ไม่สามารถยกเลิกคำสั่งซื้อได้')
      return
    }
    setIsUpdating(null)
    onHome()
  }

  async function handleComplete() {
    setIsUpdating('complete')
    setActionError('')
    try {
      await completeOrder(order.id)
    } catch (reason) {
      setIsUpdating(null)
      setActionError(reason instanceof Error ? reason.message : 'ไม่สามารถยืนยันการชำระเงินได้')
      return
    }
    setIsUpdating(null)
    onHome('ชำระเงินเสร็จสิ้นแล้ว')
  }

  return (
    <>
      <header className="header application-header">
        <div className="application-header-content">
          <div>
            <h1>ใบเสนอราคา</h1>
            <p className="muted">เลขที่คำสั่งซื้อ {order.id} · สถานะ {order.status}</p>
          </div>
        </div>
      </header>

      <main className="quote-main">
        <OrderPurchaserSummary order={order} />

        <section className="quote-plans-section" aria-labelledby="quotePlansTitle">
          <h2 id="quotePlansTitle">แผนประกันและผู้เอาประกัน</h2>
          <div className="quote-plan-list">
            {order.order_plans.map((plan, index) => (
              <OrderPlanSummary key={plan.id} plan={plan} planNumber={index + 1} />
            ))}
          </div>
        </section>

        <section className="quote-total" aria-label="ยอดรวมใบเสนอราคา">
          <span>ยอดรวมทั้งหมด</span>
          <strong>{formatCurrency(order.total)} บาท</strong>
        </section>

        {actionError && <p className="quote-error" role="alert">{actionError}</p>}

        <div className="quote-actions">
          <button
            type="button"
            className="btn btn-outline"
            disabled={isUpdating !== null}
            onClick={() => setIsConfirmingCancel(true)}
          >
            {isUpdating === 'cancel' ? 'กำลังยกเลิก...' : 'ยกเลิก'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isUpdating !== null}
            onClick={handleComplete}
          >
            {isUpdating === 'complete' ? 'กำลังยืนยันการชำระเงิน...' : 'จ่ายเงิน'}
          </button>
        </div>
      </main>
      {isConfirmingCancel && (
        <div className="confirmation-backdrop">
          <section
            className="confirmation-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancelConfirmationTitle"
            aria-describedby="cancelConfirmationDescription"
          >
            <h2 id="cancelConfirmationTitle">ยืนยันการยกเลิก</h2>
            <p id="cancelConfirmationDescription">
              ต้องการยกเลิกคำสั่งซื้อเลขที่ {order.id} ใช่หรือไม่?
            </p>
            <div className="confirmation-actions">
              <button
                type="button"
                className="btn btn-outline"
                disabled={isUpdating !== null}
                onClick={() => setIsConfirmingCancel(false)}
              >
                กลับไปก่อน
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isUpdating !== null}
                onClick={handleCancel}
              >
                {isUpdating === 'cancel' ? 'กำลังยกเลิก...' : 'ยืนยันยกเลิก'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default OrderQuotePage
