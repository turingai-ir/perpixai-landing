import { i18n } from '@/i18n'
import { formatNumber } from '@/i18n/format'
import { durationLabels, primaryDuration } from '@/lib/landing/format'
import type { LandingData, Plan } from '@/lib/landing/types'
import type { DialogueKey } from '@/content/dialogue'
import { ANSWERS } from '@/content/intents'
import type { IntentId } from '@/lib/intent'

const home = () => i18n.getFixedT(i18n.language, 'home')

/** The subtitle limit a plan leads with ("روزی تا ۱۰ دقیقه ویدیو"), or that it has none. */
function limitText(plan: Plan): string {
  const t = home()
  const first = plan.studio?.subtitleLimits?.[0]
  return first ? t(`plans.studio.${first.key}`, { value: formatNumber(first.value) }) : t('plans.caption.unlimited')
}

const maxOff = (landing: LandingData) => Math.max(0, ...[...landing.plans, ...landing.captionPlans].map((p) => p.offPercent ?? 0))

/**
 * Pixo's answer to an intent, built from the live plans: which line to say and the numbers that fill it. An answer that would
 * need data the API did not give (no discount, no free plan, no subtitle plan) falls back to the closest one that does not.
 */
export function answerFor(intent: IntentId, landing: LandingData): { line: DialogueKey; params: Record<string, string> } {
  const t = home()
  const off = maxOff(landing)
  const params = {
    models: formatNumber(landing.models.length),
    minPrice: formatNumber(landing.plans[0].priceToman),
    noun: durationLabels(primaryDuration(landing), t).noun,
    captionPrice: landing.captionPlans[0] ? formatNumber(landing.captionPlans[0].priceToman) : '',
    freeTokens: landing.freePlan ? formatNumber(landing.freePlan.credits) : '',
    maxOff: off ? i18n.t('percent', { n: formatNumber(off) }) : '',
  }
  let line = ANSWERS[intent].line
  if (intent === 'subtitle' && !landing.captionPlans.length) line = 'ansPrice'
  if (intent === 'discount' && !off) line = 'ansPrice'
  if (intent === 'free' && !landing.freePlan) line = 'ansSignup'
  return { line, params }
}

/** Which paid plan fits how much someone makes: the cheapest for now and then, the recommended one for steady work, the top one for heavy use. */
export type Volume = 'light' | 'regular' | 'heavy'

export function planForVolume(landing: LandingData, volume: Volume): Plan {
  const { plans } = landing
  if (volume === 'light') return plans[0]
  if (volume === 'heavy') return plans[plans.length - 1]
  return plans.find((p) => p.recommended) ?? plans[Math.min(1, plans.length - 1)]
}

/** The line that recommends a plan, with its numbers. */
export function offerFor(plan: Plan): { line: DialogueKey; params: Record<string, string> } {
  const t = home()
  return {
    line: plan.kind === 'caption' ? 'offerCaption' : 'offerCore',
    params: {
      plan: plan.name,
      price: formatNumber(plan.priceToman),
      noun: durationLabels(plan.durationDays, t).noun,
      tokens: formatNumber(plan.credits),
      limit: limitText(plan),
    },
  }
}
