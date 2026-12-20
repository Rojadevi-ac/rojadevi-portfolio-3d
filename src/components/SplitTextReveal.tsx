import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface SplitTextRevealProps {
  text: string
  className?: string
  as?: 'h1' | 'h2'
}

export function SplitTextReveal({ text, className = '', as = 'h1' }: SplitTextRevealProps) {
  const words = text.split(' ')
  const Tag = as === 'h1' ? motion.h1 : motion.h2

  return (
    <Tag
      className={`split-heading ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.35 }}
    >
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`} className="split-word-mask">
          <motion.span
            className="split-word"
            variants={{
              hidden: { y: '105%', opacity: 0, filter: 'blur(8px)' },
              visible: {
                y: '0%',
                opacity: 1,
                filter: 'blur(0px)',
                transition: {
                  duration: 0.72,
                  delay: wi * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                },
              },
            }}
          >
            {word}
            {wi < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·•'

interface ScrambleTextProps {
  text: string
  className?: string
  color?: string
}

export function ScrambleText({ text, className = '', color }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text)
  const [triggered, setTriggered] = useState(false)

  useEffect(() => {
    if (!triggered) return
    let frame = 0
    const totalFrames = 18
    const id = window.setInterval(() => {
      frame++
      const progress = frame / totalFrames
      const resolvedCount = Math.floor(progress * text.length)
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·') return ch
          if (idx < resolvedCount) return ch
          return CHARS[Math.floor(Math.random() * CHARS.length)]
        })
        .join('')
      setDisplay(next)
      if (frame >= totalFrames) {
        setDisplay(text)
        window.clearInterval(id)
      }
    }, 26)
    return () => window.clearInterval(id)
  }, [text, triggered])

  return (
    <motion.span
      className={className}
      style={{ color }}
      onViewportEnter={() => setTriggered(true)}
      onViewportLeave={() => setTriggered(false)}
    >
      {display}
    </motion.span>
  )
}
