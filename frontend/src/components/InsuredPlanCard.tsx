import InsuredPersonForm from './InsuredPersonForm'
import type { InsuredPerson, InsuredPersonErrors } from '../types/application'
import type { InsurancePlan } from '../types/plan'

interface InsuredPlanCardProps {
  plan: InsurancePlan
  planNumber: number
  people: InsuredPerson[]
  errorsByPerson: Record<string, InsuredPersonErrors>
  hasMissingPersonError: boolean
  onAdd: () => void
  onChangePerson: (
    personId: string,
    field: keyof Omit<InsuredPerson, 'id'>,
    value: string,
  ) => void
  onRemovePerson: (personId: string) => void
}

function InsuredPlanCard({
  plan,
  planNumber,
  people,
  errorsByPerson,
  hasMissingPersonError,
  onAdd,
  onChangePerson,
  onRemovePerson,
}: InsuredPlanCardProps) {
  const ageRange = plan.minAge !== null && plan.maxAge !== null
    ? `รับอายุ ${plan.minAge}–${plan.maxAge} ปี`
    : 'ไม่ระบุช่วงอายุ'
  const coverageSummary = plan.coverages.length
    ? `วงเงินคุ้มครองสูงสุด ${plan.cover.toLocaleString('en-US')} บาท`
    : 'ยังไม่มีข้อมูลวงเงินคุ้มครอง'

  return (
    <article className="insured-plan-card">
      <header className="insured-plan-heading">
        <span className="plan-number">{planNumber}</span>
        <div className="insured-plan-title">
          <h3>{plan.name}</h3>
          <p>
            {plan.company} · {plan.type} · {coverageSummary} · {ageRange}
          </p>
        </div>
        <div className="plan-starting-price">
          <span>เริ่มต้น ปีละ / คน</span>
          <strong>{plan.price === null ? 'ไม่ระบุ' : `${plan.price.toLocaleString('en-US')} บาท`}</strong>
        </div>
      </header>

      <div className="insured-plan-body">
        {people.length === 0 && (
          <p className={hasMissingPersonError ? 'no-people field-error' : 'no-people'}>
            {hasMissingPersonError
              ? 'กรุณาเพิ่มผู้เอาประกันอย่างน้อย 1 คนในแผนนี้'
              : 'ยังไม่มีผู้เอาประกันในแผนนี้'}
          </p>
        )}

        {people.map((person, index) => (
          <InsuredPersonForm
            key={person.id}
            person={person}
            errors={errorsByPerson[person.id] ?? {}}
            personNumber={index + 1}
            onChange={(field, value) => onChangePerson(person.id, field, value)}
            onRemove={() => onRemovePerson(person.id)}
          />
        ))}

        <button type="button" className="btn btn-outline add-person-button" onClick={onAdd}>
          + เพิ่มคน
        </button>
      </div>
    </article>
  )
}

export default InsuredPlanCard
