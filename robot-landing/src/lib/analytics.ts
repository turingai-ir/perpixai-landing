import { clarityEvent, clarityTag } from './clarity'

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

/** Funnel events. Picked up by GTM / GA4 if present, otherwise a no-op. */
export function track(event: string, params: Record<string, unknown> = {}) {
  window.dataLayer?.push({ event: `perpix_${event}`, ...params })
  clarityEvent(`perpix_${event}`)
  if (typeof params.plan === 'string') clarityTag('plan', params.plan)
  if (process.env.NODE_ENV === 'development') console.debug('[track]', event, params)
}
