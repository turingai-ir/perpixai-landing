import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/i18n/format'
import { durationLabels } from '@/lib/landing/format'
import { useLanding } from '@/lib/landing/client'
import type { Plan } from '@/lib/landing/types'

/** The limits of a subtitle plan, one line each. */
function Limits({ plan }: { plan: Plan }) {
  const { t } = useTranslation('home')
  const limits = plan.studio?.subtitleLimits ?? []
  if (!limits.length) return <p className="text-muted-foreground">{t('plans.caption.unlimited')}</p>
  return (
    <>
      <p className="text-muted-foreground">{t('plans.caption.limits')}</p>
      <ul className="mt-1 list-inside list-disc text-muted-foreground marker:text-accent">
        {limits.map(({ key, value }) => (
          <li key={key}>{t(`plans.studio.${key}`, { value: formatNumber(value) })}</li>
        ))}
      </ul>
    </>
  )
}

/** The subtitle plans: a second product next to the content plans, bought and renewed on its own. Hidden when the API has none. */
export function CaptionPlans({ onChoose }: { onChoose: (planSlug: string) => void }) {
  const { t } = useTranslation('home')
  const { t: tu } = useTranslation()
  const { captionPlans, captionFree } = useLanding()
  if (!captionPlans.length) return null

  return (
    <div id="caption-plans" className="mx-auto mt-20 max-w-6xl">
      <header className="mb-10 text-center">
        <p className="text-sm text-muted-foreground">{t('plans.caption.lead')}</p>
        <h3 className="mt-2 font-poster text-4xl md:text-5xl">{t('plans.caption.title')}</h3>
        <p className="mx-auto mt-4 max-w-xl leading-8 text-muted-foreground">
          {t('plans.caption.body', { adj: durationLabels(captionPlans[0].durationDays, t).adj })}
        </p>
      </header>

      <ul className="mx-auto grid max-w-md gap-6 lg:max-w-3xl lg:grid-cols-2">
        {captionPlans.map((p) => (
          <li key={p.id} data-reveal className="@container flex">
            <article
              className={clsx(
                'flex w-full flex-col rounded-3xl p-6 md:p-7',
                p.recommended ? 'bg-linear-160 from-featured-start via-featured-mid via-55% to-featured-end' : 'bg-muted',
              )}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-poster text-3xl">{p.name}</h4>
                {p.recommended && (
                  <span className="rotate-[-6deg] rounded-md border-2 border-amber/80 px-2.5 py-0.5 text-sm font-bold text-amber">
                    {t('plans.recommended')}
                  </span>
                )}
              </div>
              <p className="mt-2 leading-7 text-muted-foreground">{p.tagline}</p>
              <div className="mt-5 min-h-[1.6rem]">
                {p.wasToman != null && p.offPercent != null && (
                  <span className="flex items-center gap-2 text-sm">
                    <s className="text-subtle-foreground">{formatNumber(p.wasToman)}</s>
                    <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-bold text-primary-soft">
                      {t('plans.percentOff', { percent: tu('percent', { n: formatNumber(p.offPercent) }) })}
                    </span>
                  </span>
                )}
              </div>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 font-poster leading-none">
                <span className="text-4xl leading-none @min-[330px]:text-5xl">{formatNumber(p.priceToman)}</span>
                <span className="text-lg text-muted-foreground">{t('plans.currency')}</span>
                <span className="text-sm text-muted-foreground">/ {durationLabels(p.durationDays, t).noun}</span>
              </p>
              <div className="mt-5 flex-1 border-t border-foreground/10 pt-4 text-sm leading-7">
                <Limits plan={p} />
              </div>
              <button
                type="button"
                onClick={() => onChoose(p.slug)}
                className={clsx(
                  'mt-5 cursor-pointer rounded-full px-5 py-3 text-sm font-bold transition duration-300 hover:-translate-y-0.5 pointer-coarse:min-h-11',
                  p.recommended
                    ? 'bg-brand text-primary-foreground shadow-cta'
                    : 'border border-foreground/25 text-foreground hover:border-foreground/50 hover:bg-white/5',
                )}
              >
                {t('plans.caption.choose', { name: p.name })}
              </button>
            </article>
          </li>
        ))}
      </ul>

      {captionFree?.studio?.subtitleLimits && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t('plans.caption.free', {
            limits: captionFree.studio.subtitleLimits.map(({ key, value }) => t(`plans.studio.${key}`, { value: formatNumber(value) })).join('، '),
          })}
        </p>
      )}
    </div>
  )
}
