import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'

/** "Ask Pixo": free text, answered by the keyword matcher. What is typed stays in the browser. */
export function CommandBox({ onAsk }: { onAsk: (text: string) => void }) {
  const { t } = useTranslation()
  const [value, setValue] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return
    onAsk(value)
    setValue('')
  }

  return (
    <form onSubmit={submit} className="word mt-5 flex max-w-xl items-center gap-2 md:mt-6">
      <label htmlFor="ask" className="sr-only">
        {t('hero.command.label')}
      </label>
      <input
        id="ask"
        type="text"
        enterKeyHint="send"
        autoComplete="off"
        maxLength={120}
        data-clarity-mask="true"
        placeholder={t('hero.command.placeholder')}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="min-w-0 flex-1 rounded-full border border-foreground/25 bg-white/[0.06] px-5 py-3 text-base text-foreground backdrop-blur placeholder:text-subtle-foreground focus:border-accent focus:outline-none pointer-coarse:min-h-11"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-full border border-foreground/25 px-5 py-3 text-sm font-bold text-foreground transition hover:border-foreground/50 hover:bg-white/10 pointer-coarse:min-h-11"
      >
        {t('hero.command.submit')}
      </button>
    </form>
  )
}
