import { useCallback, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import type { SectionConfig } from '../data/sections'

interface Ripple {
  id: number
  x: number
  y: number
}

interface SceneStage3DProps {
  section: SectionConfig
  children: React.ReactNode
}

export function SceneStage3D({ section, children }: SceneStage3DProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const lastMoveRippleRef = useRef(0)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    restDelta: 0.001,
  })

  // Scroll-linked depth choreography synced with Three.js camera dolly
  const contentOpacity = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [0.25, 1, 1, 0.25])
  const contentScale = useTransform(smoothProgress, [0, 0.22, 0.78, 1], [0.97, 1, 1, 0.97])
  const contentY = useTransform(smoothProgress, [0, 0.5, 1], [28, 0, -28])

  const spawnRipple = useCallback((clientX: number, clientY: number) => {
    const el = sectionRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    const id = Date.now() + Math.random()
    setRipples((prev) => [...prev.slice(-6), { id, x, y }])
  }, [])

  function handlePointerDown(e: React.PointerEvent<HTMLElement>) {
    spawnRipple(e.clientX, e.clientY)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const now = performance.now()
    if (now - lastMoveRippleRef.current > 260) {
      lastMoveRippleRef.current = now
      spawnRipple(e.clientX, e.clientY)
    }
  }

  return (
    <section
      id={section.id}
      ref={sectionRef}
      className="stage-viewport"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* Interactive Water Dripple / Ripple Rings */}
      <div className="ripple-layer" aria-hidden="true">
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              className="ripple-ring"
              style={{
                left: r.x,
                top: r.y,
                borderColor: section.accent,
                boxShadow: `0 0 22px ${section.glow}, inset 0 0 14px ${section.glow}`,
              }}
              initial={{ width: 12, height: 12, opacity: 0.72, scale: 0.4 }}
              animate={{ width: 220, height: 220, opacity: 0, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() =>
                setRipples((prev) => prev.filter((item) => item.id !== r.id))
              }
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Scroll-Synced Content Choreography */}
      <motion.div
        className="stage-foreground"
        style={{ opacity: contentOpacity, scale: contentScale, y: contentY }}
      >
        {children}
      </motion.div>
    </section>
  )
}
