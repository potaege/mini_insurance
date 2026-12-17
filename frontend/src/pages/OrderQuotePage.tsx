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
  const [isPaymentCompleted, setIsPaymentCompleted] = useState(false)
  const [displayOrder, setDisplayOrder] = useState(order)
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
      const status = await completeOrder(order.id)
      setDisplayOrder((current) => ({
        ...current,
        status: status.status,
        updated_at: status.updated_at
      }))
    } catch (reason) {
      setIsUpdating(null)
      setActionError(reason instanceof Error ? reason.message : 'ไม่สามารถยืนยันการชำระเงินได้')
      return
    }
    setIsUpdating(null)
    setIsPaymentCompleted(true)
  }

  return (
    <>
      <header className="header application-header">
        <div className="application-header-content">
          <div>
            <h1>{isPaymentCompleted ? 'ชำระเงินสำเร็จ' : 'ใบเสนอราคา'}</h1>
            <p className="muted">เลขที่คำสั่งซื้อ {displayOrder.id} · สถานะ {displayOrder.status}</p>
          </div>
        </div>
      </header>

      <main className="quote-main">
        {isPaymentCompleted && (
          <p className="payment-complete-banner" role="status">
            ชำระเงินเรียบร้อยแล้ว
          </p>
        )}
        <OrderPurchaserSummary order={displayOrder} />

        <section className="quote-plans-section" aria-labelledby="quotePlansTitle">
          <h2 id="quotePlansTitle">แผนประกันและผู้เอาประกัน</h2>
          <div className="quote-plan-list">
            {displayOrder.order_plans.map((plan, index) => (
              <OrderPlanSummary key={plan.id} plan={plan} planNumber={index + 1} />
            ))}
          </div>
        </section>

        <section className="quote-total" aria-label="ยอดรวมใบเสนอราคา">
          <span>ยอดรวมทั้งหมด</span>
          <strong>{formatCurrency(displayOrder.total)} บาท</strong>
        </section>

        {actionError && <p className="quote-error" role="alert">{actionError}</p>}

        <div className="quote-actions">
          {isPaymentCompleted ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onHome('ชำระเงินเสร็จสิ้นแล้ว')}
            >
              กลับหน้าหลัก
            </button>
          ) : (
            <>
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
            </>
          )}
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
