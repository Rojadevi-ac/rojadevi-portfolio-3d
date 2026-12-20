import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function MagneticCursor({ accent }: { accent: string }) {
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const x = useSpring(rawX, { stiffness: 380, damping: 28 })
  const y = useSpring(rawY, { stiffness: 380, damping: 28 })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) {
      return
    }
    setEnabled(true)

    function onMove(e: PointerEvent) {
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('button, a, input, textarea')
      setHovering(Boolean(interactive))
    }

    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [rawX, rawY])

  if (!enabled) return null

  return (
    <motion.div
      className="magnetic-cursor"
      style={{ x, y, borderColor: accent }}
      animate={{
        scale: hovering ? 1.75 : 1,
        opacity: hovering ? 0.9 : 0.55,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      aria-hidden="true"
    >
      <span className="cursor-core" style={{ background: accent }} />
    </motion.div>
  )
}
