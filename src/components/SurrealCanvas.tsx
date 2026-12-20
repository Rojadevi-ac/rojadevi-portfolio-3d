import { useEffect, useRef } from 'react'

interface SurrealCanvasProps {
  accent: string
  glow: string
  particleType: 'petals' | 'fireflies' | 'pages' | 'cyber' | 'lanterns'
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  phase: number
  speed: number
}

interface AmbientRipple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
}

export function SurrealCanvas({ accent, particleType }: SurrealCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.offsetWidth)
    let height = (canvas.height = canvas.offsetHeight)
    let rafId = 0

    const count = 38
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy:
        particleType === 'petals'
          ? 0.35 + Math.random() * 0.6
          : particleType === 'lanterns'
            ? -(0.25 + Math.random() * 0.5)
            : (Math.random() - 0.5) * 0.45,
      radius: 1.5 + Math.random() * 3.8,
      alpha: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }))

    const ripples: AmbientRipple[] = []
    let lastAmbient = 0

    function onResize() {
      if (!canvas) return
      width = canvas.width = canvas.offsetWidth
      height = canvas.height = canvas.offsetHeight
    }

    function onPointerMove(e: PointerEvent) {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      }
    }

    function onPointerDown(e: PointerEvent) {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 6,
        maxR: 150 + Math.random() * 70,
        alpha: 0.65,
      })
    }

    function onPointerLeave() {
      pointerRef.current.active = false
    }

    const parent = canvas.parentElement
    window.addEventListener('resize', onResize)
    parent?.addEventListener('pointermove', onPointerMove)
    parent?.addEventListener('pointerdown', onPointerDown)
    parent?.addEventListener('pointerleave', onPointerLeave)

    function draw(now: number) {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      // Occasional surreal ambient droplet ripples
      if (now - lastAmbient > 1900 && width > 0 && height > 0) {
        lastAmbient = now
        ripples.push({
          x: Math.random() * width,
          y: height * (0.35 + Math.random() * 0.55),
          r: 4,
          maxR: 90 + Math.random() * 70,
          alpha: 0.36,
        })
      }

      // Draw luminous particles that gently swirl away from cursor
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      for (const p of particles) {
        p.phase += p.speed
        const sway = Math.sin(p.phase) * 0.35

        if (pointerRef.current.active) {
          const dx = p.x - pointerRef.current.x
          const dy = p.y - pointerRef.current.y
          const dist = Math.hypot(dx, dy)
          if (dist < 140 && dist > 1) {
            const force = (1 - dist / 140) * 1.4
            p.vx += (dx / dist) * force * 0.14
            p.vy += (dy / dist) * force * 0.14
          }
        }

        p.x += p.vx + sway
        p.y += p.vy

        // Gentle velocity damping
        p.vx *= 0.992
        if (particleType !== 'petals' && particleType !== 'lanterns') {
          p.vy *= 0.992
        }

        if (p.x < -20) p.x = width + 20
        if (p.x > width + 20) p.x = -20
        if (p.y < -20) p.y = height + 20
        if (p.y > height + 20) p.y = -20

        const pulseAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4))
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4.5)
        grad.addColorStop(0, accent)
        grad.addColorStop(1, 'transparent')

        ctx.globalAlpha = pulseAlpha
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius * 4.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw expanding water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += 1.65
        rp.alpha *= 0.972

        if (rp.alpha < 0.02 || rp.r >= rp.maxR) {
          ripples.splice(i, 1)
          continue
        }

        ctx.globalAlpha = rp.alpha
        ctx.strokeStyle = accent
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()

        if (rp.r > 24) {
          ctx.globalAlpha = rp.alpha * 0.45
          ctx.beginPath()
          ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      ctx.restore()
      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      parent?.removeEventListener('pointermove', onPointerMove)
      parent?.removeEventListener('pointerdown', onPointerDown)
      parent?.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [accent, particleType])

  return <canvas ref={canvasRef} className="surreal-canvas" aria-hidden="true" />
}
