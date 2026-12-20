import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  EXPERIENCE_TABS,
  PORTFOLIO_SECTIONS,
  PROFILE,
  PROJECTS_LIST,
  SKILL_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
  type SectionId,
} from './data/sections'
import { SceneStage3D } from './components/SceneStage3D'
import { MagneticCursor } from './components/MagneticCursor'
import { ScrambleText, SplitTextReveal } from './components/SplitTextReveal'
import './App.css'

const ThreeSurrealStage = lazy(() =>
  import('./components/ThreeSurrealStage').then((m) => ({ default: m.ThreeSurrealStage }))
)

const PROJECT_FILTERS: ProjectCategory[] = ['Featured', 'Python & AI', 'MERN Stack', 'Apps & Games']
type ExpTab = keyof typeof EXPERIENCE_TABS

export function App() {
  const [activeId, setActiveId] = useState<SectionId>('home')
  const [activeSkillCat, setActiveSkillCat] = useState<string>(SKILL_CATEGORIES[0].id)
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('Featured')
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [expTab, setExpTab] = useState<ExpTab>('experience')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [sentMessage, setSentMessage] = useState(false)

  useEffect(() => {
    const elements = PORTFOLIO_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    )
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id as SectionId)
          }
        }
      },
      { threshold: 0.4 }
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedProject(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function scrollToSection(id: SectionId) {
    setActiveId(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function handleCopyEmail() {
    navigator.clipboard?.writeText(PROFILE.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  function handleContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSentMessage(true)
    e.currentTarget.reset()
  }

  const currentSkillGroup =
    SKILL_CATEGORIES.find((c) => c.id === activeSkillCat) ?? SKILL_CATEGORIES[0]

  const filteredProjects =
    projectFilter === 'Featured'
      ? PROJECTS_LIST.slice(0, 3)
      : PROJECTS_LIST.filter((p) => p.category === projectFilter)

  const currentSectionIndex = Math.max(
    0,
    PORTFOLIO_SECTIONS.findIndex((s) => s.id === activeId)
  )
  const currentSection = PORTFOLIO_SECTIONS[currentSectionIndex] ?? PORTFOLIO_SECTIONS[0]
  const currentAccent = currentSection.accent

  const currentSectionImages = PORTFOLIO_SECTIONS.map((s) => s.image)

  return (
    <main className="studio-root">
      {/* Custom Magnetic Halo Cursor */}
      <MagneticCursor accent={currentAccent} />

      {/* Lazy-Loaded Three.js GLSL Liquid-Mist Morph + UV Water Ripples + 900 Particles + Bloom */}
      <Suspense fallback={null}>
        <ThreeSurrealStage
          accentHex={currentAccent}
          activeIndex={currentSectionIndex}
          images={currentSectionImages}
        />
      </Suspense>

      {/* Atmospheric Scrim & Aurora Overlay */}
      <div className="fixed-journey-overlay" aria-hidden="true">
        <motion.div
          className="surreal-aurora"
          animate={{
            background: `radial-gradient(circle at 50% 45%, ${currentSection.glow} 0%, transparent 65%)`,
          }}
          transition={{ duration: 1.1 }}
        />
        <div className="stage-scrim" />
      </div>

      {/* Subtle Film Grain Overlay unifying all 5 artworks */}
      <div className="film-grain" aria-hidden="true" />

      {/* Sticky Editorial Top Bar with Gliding Active Pill */}
      <header className="top-nav">
        <button
          type="button"
          className="monogram-btn"
          onClick={() => scrollToSection('home')}
          aria-label="Back to top"
        >
          {PROFILE.monogram}
        </button>

        <nav className="order-nav" aria-label="Portfolio Sections">
          {PORTFOLIO_SECTIONS.map((sec) => {
            const isActive = sec.id === activeId
            return (
              <button
                key={sec.id}
                type="button"
                className={`nav-pill ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => scrollToSection(sec.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    className="nav-pill-bg"
                    style={{ borderColor: sec.accent, boxShadow: `0 0 18px ${sec.glow}` }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
                <span className="nav-label">{sec.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="availability-badge">
          <span className="avail-dot" />
          <span>Open to Work</span>
        </div>
      </header>

      {/* Right-Edge Scroll Progress Rail */}
      <aside className="progress-rail" aria-hidden="true">
        {PORTFOLIO_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={`rail-dot ${sec.id === activeId ? 'active' : ''}`}
            style={
              sec.id === activeId
                ? { background: sec.accent, boxShadow: `0 0 12px ${sec.accent}` }
                : undefined
            }
            onClick={() => scrollToSection(sec.id)}
            title={sec.label}
          />
        ))}
      </aside>

      {/* Vertical Scrollable Journey in Exact Order */}
      <div className="scroll-journey">
        {PORTFOLIO_SECTIONS.map((sec) => (
          <SceneStage3D key={sec.id} section={sec}>
            <motion.div
              className={`embedded-content layout-${sec.id}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.22 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* 1. HOME — Asymmetric Editorial Hero */}
              {sec.id === 'home' && (
                <div className="hero-split">
                  <div className="hero-main">
                    <ScrambleText text={sec.subtitle} className="section-subtitle" color={sec.accent} />
                    <SplitTextReveal text={PROFILE.name} className="hero-name" as="h1" />
                    <h2 className="section-headline">{sec.headline}</h2>
                    <p className="section-desc">{sec.description}</p>

                    <div className="hero-actions">
                      <button
                        type="button"
                        className="primary-btn"
                        style={{ background: sec.accent, color: '#09090b' }}
                        onClick={() => scrollToSection('projects')}
                      >
                        Explore Projects
                      </button>
                      <a
                        href={PROFILE.github}
                        target="_blank"
                        rel="noreferrer"
                        className="ghost-link"
                      >
                        GitHub ↗
                      </a>
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="ghost-link"
                      >
                        LinkedIn ↗
                      </a>
                    </div>
                  </div>

                  <div className="hero-stats">
                    {PROFILE.stats.map((st) => (
                      <div
                        key={st.label}
                        className="stat-item"
                        style={{ borderColor: sec.accent }}
                      >
                        <span className="stat-val" style={{ color: sec.accent }}>
                          {st.value}
                        </span>
                        <span className="stat-lbl">{st.label}</span>
                        <span className="stat-sub">{st.sub}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. SKILL — Interactive Category Switcher & Animated Mastery Bars */}
              {sec.id === 'skill' && (
                <div className="skill-showcase">
                  <div className="section-header-inline">
                    <div>
                      <ScrambleText text={sec.subtitle} className="section-subtitle" color={sec.accent} />
                      <SplitTextReveal text={sec.label} className="section-title" as="h1" />
                      <p className="section-desc">{sec.description}</p>
                    </div>

                    <div className="tab-strip">
                      {SKILL_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className={`filter-btn ${activeSkillCat === cat.id ? 'active' : ''}`}
                          style={
                            activeSkillCat === cat.id
                              ? { borderColor: sec.accent, color: '#fff' }
                              : undefined
                          }
                          onClick={() => setActiveSkillCat(cat.id)}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSkillGroup.id}
                      className="skill-bars-grid"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      {currentSkillGroup.items.map((item) => (
                        <div key={item.name} className="skill-meter">
                          <div className="meter-top">
                            <span>{item.name}</span>
                            <span className="meter-pct" style={{ color: sec.accent }}>
                              {item.level}%
                            </span>
                          </div>
                          <div className="meter-track">
                            <motion.div
                              className="meter-fill"
                              style={{ background: sec.accent }}
                              initial={{ width: 0 }}
                              animate={{ width: `${item.level}%` }}
                              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* 3. PROJECTS — Filterable Showcase + Case Study Drawer */}
              {sec.id === 'projects' && (
                <div className="projects-showcase">
                  <div className="section-header-inline">
                    <div>
                      <ScrambleText text={sec.subtitle} className="section-subtitle" color={sec.accent} />
                      <SplitTextReveal text={sec.label} className="section-title" as="h1" />
                    </div>

                    <div className="tab-strip">
                      {PROJECT_FILTERS.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`filter-btn ${projectFilter === cat ? 'active' : ''}`}
                          style={
                            projectFilter === cat
                              ? { borderColor: sec.accent, color: '#fff' }
                              : undefined
                          }
                          onClick={() => setProjectFilter(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="projects-grid">
                    {filteredProjects.map((proj) => (
                      <motion.button
                        key={proj.title}
                        type="button"
                        className="project-entry"
                        style={{ borderColor: sec.accent }}
                        whileHover={{ x: 6 }}
                        onClick={() => setSelectedProject(proj)}
                      >
                        <div className="proj-top">
                          <span className="tile-kicker">{proj.category}</span>
                          <span className="proj-cta" style={{ color: sec.accent }}>
                            Case Study →
                          </span>
                        </div>
                        <h3>{proj.title}</h3>
                        <p>{proj.description}</p>
                        <div className="chip-list">
                          {proj.stack.slice(0, 4).map((tech) => (
                            <span key={tech} className="skill-chip">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. EXPERIENCE — Interactive Tabbed Journey */}
              {sec.id === 'experience' && (
                <div className="exp-showcase">
                  <div className="section-header-inline">
                    <div>
                      <ScrambleText text={sec.subtitle} className="section-subtitle" color={sec.accent} />
                      <SplitTextReveal text={sec.label} className="section-title" as="h1" />
                    </div>

                    <div className="tab-strip">
                      {(['experience', 'education', 'certifications'] as ExpTab[]).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          className={`filter-btn ${expTab === tab ? 'active' : ''}`}
                          style={
                            expTab === tab
                              ? { borderColor: sec.accent, color: '#fff' }
                              : undefined
                          }
                          onClick={() => setExpTab(tab)}
                        >
                          {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={expTab}
                      className="exp-grid"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      {EXPERIENCE_TABS[expTab].map((item) => (
                        <div
                          key={item.title}
                          className="embedded-item"
                          style={{ borderColor: sec.accent }}
                        >
                          <div className="timeline-head">
                            <div>
                              <h3>{item.title}</h3>
                              <span className="tile-kicker">{item.org}</span>
                            </div>
                            <span className="timeline-period">{item.period}</span>
                          </div>
                          <ul className="exp-bullets">
                            {item.points.map((pt) => (
                              <li key={pt}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* 5. CONTACT — Centered Editorial Scroll Layout */}
              {sec.id === 'contact' && (
                <div className="contact-layout">
                  <div className="contact-info">
                    <ScrambleText text={sec.subtitle} className="section-subtitle" color={sec.accent} />
                    <SplitTextReveal text={sec.label} className="section-title" as="h1" />
                    <h2 className="section-headline">{sec.headline}</h2>
                    <p className="section-desc">{sec.description}</p>

                    <div className="contact-links">
                      <button
                        type="button"
                        className="copy-email-btn"
                        onClick={handleCopyEmail}
                      >
                        {copiedEmail ? '✓ Mail Copied' : 'Mail'}
                      </button>
                      <a href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`} className="ghost-link">
                        Phone
                      </a>
                      <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="ghost-link">
                        LinkedIn ↗
                      </a>
                      <a href={PROFILE.github} target="_blank" rel="noreferrer" className="ghost-link">
                        GitHub ↗
                      </a>
                    </div>
                  </div>

                  <form className="contact-scroll-form" onSubmit={handleContactSubmit}>
                    <div className="form-row">
                      <input type="text" required placeholder="Full Name" aria-label="Full Name" />
                      <input type="email" required placeholder="Email Address" aria-label="Email Address" />
                    </div>
                    <input type="text" required placeholder="Subject" aria-label="Subject" />
                    <textarea
                      rows={3}
                      required
                      placeholder="Write your message on the scroll…"
                      aria-label="Message"
                    />
                    <div className="form-actions">
                      <button
                        type="submit"
                        className="primary-btn"
                        style={{ background: sec.accent, color: '#09090b' }}
                      >
                        Seal & Send Scroll
                      </button>
                      {sentMessage && (
                        <span className="sent-toast">
                          Scroll sealed! Thank you for reaching out to {PROFILE.name}.
                        </span>
                      )}
                    </div>
                  </form>
                </div>
              )}
            </motion.div>
          </SceneStage3D>
        ))}
      </div>

      {/* Case Study Slide-Over Drawer */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.aside
              className="case-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="drawer-close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study"
              >
                ✕
              </button>
              <span className="tile-kicker" style={{ color: '#fbbf24' }}>
                {selectedProject.category}
              </span>
              <h2 className="drawer-title">{selectedProject.title}</h2>
              <p className="drawer-desc">{selectedProject.description}</p>

              <div className="drawer-highlights">
                <span className="tile-kicker">Key Engineering Highlights</span>
                <ul className="exp-bullets">
                  {selectedProject.highlights.map((hl) => (
                    <li key={hl}>{hl}</li>
                  ))}
                </ul>
              </div>

              <div className="drawer-stack">
                <span className="tile-kicker">Architecture & Stack</span>
                <div className="chip-list">
                  {selectedProject.stack.map((tech) => (
                    <span key={tech} className="skill-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="drawer-actions">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="primary-btn"
                    style={{ background: '#fbbf24', color: '#09090b', textDecoration: 'none' }}
                  >
                    Launch Live Demo ↗
                  </a>
                )}
                <a
                  href={selectedProject.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ghost-link"
                >
                  Source Code ↗
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Editorial Footer */}
      <footer className="site-footer">
        <span>© 2026 {PROFILE.name} · {PROFILE.location}</span>
      </footer>
    </main>
  )
}

export default App
