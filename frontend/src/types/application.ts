export interface BuyerInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
}

export interface InsuredPerson {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  nationalId: string
}

export type BuyerErrors = Partial<Record<keyof BuyerInfo, string>>
export type InsuredPersonErrors = Partial<Record<keyof Omit<InsuredPerson, 'id'>, string>>
