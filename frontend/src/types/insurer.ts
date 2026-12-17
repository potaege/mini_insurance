export interface InsuranceCompany {
  id: number
  name: string
}

export interface Insurer extends InsuranceCompany {
  created_at: string
  updated_at: string
}
