import type { BuyerErrors, BuyerInfo, InsuredPerson, InsuredPersonErrors } from '../types/application'
import type { InsurancePlan } from '../types/plan'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\d{10}$/
const NATIONAL_ID_PATTERN = /^\d{13}$/

export function getAge(dateOfBirth: string): number | null {
  const [year, month, day] = dateOfBirth.split('-').map(Number)
  if (!year || !month || !day) return null

  const birthday = new Date(year, month - 1, day)
  if (birthday.getFullYear() !== year
    || birthday.getMonth() !== month - 1
    || birthday.getDate() !== day) {
    return null
  }

  const today = new Date()
  let age = today.getFullYear() - year
  if (today.getMonth() < month - 1
    || (today.getMonth() === month - 1 && today.getDate() < day)) {
    age -= 1
  }

  return age
}

export function getTodayDateValue(): string {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

export function validateBuyer(buyer: BuyerInfo): BuyerErrors {
  const errors: BuyerErrors = {}
  if (!buyer.firstName.trim()) errors.firstName = 'กรุณากรอกชื่อ'
  if (!buyer.lastName.trim()) errors.lastName = 'กรุณากรอกนามสกุล'
  if (!EMAIL_PATTERN.test(buyer.email.trim())) errors.email = 'กรุณากรอก Email ให้ถูกต้อง'
  if (!PHONE_PATTERN.test(buyer.phone)) errors.phone = 'กรุณากรอกเบอร์โทรเป็นตัวเลข 10 หลัก'
  if (!buyer.address.trim()) errors.address = 'กรุณากรอกที่อยู่จัดส่งกรมธรรม์'
  return errors
}

export function validateInsuredPerson(
  person: InsuredPerson,
  plan: InsurancePlan,
): InsuredPersonErrors {
  const errors: InsuredPersonErrors = {}
  if (!person.firstName.trim()) errors.firstName = 'กรุณากรอกชื่อ'
  if (!person.lastName.trim()) errors.lastName = 'กรุณากรอกนามสกุล'
  if (!person.dateOfBirth) {
    errors.dateOfBirth = 'กรุณาเลือกวันเกิด'
  } else {
    const age = getAge(person.dateOfBirth)
    if (age === null) {
      errors.dateOfBirth = 'กรุณากรอกวันเกิดให้ถูกต้อง'
    } else if (person.dateOfBirth > getTodayDateValue()) {
      errors.dateOfBirth = 'วันเกิดต้องไม่เป็นวันในอนาคต'
    } else if (
      (plan.minAge !== null && age < plan.minAge)
      || (plan.maxAge !== null && age > plan.maxAge)
    ) {
      const ageRange = plan.minAge !== null && plan.maxAge !== null
        ? `${plan.minAge}–${plan.maxAge} ปี`
        : plan.minAge !== null
          ? `ตั้งแต่ ${plan.minAge} ปี`
          : `ไม่เกิน ${plan.maxAge} ปี`
      errors.dateOfBirth = `อายุต้องอยู่ในช่วง ${ageRange}`
    }
  }
  if (!NATIONAL_ID_PATTERN.test(person.nationalId)) {
    errors.nationalId = 'กรุณากรอกเลขบัตรประชาชนเป็นตัวเลข 13 หลัก'
  }
  return errors
}
