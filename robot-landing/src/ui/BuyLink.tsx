import type { ReactNode } from 'react'
import { checkoutUrl } from '@/lib/auth'
import { track } from '@/lib/analytics'
import type { Plan } from '@/lib/landing/types'

/** The "buy" button of a plan: a real link to the app's sign-in with the plan attached, so it works without JS and in a new tab. */
export function BuyLink({ plan, className, children }: { plan: Plan; className: string; children: ReactNode }) {
  return (
    <a
      href={checkoutUrl(plan)}
      className={className}
      onClick={() => track('cta_buy', { plan: plan.slug, kind: plan.kind, price: plan.priceToman })}
    >
      {children}
    </a>
  )
}
