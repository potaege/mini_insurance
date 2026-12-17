import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import BuyerForm from '../components/BuyerForm'
import InsuredPlanCard from '../components/InsuredPlanCard'
import { createOrder } from '../services/orders'
import type { CreatedOrder } from '../services/orders'
import type { BuyerInfo, InsuredPerson, InsuredPersonErrors } from '../types/application'
import type { InsurancePlan } from '../types/plan'
import {
  validateBuyer,
  validateInsuredPerson,
} from '../utils/applicationValidation'

interface InsuranceApplicationPageProps {
  plans: InsurancePlan[]
  onBack: () => void
  onCreated: (order: CreatedOrder) => void
}

const EMPTY_BUYER: BuyerInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
}

function InsuranceApplicationPage({ plans, onBack, onCreated }: InsuranceApplicationPageProps) {
  const [buyer, setBuyer] = useState(EMPTY_BUYER)
  const [peopleByPlan, setPeopleByPlan] = useState<Record<number, InsuredPerson[]>>({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const nextPersonId = useRef(1)

  const buyerErrors = useMemo(
    () => hasSubmitted ? validateBuyer(buyer) : {},
    [buyer, hasSubmitted],
  )
  const errorsByPlan = useMemo(() => {
    if (!hasSubmitted) return {}
    return Object.fromEntries(plans.map((plan) => [
      plan.id,
      (peopleByPlan[plan.id] ?? []).reduce<Record<string, InsuredPersonErrors>>((errors, person) => {
        errors[person.id] = validateInsuredPerson(person, plan)
        return errors
      }, {}),
    ]))
  }, [hasSubmitted, peopleByPlan, plans])

  function updateBuyer(field: keyof BuyerInfo, value: string) {
    setBuyer((current) => ({ ...current, [field]: value }))
    setSubmitError('')
  }

  function addInsuredPerson(planId: number) {
    const person: InsuredPerson = {
      id: `insured-${nextPersonId.current}`,
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      nationalId: '',
    }
    nextPersonId.current += 1
    setPeopleByPlan((current) => ({
      ...current,
      [planId]: [...(current[planId] ?? []), person],
    }))
    setSubmitError('')
  }

  function updateInsuredPerson(
    planId: number,
    personId: string,
    field: keyof Omit<InsuredPerson, 'id'>,
    value: string,
  ) {
    setPeopleByPlan((current) => ({
      ...current,
      [planId]: (current[planId] ?? []).map((person) => (
        person.id === personId ? { ...person, [field]: value } : person
      )),
    }))
    setSubmitError('')
  }

  function removeInsuredPerson(planId: number, personId: string) {
    setPeopleByPlan((current) => ({
      ...current,
      [planId]: (current[planId] ?? []).filter((person) => person.id !== personId),
    }))
    setSubmitError('')
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setHasSubmitted(true)
    setSubmitError('')

    const buyerIsValid = Object.keys(validateBuyer(buyer)).length === 0
    const insuredPeopleAreValid = plans.every((plan) => {
      const people = peopleByPlan[plan.id] ?? []
      return people.length > 0
        && people.every((person) => Object.keys(validateInsuredPerson(person, plan)).length === 0)
    })

    if (buyerIsValid && insuredPeopleAreValid) {
      setIsSubmitting(true)
      try {
        const order = await createOrder({
          purchaser_first_name: buyer.firstName.trim(),
          purchaser_last_name: buyer.lastName.trim(),
          purchaser_email: buyer.email.trim(),
          purchaser_phone: buyer.phone,
          shipping_address: buyer.address.trim(),
          order_plans: plans.map((plan) => ({
            plan_id: plan.id,
            plan_name: plan.name,
            insureds: (peopleByPlan[plan.id] ?? []).map((person) => ({
              first_name: person.firstName.trim(),
              last_name: person.lastName.trim(),
              birthday: person.dateOfBirth,
              national_id: person.nationalId,
            })),
          })),
        })
        onCreated(order)
      } catch (reason) {
        setSubmitError(reason instanceof Error ? reason.message : 'ไม่สามารถสร้างคำสั่งซื้อได้')
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <>
      <header className="header application-header">
        <div className="application-header-content">
          <button type="button" className="btn-link back-button" onClick={onBack}>
            ← กลับไปเลือกแผน
          </button>
          <div>
            <h1>กรอกข้อมูลผู้ซื้อและผู้เอาประกัน</h1>
            <p className="muted">กรอกข้อมูลให้ครบก่อนดำเนินการต่อ</p>
          </div>
        </div>
      </header>

      <main className="application-main">
        <form noValidate onSubmit={submitOrder}>
          <fieldset className="application-fields" disabled={isSubmitting}>
            <BuyerForm
              buyer={buyer}
              errors={buyerErrors}
              onChange={updateBuyer}
            />

            <section className="insured-section" aria-labelledby="insuredTitle">
              <h2 id="insuredTitle">2. ผู้เอาประกัน</h2>
              <div className="insured-plan-list">
                {plans.map((plan, index) => {
                  const people = peopleByPlan[plan.id] ?? []
                  return (
                    <InsuredPlanCard
                      key={plan.id}
                      plan={plan}
                      planNumber={index + 1}
                      people={people}
                      errorsByPerson={errorsByPlan[plan.id] ?? {}}
                      hasMissingPersonError={hasSubmitted && people.length === 0}
                      onAdd={() => addInsuredPerson(plan.id)}
                      onChangePerson={(personId, field, value) => (
                        updateInsuredPerson(plan.id, personId, field, value)
                      )}
                      onRemovePerson={(personId) => removeInsuredPerson(plan.id, personId)}
                    />
                  )
                })}
              </div>
            </section>
          </fieldset>

          {submitError && <p className="field-error" role="alert">{submitError}</p>}

          <div className="application-actions">
            <button type="button" className="btn btn-outline" onClick={onBack}>
              กลับไปเลือกแผน
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'กำลังสร้างคำสั่งซื้อ...' : 'ยืนยันและสร้างคำสั่งซื้อ'}
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

export default InsuranceApplicationPage
