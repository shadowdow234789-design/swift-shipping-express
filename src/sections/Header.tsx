import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

interface HeaderProps {
  scrollRef: React.MutableRefObject<{ y: number; speed: number }>
  forceLight?: boolean
}

const navItems = ['Services', 'Coverage', 'Quote', 'Track']
const sectionIds = ['#works', '#capabilities', '#hero', '/track']

export default function Header({ scrollRef, forceLight = false }: HeaderProps) {
  const [isCompact, setIsCompact] = useState(false)
  const [overHeroRaw, setOverHeroRaw] = useState(true)
  const [isVisible, setIsVisible] = useState(true)
  const lastScrollY = useRef(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const check = () => {
      const y = scrollRef.current.y
      setIsCompact(y > 100)
      setOverHeroRaw(y < window.innerHeight * 0.85)
      
      // Show/hide header based on scroll direction
      if (y > lastScrollY.current && y > 150) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      lastScrollY.current = y
      
      rafRef.current = requestAnimationFrame(check)
    }
    rafRef.current = requestAnimationFrame(check)
    return () => cancelAnimationFrame(rafRef.current)
  }, [scrollRef])

  const overHero = overHeroRaw && !forceLight

  const handleNavClick = (index: number, e: React.MouseEvent) => {
    const targetId = sectionIds[index]
    if (targetId.startsWith('/')) {
      return
    }
    e.preventDefault()
    const target = document.querySelector(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const textColor = overHero ? '#ffffff' : '#000000'

  return (
    <header
      className={`${isVisible ? 'header-animate-in' : 'header-animate-out'}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: isCompact ? '64px' : '88px',
        backgroundColor: 'transparent',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 clamp(20px, 4vw, 60px)',
        transition:
          'height 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.4s ease, border-color 0.4s ease',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: overHero 
            ? 'rgba(0, 0, 0, 0.2)' 
            : 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: overHero
            ? '1px solid rgba(0, 180, 255, 0.3)'
            : '1px solid rgba(0, 150, 255, 0.2)',
          boxShadow: overHero
            ? '0 8px 32px rgba(0, 100, 255, 0.18), 0 0 20px rgba(0, 150, 255, 0.12), 0 0 40px rgba(0, 120, 255, 0.08), inset 0 0 20px rgba(255, 255, 255, 0.05)'
            : '0 8px 32px rgba(0, 150, 255, 0.15), 0 0 20px rgba(0, 180, 255, 0.1), 0 0 40px rgba(0, 120, 255, 0.06), inset 0 0 20px rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none',
        }}
      />
      <div
        className={overHero ? 'text-neon-pulse' : ''}
        style={{
          position: 'relative',
          fontSize: '16px',
          fontWeight: 600,
          letterSpacing: '0.18em',
          cursor: 'pointer',
          color: textColor,
          transition: 'color 0.4s ease',
          textShadow: overHero
            ? '0 0 10px rgba(0, 180, 255, 0.5), 0 0 20px rgba(0, 150, 255, 0.3), 0 0 30px rgba(0, 120, 255, 0.2)'
            : 'none',
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        Swift<span style={{ fontWeight: 300 }}> Shipping Express</span>
      </div>

      <nav style={{ position: 'relative', display: 'flex', alignItems: 'stretch', height: '100%' }}>
        {navItems.map((item, i) => {
          const targetId = sectionIds[i]
          if (targetId.startsWith('/')) {
            return (
              <Link 
                key={item} 
                to={targetId} 
                style={{ textDecoration: 'none', display: 'flex', alignItems: 'stretch' }}
              >
                <NavItem
                  label={item}
                  overHero={overHero}
                  onClick={() => {}}
                />
              </Link>
            )
          }
          return (
            <NavItem
              key={item}
              label={item}
              overHero={overHero}
              onClick={(e) => handleNavClick(i, e)}
            />
          )
        })}
      </nav>
    </header>
  )
}

function NavItem({
  label,
  overHero,
  onClick,
}: {
  label: string
  overHero: boolean
  onClick: (e: React.MouseEvent) => void
}) {
  const [hovered, setHovered] = useState(false)

  const baseColor = overHero ? '#ffffff' : '#000000'
  const hoverBg = overHero ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.85)'
  const hoverFg = overHero ? '#ffffff' : '#ffffff'

  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
        fontSize: '13px',
        fontWeight: 400,
        letterSpacing: '0.08em',
        backgroundColor: hovered ? hoverBg : 'transparent',
        color: hovered ? hoverFg : baseColor,
        border: 'none',
        cursor: 'pointer',
        transition: 'background-color 0.25s ease, color 0.25s ease',
        whiteSpace: 'nowrap',
        fontFamily: '"Helvetica Neue", sans-serif',
        textTransform: 'uppercase',
        textShadow: hovered && overHero
          ? '0 0 10px rgba(0, 200, 255, 0.6), 0 0 20px rgba(0, 150, 255, 0.4)'
          : 'none',
      }}
    >
      {label}
    </button>
  )
}
