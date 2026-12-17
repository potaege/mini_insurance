import type { InsuredPerson, InsuredPersonErrors } from '../types/application'
import { getTodayDateValue } from '../utils/applicationValidation'

interface InsuredPersonFormProps {
  person: InsuredPerson
  errors: InsuredPersonErrors
  personNumber: number
  onChange: (field: keyof Omit<InsuredPerson, 'id'>, value: string) => void
  onRemove: () => void
}

function InsuredPersonForm({
  person,
  errors,
  personNumber,
  onChange,
  onRemove,
}: InsuredPersonFormProps) {
  return (
    <fieldset className="insured-person-form">
      <legend>ผู้เอาประกัน {personNumber}</legend>
      <button type="button" className="remove-person" onClick={onRemove}>
        ลบรายชื่อนี้
      </button>

      <div className="insured-form-grid">
        <label className="form-field">
          <span>ชื่อ <b>*</b></span>
          <input
            autoComplete="given-name"
            value={person.firstName}
            onChange={(event) => onChange('firstName', event.target.value)}
            aria-invalid={Boolean(errors.firstName)}
          />
          {errors.firstName && <span className="field-error">{errors.firstName}</span>}
        </label>

        <label className="form-field">
          <span>นามสกุล <b>*</b></span>
          <input
            autoComplete="family-name"
            value={person.lastName}
            onChange={(event) => onChange('lastName', event.target.value)}
            aria-invalid={Boolean(errors.lastName)}
          />
          {errors.lastName && <span className="field-error">{errors.lastName}</span>}
        </label>

        <label className="form-field">
          <span>วันเกิด <b>*</b></span>
          <input
            type="date"
            max={getTodayDateValue()}
            value={person.dateOfBirth}
            onChange={(event) => onChange('dateOfBirth', event.target.value)}
            aria-invalid={Boolean(errors.dateOfBirth)}
          />
          {errors.dateOfBirth && <span className="field-error">{errors.dateOfBirth}</span>}
        </label>

        <label className="form-field">
          <span>เลขบัตรประชาชน <b>*</b></span>
          <input
            inputMode="numeric"
            autoComplete="off"
            maxLength={13}
            value={person.nationalId}
            onChange={(event) => onChange('nationalId', event.target.value.replace(/\D/g, '').slice(0, 13))}
            aria-invalid={Boolean(errors.nationalId)}
          />
          {errors.nationalId && <span className="field-error">{errors.nationalId}</span>}
        </label>
      </div>
    </fieldset>
  )
}

export default InsuredPersonForm
