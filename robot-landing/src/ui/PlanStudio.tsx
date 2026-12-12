import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/i18n/format'
import type { StudioBenefits } from '@/lib/landing/types'

/** The studio part of a plan ticket: that the plan opens the studio, and what it allows for subtitles. */
export function PlanStudio({ studio }: { studio: StudioBenefits }) {
  const { t } = useTranslation('home')
  const { subtitleLimits } = studio

  return (
    <div className="mt-5 border-t border-foreground/10 pt-4 text-sm leading-7">
      <h4 className="font-bold text-foreground">{t('plans.studio.title')}</h4>
      {subtitleLimits && (
        <p className="text-muted-foreground">{t(subtitleLimits.length ? 'plans.studio.subtitles' : 'plans.studio.subtitlesUnlimited')}</p>
      )}
      {!!subtitleLimits?.length && (
        <ul className="mt-1 list-inside list-disc text-muted-foreground marker:text-accent">
          {subtitleLimits.map(({ key, value }) => (
            <li key={key}>{t(`plans.studio.${key}`, { value: formatNumber(value) })}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
