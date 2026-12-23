/** Raw shapes of the Perpix API (only the fields the landing reads). */
export type PlanKind = 'core' | 'caption'

export type ApiPlan = {
  /** core = content generation (images, videos, wallet charge); caption = the monthly subtitle plan */
  kind: PlanKind
  name: string
  display_name: string
  description: string
  base_price_irr: number
  discounted_price_irr: number
  duration_days: number
  /** micro-USD of initial wallet charge that comes with the plan (null/absent on subtitle plans) */
  balance_gift_amount_usdmicro: number
  is_active: boolean
  is_recommended: boolean
  is_default: boolean
  scopes: string[]
  allowed_models: string[]
  settings?: unknown
}

export type ApiTokenRates = {
  input: number
  output: number
  cache_read?: number | null
  cache_creation?: number | null
}

export type ApiModel = {
  name: string
  model_owner: string
  display_name: string
  description: string
  supported_inputs: string[]
  supported_outputs: string[]
  /** micro-USD per generation, cheapest and most expensive configuration */
  min_cost: number
  max_cost: number
  customer_pricing?: ApiTokenRates | null
  official_pricing?: ApiTokenRates | null
  tags?: string[]
}

export type ModelInput = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO'
export type ModelKind = 'image' | 'video'

/** What a plan gives in the studio. */
export type StudioLimitKey = 'videoMinutes' | 'dailyCount' | 'dailyMinutes' | 'monthlyMinutes'

export type StudioBenefits = {
  /** null: the plan cannot make subtitles. An empty list: it can, with no limit. */
  subtitleLimits: { key: StudioLimitKey; value: number }[] | null
}

/** What the page renders. All money is already converted: Toman for prices, "credits" (= micro-USD / 1000) for balances. */
export type Plan = {
  kind: PlanKind
  /** API plan name, e.g. CREATOR_PLUS */
  id: string
  /** stable id used by analytics: economy | creator | pro | free (falls back to the API name) */
  slug: string
  name: string
  tagline: string
  priceToman: number
  /** price before the discount, only when there is one */
  wasToman?: number
  offPercent?: number
  credits: number
  durationDays: number
  recommended: boolean
  free: boolean
  studio: StudioBenefits | null
}

export type Model = {
  id: string
  owner: string
  name: string
  description: string
  inputs: ModelInput[]
  kind: ModelKind
  /** starting price per generation, in credits (used only for ordering inside each group) */
  minCredits: number
  /** conservative discount percent vs official/main provider price, when provided by the API */
  discountPercent: number | null
}

export type LandingData = {
  /** paid plans, cheapest first */
  plans: Plan[]
  /** the default (price 0) plan, if the API has one */
  freePlan: Plan | null
  /** paid subtitle plans, cheapest first (empty when the API has none: the section is then hidden) */
  captionPlans: Plan[]
  /** the default subtitle plan, if there is one */
  captionFree: Plan | null
  /** images first, then videos; cheapest first inside each group */
  models: Model[]
  /** 'snapshot' = baked at build time; 'live' = refreshed in the browser from the API proxy */
  source: 'live' | 'snapshot'
  fetchedAt: string
}
