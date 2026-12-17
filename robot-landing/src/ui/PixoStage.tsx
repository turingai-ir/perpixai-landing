import { useCallback, useEffect, useState, type ComponentType } from 'react'
import { voice } from '@/audio/voice'
import { season } from '@/content/season'
import { asset } from '@/lib/asset'
import { WIDE_QUERY, isMobile, useMediaQuery, useReducedMotion } from '@/lib/motion'
import type { StageControls } from '@/stage/controls'
import { StageBoundary } from '@/stage/StageBoundary'
import type { StageProps } from '@/stage/StageCanvas'

const level = () => voice.level()

type Props = {
  controls: StageControls
  /** Accessible name of Pixo (name + title). */
  label: string
  badge: { name: string; role: string }
}

/**
 * Pixo on screen: the react-three-fiber scene, loaded as its own chunk so the conversation renders
 * instantly, or a still image when motion is reduced, WebGL fails or the context is lost for good.
 */
export function PixoStage({ controls, label, badge }: Props) {
  const [Scene, setScene] = useState<ComponentType<StageProps> | null>(null)
  const [shown, setShown] = useState(false)
  const reducedMotion = useReducedMotion()
  const wide = useMediaQuery(WIDE_QUERY)
  useEffect(() => controls.setLayout(wide ? 'side' : 'center'), [controls, wide])
  const [failed, setFailed] = useState(false)
  const still = reducedMotion || failed
  const toStill = useCallback(() => setFailed(true), [])
  const show = useCallback(() => setShown(true), [])

  useEffect(() => {
    if (reducedMotion) return
    let disposed = false
    import('@/stage/StageCanvas')
      .then((m) => {
        if (disposed) return
        controls.setPowered(true)
        setScene(() => m.default)
      })
      .catch(toStill)
    return () => {
      disposed = true
    }
  }, [controls, reducedMotion, toStill])

  return (
    <>
      {still && (
        <img
          src={asset('brand/pixo.webp')}
          alt={label}
          className="absolute top-14 h-[52%] w-full [mask-image:linear-gradient(black_78%,transparent)] object-contain object-bottom sm:top-0 sm:h-[66%] wide:left-0 wide:top-0 wide:h-full wide:w-1/2 wide:[mask-image:radial-gradient(ellipse_60%_65%_at_50%_55%,black_60%,transparent)]"
        />
      )}
      {Scene && !still && (
        <div
          role="img"
          aria-label={label}
          style={{ opacity: shown ? 1 : 0 }}
          className="absolute inset-x-0 top-14 h-[52%] w-full [mask-image:linear-gradient(black_78%,transparent)] transition-opacity duration-1500 sm:top-0 sm:h-[66%] wide:top-0 wide:h-full wide:[mask-image:none]"
        >
          <StageBoundary onError={toStill}>
            <Scene
              controls={controls}
              levelSource={level}
              lite={isMobile()}
              yalda={season.id === 'yalda'}
              badge={badge}
              onContextLost={toStill}
              onReady={show}
            />
          </StageBoundary>
        </div>
      )}
    </>
  )
}
