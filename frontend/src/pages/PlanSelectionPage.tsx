import { useEffect, useState } from 'react'
import PlanSelector from '../components/PlanSelector'
import { getCategories } from '../services/categories'
import { getInsurers } from '../services/insurers'
import { getPlans } from '../services/plans'
import { getCoverages } from '../services/coverages'
import InsuranceApplicationPage from './InsuranceApplicationPage'
import OrderQuotePage from './OrderQuotePage'
import type { InsuranceCategory } from '../types/category'
import type { InsuranceCompany } from '../types/insurer'
import type { CoverageOption, InsurancePlan } from '../types/plan'
import type { CreatedOrder } from '../services/orders'

interface PlanSelectionData {
  insurers: InsuranceCompany[]
  categories: InsuranceCategory[]
  coverages: CoverageOption[]
  plans: InsurancePlan[]
}

function PlanSelectionPage() {
  const [data, setData] = useState<PlanSelectionData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [applicationPlans, setApplicationPlans] = useState<InsurancePlan[] | null>(null)
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null)
  const [selectorKey, setSelectorKey] = useState(0)
  const [homeMessage, setHomeMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError('')

    Promise.all([
      getInsurers(controller.signal),
      getCategories(controller.signal),
      getCoverages(controller.signal),
      getPlans(controller.signal),
    ])
      .then(([insurers, categories, coverages, plans]) => {
        if (!controller.signal.aborted) setData({ insurers, categories, coverages, plans })
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'ไม่สามารถโหลดข้อมูลแผนประกันได้')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  if (isLoading) {
    return <main className="page-state" role="status">กำลังโหลดรายการแผนประกัน...</main>
  }

  if (error || !data) {
    return (
      <main className="page-state page-error" role="alert">
        <p>{error || 'ไม่พบข้อมูลแผนประกัน'}</p>
        <button className="btn btn-primary" onClick={() => setReloadKey((key) => key + 1)}>
          ลองอีกครั้ง
        </button>
      </main>
    )
  }

  function returnHome(message = '') {
    setCreatedOrder(null)
    setApplicationPlans(null)
    setSelectorKey((key) => key + 1)
    setHomeMessage(message)
  }

  return (
    <>
      {homeMessage && (
        <p className="application-success home-success" role="status">{homeMessage}</p>
      )}
      <div hidden={applicationPlans !== null || createdOrder !== null}>
        <PlanSelector
          key={selectorKey}
          plans={data.plans}
          companyOptions={data.insurers.map((insurer) => insurer.name)}
          typeOptions={data.categories.map((category) => category.name)}
          coverageOptions={data.coverages}
          onContinue={(selectedPlans) => {
            setHomeMessage('')
            setApplicationPlans(selectedPlans)
          }}
        />
      </div>
      {applicationPlans && !createdOrder && (
        <InsuranceApplicationPage
          plans={applicationPlans}
          onBack={() => setApplicationPlans(null)}
          onCreated={setCreatedOrder}
        />
      )}
      {createdOrder && <OrderQuotePage order={createdOrder} onHome={returnHome} />}
    </>
  )
}

export default PlanSelectionPage
