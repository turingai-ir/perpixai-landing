import type { DialogueKey } from './dialogue'
import type { IntentId } from '@/lib/intent'

/** What Pixo can offer after an answer. The first one is the primary button. */
/** The questions that have a button. */
export type AskChip = 'what' | 'subtitle' | 'price' | 'free'

export type Cta = 'signup' | 'demo' | 'plans' | 'plansCaption' | 'buyCaption' | 'quiz' | 'models' | 'support' | `ask:${AskChip}`

/** Pixo's answer to each intent (a line of dialogue.ts) and the next steps it offers: every answer ends on one that sells. */
export const ANSWERS: Record<IntentId, { line: DialogueKey; ctas: Cta[] }> = {
  what: { line: 'ansWhat', ctas: ['signup', 'demo', 'plans'] },
  image: { line: 'ansImage', ctas: ['demo', 'signup', 'plans'] },
  video: { line: 'ansVideo', ctas: ['demo', 'signup', 'plans'] },
  subtitle: { line: 'ansSubtitle', ctas: ['buyCaption', 'plansCaption', 'signup'] },
  price: { line: 'ansPrice', ctas: ['quiz', 'plans', 'signup'] },
  discount: { line: 'ansDiscount', ctas: ['plans', 'quiz', 'signup'] },
  free: { line: 'ansFree', ctas: ['signup', 'demo', 'plans'] },
  signup: { line: 'ansSignup', ctas: ['signup', 'demo'] },
  login: { line: 'ansSignup', ctas: ['signup'] },
  pay: { line: 'ansPay', ctas: ['quiz', 'plans'] },
  models: { line: 'ansModels', ctas: ['demo', 'models', 'signup'] },
  support: { line: 'ansSupport', ctas: ['support', 'quiz'] },
  demo: { line: 'ansDemo', ctas: [] },
  quiz: { line: 'needKind', ctas: [] },
}

/** When nothing matched. */
export const UNKNOWN_CTAS: Cta[] = ['quiz', 'ask:subtitle', 'ask:price', 'ask:what']
/** The questions offered as buttons when Pixo asks "what do you want to know?". */
export const ASK_CHIPS: AskChip[] = ['what', 'subtitle', 'price', 'free']
