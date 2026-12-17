import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

/** Mobile-only sign-up bar once the conversation has scrolled away (hidden while typing). */
export function StickyCta({ onSignup }: { onSignup: () => void }) {
  const { t } = useTranslation()
  const [scrolledPast, setScrolledPast] = useState(false)
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setScrolledPast(!e.isIntersecting), { threshold: 0.15 })
    io.observe(hero)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') setTyping(true)
    }
    const onFocusOut = () => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName
      setTyping(tag === 'INPUT' || tag === 'TEXTAREA')
    }
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  const show = scrolledPast && !typing

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 pt-4 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] transition duration-500 ease-cine md:hidden"
      style={{ transform: show ? 'none' : 'translateY(120%)' }}
    >
      <button
        type="button"
        onClick={onSignup}
        className="bg-brand w-full cursor-pointer rounded-full py-4 text-base font-bold text-primary-foreground shadow-cta"
      >
        {t('sticky.signup')}
      </button>
    </div>
  )
}
