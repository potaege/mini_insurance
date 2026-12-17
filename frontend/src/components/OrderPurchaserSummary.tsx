import type { CreatedOrder } from '../services/orders'

interface OrderPurchaserSummaryProps {
  order: CreatedOrder
}

function OrderPurchaserSummary({ order }: OrderPurchaserSummaryProps) {
  return (
    <section className="quote-card" aria-labelledby="purchaserSummaryTitle">
      <h2 id="purchaserSummaryTitle">ผู้ชำระเงิน</h2>
      <dl className="quote-details">
        <div>
          <dt>ชื่อ-นามสกุล</dt>
          <dd>{order.purchaser_first_name} {order.purchaser_last_name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{order.purchaser_email}</dd>
        </div>
        <div>
          <dt>เบอร์โทร</dt>
          <dd>{order.purchaser_phone}</dd>
        </div>
        <div>
          <dt>ที่อยู่จัดส่งกรมธรรม์</dt>
          <dd>{order.shipping_address}</dd>
        </div>
      </dl>
    </section>
  )
}

export default OrderPurchaserSummary
