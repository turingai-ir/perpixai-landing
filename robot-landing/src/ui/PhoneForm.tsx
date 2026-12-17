import { useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'
import { Trans, useTranslation } from 'react-i18next'

const PERSIAN_DIGITS = /[۰-۹]/g
const ARABIC_DIGITS = /[٠-٩]/g

function normalizePhoneInput(raw: string): string {
  return raw
    .replace(PERSIAN_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\s\-()]/g, '')
}

/** Inline phone capture — stacked cleanly on mobile, pill on wider screens. */
export function PhoneForm({ onSubmit, error }: { onSubmit: (v: string) => void; error: boolean }) {
  const { t } = useTranslation()
  const [value, setValue] = useState('')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = input.current
    if (!el) return
    el.focus()
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 150)
    return () => window.clearTimeout(timer)
  }, [])

  const link = 'text-foreground/90 underline underline-offset-4 hover:text-foreground'

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit(normalizePhoneInput(value))
        }}
        className={clsx(
          'word mt-4 flex w-full max-w-md flex-col gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:p-1.5',
          'sm:border-brand',
          error && 'shake',
        )}
      >
        <label htmlFor="phone" className="sr-only">
          {t('phone.label')}
        </label>
        <input
          ref={input}
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          data-clarity-mask="true"
          dir="ltr"
          placeholder={t('phone.placeholder')}
          value={value}
          onFocus={(e) => {
            const target = e.currentTarget
            window.setTimeout(() => {
              target.scrollIntoView({ block: 'center', behavior: 'smooth' })
            }, 250)
          }}
          onChange={(e) => setValue(normalizePhoneInput(e.target.value))}
          className="border-brand h-12 w-full min-w-0 rounded-2xl bg-background/80 px-4 text-center text-base tracking-wider text-foreground outline-none placeholder:text-muted-foreground/50 sm:h-auto sm:flex-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:text-start sm:text-lg"
        />
        <button
          type="submit"
          className="bg-brand h-12 w-full shrink-0 cursor-pointer rounded-2xl px-6 font-semibold text-primary-foreground sm:h-auto sm:w-auto sm:rounded-full sm:py-3"
        >
          {t('phone.submit')}
        </button>
      </form>
      {error && (
        <p role="alert" className="word mt-2 max-w-md px-2 text-xs font-medium text-red-400">
          شماره موبایل معتبر نیست (مثال: 09123456789)
        </p>
      )}
      <p className="word mt-3 max-w-md px-2 text-xs leading-6 text-muted-foreground">
        <Trans
          i18nKey="phone.consent"
          components={{
            terms: <a href="/terms/" target="_blank" rel="noopener" className={link} />,
            privacy: <a href="/privacy/" target="_blank" rel="noopener" className={link} />,
          }}
        />
      </p>
    </>
  )
}
