import { useTranslation } from 'react-i18next'
import { ASK_CHIPS, type AskChip, type Cta } from '@/content/intents'
import type { HeroApi } from '@/ui/Hero'
import { useLanding } from '@/lib/landing/client'
import { checkoutUrl } from '@/lib/auth'
import { track } from '@/lib/analytics'
import type { Plan } from '@/lib/landing/types'
import { Choice, Choices, choiceClass } from './Choice'
import { CommandBox } from './CommandBox'
import { scrollToId } from './scroll'

const ASK_STEPS = ['newcomer', 'ask', 'answer', 'need', 'volume', 'offer', 'reveal']

/** A plan's buy button inside the conversation: a link to the app's sign-in with the plan attached. */
function BuyChoice({ plan, primary, index, from }: { plan: Plan; primary?: boolean; index: number; from: string }) {
  const { t } = useTranslation()
  return (
    <a
      href={checkoutUrl(plan)}
      style={{ animationDelay: `${index * 80}ms` }}
      className={choiceClass(primary)}
      onClick={() => track('cta_buy', { plan: plan.slug, kind: plan.kind, price: plan.priceToman, from })}
    >
      {t('hero.cta.buy', { name: plan.name })}
    </a>
  )
}

function CtaButtons({ convo, ctas }: { convo: HeroApi; ctas: Cta[] }) {
  const { t } = useTranslation()
  const { captionPlans } = useLanding()
  const caption = captionPlans.find((p) => p.recommended) ?? captionPlans[0]

  return (
    <Choices>
      {ctas.map((cta, i) => {
        const primary = i === 0
        switch (cta) {
          case 'buyCaption':
            return caption ? <BuyChoice key={cta} plan={caption} primary={primary} index={i} from="pixo" /> : null
          case 'support':
            return (
              <a key={cta} href="/contact/" className={choiceClass(primary)} style={{ animationDelay: `${i * 80}ms` }}>
                {t('hero.cta.support')}
              </a>
            )
          case 'signup':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={convo.toPhone}>
                {t('hero.cta.signup')}
              </Choice>
            )
          case 'demo':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={convo.toDemo}>
                {t('hero.cta.demo')}
              </Choice>
            )
          case 'plans':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={() => convo.showPlans('core')}>
                {t('hero.cta.plans')}
              </Choice>
            )
          case 'plansCaption':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={() => convo.showPlans('caption')}>
                {t('hero.cta.plansCaption')}
              </Choice>
            )
          case 'quiz':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={convo.startQuiz}>
                {t('hero.cta.quiz')}
              </Choice>
            )
          case 'models':
            return (
              <Choice key={cta} primary={primary} index={i} onClick={() => (convo.browse(), scrollToId('models'))}>
                {t('hero.cta.models')}
              </Choice>
            )
          default:
            return (
              <Choice key={cta} primary={primary} index={i} onClick={() => convo.ask(cta.slice(4) as AskChip, false)}>
                {t(`hero.ask.${cta.slice(4) as AskChip}`)}
              </Choice>
            )
        }
      })}
    </Choices>
  )
}

/** Everything of the conversation beyond sign-up and the demos: ask Pixo anything, and let it recommend one plan. */
export function ConversationExtras({ convo }: { convo: HeroApi }) {
  const { t } = useTranslation()
  const { state } = convo
  const { captionPlans } = useLanding()

  return (
    <>
      {state.step === 'ask' && (
        <Choices>
          {ASK_CHIPS.map((id, i) => (
            <Choice key={id} primary={i === 0} index={i} onClick={() => convo.ask(id, false)}>
              {t(`hero.ask.${id}`)}
            </Choice>
          ))}
          <Choice index={ASK_CHIPS.length} onClick={convo.startQuiz}>
            {t('hero.cta.quiz')}
          </Choice>
        </Choices>
      )}

      {state.step === 'answer' && <CtaButtons convo={convo} ctas={state.ctas} />}

      {state.step === 'need' && (
        <Choices>
          <Choice primary onClick={() => convo.chooseKind('core')}>
            {t('hero.need.core')}
          </Choice>
          {captionPlans.length > 0 && (
            <Choice index={1} onClick={() => convo.chooseKind('caption')}>
              {t('hero.need.caption')}
            </Choice>
          )}
        </Choices>
      )}

      {state.step === 'volume' && (
        <Choices>
          {(['light', 'regular', 'heavy'] as const).map((v, i) => (
            <Choice key={v} primary={v === 'regular'} index={i} onClick={() => convo.chooseVolume(v)}>
              {t(`hero.volume.${v}`)}
            </Choice>
          ))}
        </Choices>
      )}

      {state.step === 'offer' && state.offer && (
        <Choices>
          <BuyChoice plan={state.offer} primary index={0} from="pixo-offer" />
          <Choice index={1} onClick={() => convo.showPlans(state.offer?.kind)}>
            {t('hero.cta.compare')}
          </Choice>
        </Choices>
      )}

      {ASK_STEPS.includes(state.step) && <CommandBox onAsk={(text) => convo.ask(text)} />}
    </>
  )
}
