type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] }

declare global {
  interface Window {
    clarity?: ClarityFn
  }
}

const PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID
/** Off in development unless NEXT_PUBLIC_CLARITY_IN_DEV=true, and off while no project id is configured. */
const ENABLED = Boolean(PROJECT_ID) && (process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_CLARITY_IN_DEV === 'true')

/** Loads Microsoft Clarity once the page is idle, so it never competes with the first paint or the 3D stage. */
export function startClarity() {
  if (!ENABLED || window.clarity) return
  const load = () => {
    // The official loader: a queueing stub first, then the tag script.
    const clarity: ClarityFn = (...args) => {
      ;(clarity.q = clarity.q ?? []).push(args)
    }
    window.clarity = clarity
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.clarity.ms/tag/${PROJECT_ID}`
    document.head.appendChild(script)
    clarity('set', 'site', 'landing')
  }
  if (document.readyState === 'complete') setTimeout(load, 0)
  else window.addEventListener('load', () => setTimeout(load, 0), { once: true })
}

/** A named moment to filter sessions by. A no-op until Clarity has loaded. */
export function clarityEvent(name: string) {
  window.clarity?.('event', name)
}

/** A filter dimension. Values must carry no personal data. */
export function clarityTag(key: string, value: string) {
  window.clarity?.('set', key, value)
}
