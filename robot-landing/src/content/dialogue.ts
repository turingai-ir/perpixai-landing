import { i18n } from '@/i18n'

/**
 * Everything Pixo says. Each line's `id` is also its audio file name:
 * public/audio/<lang>/<id>.mp3 (made with ElevenLabs). The spoken text is a translation
 * (`locales/<lang>/dialogue.json`, `lines.<id>`); `direction` is the English acting note for the voice session.
 * Missing audio is fine — the subtitle still shows and the machine "speaks" with a simulated envelope.
 */
export type Line = {
  id: string
  text: string
  direction: string
  /** Built from live data (prices, counts): there is no recording of it, so it is shown and "spoken" with the simulated voice. */
  silent?: boolean
}

type LineId =
  | 'intro-1'
  | 'intro-2'
  | 'greet-1'
  | 'greet-2'
  | 'greet-3'
  | 'back-1'
  | 'back-2'
  | 'login-1'
  | 'new-1'
  | 'phone-1'
  | 'phone-bad'
  | 'signup-1'
  | 'demo-ask'
  | 'compute-1'
  | 'compute-2'
  | 'reveal-1'
  | 'reveal-2'
  | 'scroll-1'
  | 'nudge-1'
  | 'nudge-2'
  | 'ask-1'
  | 'ans-what'
  | 'ans-image'
  | 'ans-video'
  | 'ans-subtitle'
  | 'ans-price'
  | 'ans-discount'
  | 'ans-free'
  | 'ans-signup'
  | 'ans-pay'
  | 'ans-models'
  | 'ans-support'
  | 'ans-demo'
  | 'ans-unknown'
  | 'need-kind'
  | 'need-volume'
  | 'offer-core'
  | 'offer-caption'

type Script = { id: LineId; direction: string; silent?: boolean }

const script = {
  intro: [
    { id: 'intro-1', direction: 'Surprised, waking up, then proud. Warm, playful.' },
    { id: 'intro-2', direction: 'Energetic, like a machine powering up. Friendly.' },
  ],
  greetNew: [
    { id: 'greet-1', direction: 'Casual, curious question.' },
    { id: 'greet-2', direction: 'Light, a bit cheeky.' },
    { id: 'greet-3', direction: 'Friendly and inviting.' },
  ],
  greetBack: [
    { id: 'back-1', direction: 'Happy recognition, upbeat.' },
    { id: 'back-2', direction: 'Teasing, smiling voice.' },
  ],
  toLogin: [{ id: 'login-1', direction: 'Quick, satisfied.' }],
  newcomer: [{ id: 'new-1', direction: 'Excited, clear, a little salesy but charming.' }],
  askPhone: [{ id: 'phone-1', direction: 'Confident, reassuring.' }],
  badPhone: [{ id: 'phone-bad', direction: 'Gentle, a little funny, not scolding.' }],
  toSignup: [{ id: 'signup-1', direction: 'Celebratory.' }],
  demoAsk: [{ id: 'demo-ask', direction: 'Showman, inviting.' }],
  computing: [
    { id: 'compute-1', direction: 'Concentrated, building tension.' },
    { id: 'compute-2', direction: 'Whispery, mysterious.' },
  ],
  reveal: [
    { id: 'reveal-1', direction: 'Proud reveal, then a direct invitation.' },
    { id: 'reveal-2', direction: 'Amazed, then encouraging.' },
  ],
  scrollMore: [{ id: 'scroll-1', direction: 'Relaxed, easygoing.' }],
  nudge: [
    { id: 'nudge-1', direction: 'Playful nudge.' },
    { id: 'nudge-2', direction: 'Cheeky.' },
  ],
  // Ask me anything: the visitor types or taps a question, Pixo answers and always ends on a next step.
  askOpen: [{ id: 'ask-1', direction: 'Inviting, like a shop assistant who is happy to help.', silent: true }],
  ansWhat: [{ id: 'ans-what', direction: 'Proud, quick list of what I can do.', silent: true }],
  ansImage: [{ id: 'ans-image', direction: 'Excited, creative.', silent: true }],
  ansVideo: [{ id: 'ans-video', direction: 'Showman.', silent: true }],
  ansSubtitle: [{ id: 'ans-subtitle', direction: 'Helpful, confident.', silent: true }],
  ansPrice: [{ id: 'ans-price', direction: 'Clear and honest, not pushy.', silent: true }],
  ansDiscount: [{ id: 'ans-discount', direction: 'Happy to share good news.', silent: true }],
  ansFree: [{ id: 'ans-free', direction: 'Generous, reassuring.', silent: true }],
  ansSignup: [{ id: 'ans-signup', direction: 'Reassuring, quick.', silent: true }],
  ansPay: [{ id: 'ans-pay', direction: 'Calm, trustworthy.', silent: true }],
  ansModels: [{ id: 'ans-models', direction: 'Proud.', silent: true }],
  ansSupport: [{ id: 'ans-support', direction: 'Caring.', silent: true }],
  ansDemo: [{ id: 'ans-demo', direction: 'Showman, inviting.', silent: true }],
  ansUnknown: [{ id: 'ans-unknown', direction: 'Gentle, a little funny, offering options.', silent: true }],
  needKind: [{ id: 'need-kind', direction: 'Curious, like a good advisor.', silent: true }],
  needVolume: [{ id: 'need-volume', direction: 'Curious, easy.', silent: true }],
  offerCore: [{ id: 'offer-core', direction: 'Confident recommendation, warm.', silent: true }],
  offerCaption: [{ id: 'offer-caption', direction: 'Confident recommendation, warm.', silent: true }],
} satisfies Record<string, Script[]>

export type DialogueKey = keyof typeof script

/** The line with its text in the current language. */
const resolve = ({ id, direction, silent }: Script, params: Record<string, string> = {}): Line => ({
  id,
  direction,
  ...(silent ? { silent } : {}),
  text: i18n.t(`lines.${id}`, { ns: 'dialogue', ...params }),
})

/** Lines of a group in the current language (read at call time, so a language switch is picked up). */
export const lines = (key: DialogueKey): Line[] => script[key].map((line) => resolve(line))

/** One line of a group; `params` fill the {{placeholders}} of lines built from live data (prices, counts). */
export const pick = (key: DialogueKey, params?: Record<string, string>): Line => {
  const group = script[key]
  return resolve(group[Math.floor(Math.random() * group.length)], params)
}

/** Pixo's name and title in the current language. */
export const character = () => ({
  name: i18n.t('character.name', { ns: 'dialogue' }),
  title: i18n.t('character.title', { ns: 'dialogue' }),
})
