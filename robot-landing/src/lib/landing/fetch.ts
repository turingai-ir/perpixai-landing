export type LandingEndpoints = { plans: string; captionPlans: string; models: string }

/** The same-origin proxy served by nginx (see nginx.conf): the browser cannot call the API directly, CORS allows only app.perpixai.ir. */
export const proxyEndpoints = (base: string): LandingEndpoints => ({
  plans: `${base}/plans`,
  captionPlans: `${base}/caption-plans`,
  models: `${base}/models`,
})

export async function fetchRawLanding(endpoints: LandingEndpoints, signal: AbortSignal) {
  const get = async (url: string) => {
    const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
    return res.json() as Promise<unknown>
  }
  // The subtitle plans are optional: if only they fail, the page still shows the content plans.
  const [plans, models, captionPlans] = await Promise.all([
    get(endpoints.plans),
    get(endpoints.models),
    get(endpoints.captionPlans).catch(() => null),
  ])
  return { plans, models, captionPlans }
}
