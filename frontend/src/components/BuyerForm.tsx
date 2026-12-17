import type { BuyerErrors, BuyerInfo } from '../types/application'

interface BuyerFormProps {
  buyer: BuyerInfo
  errors: BuyerErrors
  onChange: (field: keyof BuyerInfo, value: string) => void
}

function BuyerForm({ buyer, errors, onChange }: BuyerFormProps) {
  return (
    <section className="application-card" aria-labelledby="buyerTitle">
      <div className="application-section-heading">
        <h2 id="buyerTitle">1. ผู้ซื้อ (ผู้ชำระเงิน)</h2>
        <p>กรอกครั้งเดียว</p>
      </div>

      <div className="buyer-form-grid">
        <label className="form-field">
          <span>ชื่อ <b>*</b></span>
          <input
            autoComplete="given-name"
            value={buyer.firstName}
            onChange={(event) => onChange('firstName', event.target.value)}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? 'buyer-first-name-error' : undefined}
          />
          {errors.firstName && <span className="field-error" id="buyer-first-name-error">{errors.firstName}</span>}
        </label>

        <label className="form-field">
          <span>นามสกุล <b>*</b></span>
          <input
            autoComplete="family-name"
            value={buyer.lastName}
            onChange={(event) => onChange('lastName', event.target.value)}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? 'buyer-last-name-error' : undefined}
          />
          {errors.lastName && <span className="field-error" id="buyer-last-name-error">{errors.lastName}</span>}
        </label>

        <label className="form-field">
          <span>Email <b>*</b></span>
          <input
            type="email"
            autoComplete="email"
            value={buyer.email}
            onChange={(event) => onChange('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'buyer-email-error' : undefined}
          />
          {errors.email && <span className="field-error" id="buyer-email-error">{errors.email}</span>}
        </label>

        <label className="form-field">
          <span>เบอร์โทร <b>*</b></span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            value={buyer.phone}
            onChange={(event) => onChange('phone', event.target.value.replace(/\D/g, '').slice(0, 10))}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'buyer-phone-error' : undefined}
          />
          {errors.phone && <span className="field-error" id="buyer-phone-error">{errors.phone}</span>}
        </label>

        <label className="form-field address-field">
          <span>ที่อยู่จัดส่งกรมธรรม์ <b>*</b></span>
          <textarea
            autoComplete="street-address"
            rows={2}
            value={buyer.address}
            onChange={(event) => onChange('address', event.target.value)}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'buyer-address-error' : undefined}
          />
          {errors.address && <span className="field-error" id="buyer-address-error">{errors.address}</span>}
        </label>
      </div>
    </section>
  )
}

export default BuyerForm
