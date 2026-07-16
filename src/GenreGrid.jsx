import { useEffect, useState } from 'react'
import { useResponsive } from './useResponsive'

const RAILWAY_STORY = 'https://library-assistant-production-402c.up.railway.app'

const STORY_API = 'https://library-assistant-production-402c.up.railway.app'

const COVER_STYLES = {
  burst:  { bg: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1.6px) 0 0 / 6px 6px, linear-gradient(160deg, #e63946 0%, #c1121f 60%, #8d0801 100%)', accent: '#ffdd00',
            wash: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(230,57,70,0.35) 0%, rgba(20,10,10,0.95) 70%)' },
  space:  { bg: 'linear-gradient(160deg, #2b3f8f 0%, #16205c 60%, #0a0f33 100%)', accent: '#8fd3ff',
            wash: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(43,63,143,0.4) 0%, rgba(5,7,15,0.95) 70%)' },
  forest: { bg: 'linear-gradient(160deg, #2f7a3a 0%, #1c5427 60%, #0d3315 100%)', accent: '#d8ff9e',
            wash: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(47,122,58,0.4) 0%, rgba(4,16,8,0.95) 70%)' },
  noir:   { bg: 'linear-gradient(160deg, #3a4155 0%, #23283a 60%, #12151f 100%)', accent: '#ffe9a8',
            wash: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(58,65,85,0.4) 0%, rgba(8,9,14,0.95) 70%)' },
  jungle: { bg: 'linear-gradient(160deg, #a3541f 0%, #6d3a17 55%, #2e4a1c 100%)', accent: '#ffd28a',
            wash: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(163,84,31,0.4) 0%, rgba(10,7,4,0.95) 70%)' },
}

const GENRE_META = {
  comics:    { icon: '💥', label: 'COMICS' },
  mystery:   { icon: '🕵️', label: 'MYSTERY' },
  scifi:     { icon: '🚀', label: 'SCI-FI' },
  fairytale: { icon: '🧚', label: 'FAIRY TALES' },
  adventure: { icon: '🗺️', label: 'ADVENTURE' },
}

const GENRE_DESC = {
  comics:    'Punchy heroes, secret identities, and city-saving action.',
  mystery:   'Foggy nights, missing clues, and detectives on the case.',
  scifi:     'Distant planets, bold explorers, and futures yet to come.',
  fairytale: 'Enchanted woods, curious journeys, and classic wonder.',
  adventure: 'Lost maps, hidden treasure, and quests worth taking.',
}

function GenreGrid({ onOpenGallery }) {
  const [genres, setGenres] = useState([])
  const [center, setCenter] = useState(0)
  const [pressed, setPressed] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { isMobile } = useResponsive()
  const tileW = isMobile ? 150 : 240
  const tileH = isMobile ? 210 : 340
  const spacing = isMobile ? 130 : 250

  useEffect(() => {
    fetch(`${RAILWAY_STORY}/library/genres`)
      .then(r => r.json())
      .then(setGenres)
      .catch(console.error)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30)
    return () => clearTimeout(t)
  }, [])

  const openGenre = (genre) => {
    fetch(`${RAILWAY_STORY}/library/genre/${genre}`)
      .then(r => r.json())
      .then(data => {
        onOpenGallery({
          story_id: 'gallery-' + genre, kind: 'gallery',
          theme: data.theme, genre: data.genre, items: data.items,
        })
      })
      .catch(console.error)
  }

  const slide = (dir) => {
    if (!genres.length) return
    setExpanded(false)
    setCenter(c => (c + dir + genres.length) % genres.length)
  }

  const handleTileClick = (i) => {
    if (i === center) {
      if (expanded) {
        openGenre(genres[i].genre)
      } else {
        setExpanded(true)
      }
    } else {
      setExpanded(false)
      setCenter(i)
    }
  }

  const activeGenre = genres[center]
  const activeTheme = activeGenre?.theme || 'burst'
  const activeStyle = COVER_STYLES[activeTheme] || COVER_STYLES.burst

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 15, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '40px',
      opacity: mounted ? 1 : 0,
      transition: 'opacity 0.7s ease',
    }}>
      <style>{`
        @keyframes tileGlow {
          0%,100% { filter: drop-shadow(0 0 22px rgba(255,255,255,0.22)); }
          50% { filter: drop-shadow(0 0 40px rgba(255,255,255,0.45)); }
        }
      `}</style>

      <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: '#0f0f1a' }} />
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: activeStyle.wash,
        transition: 'background 0.8s ease',
      }} />

      <div style={{
        position: 'relative', zIndex: 5,
        fontFamily: 'Impact, "Arial Black", sans-serif', fontSize: isMobile ? '20px' : '30px',
        color: '#fff', letterSpacing: isMobile ? '1.5px' : '3px', textShadow: '3px 3px 0 #111',
        textAlign: 'center', padding: '0 10px',
      }}>CHOOSE YOUR WORLD</div>

      <div style={{
        position: 'relative', zIndex: 5,
        width: '100vw', height: isMobile ? '340px' : '460px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        perspective: '1400px',
      }}>
        <button onClick={() => slide(-1)} style={{
          position: 'absolute', left: '2vw', zIndex: 20,
          border: '3px solid #111', borderRadius: '50%',
          width: '52px', height: '52px', fontSize: '22px',
          background: '#fff', color: '#111', fontWeight: 900,
          cursor: 'pointer', boxShadow: '3px 3px 0 rgba(0,0,0,0.5)',
        }}>‹</button>

        {genres.map((g, i) => {
          let d = i - center
          if (d > genres.length / 2) d -= genres.length
          if (d < -genres.length / 2) d += genres.length
          const isC = d === 0
          const style = COVER_STYLES[g.theme] || COVER_STYLES.burst
          const meta = GENRE_META[g.genre] || { icon: '📖', label: g.genre.toUpperCase() }
          const isPress = pressed === g.genre
          const isExp = isC && expanded
          return (
            <div
              key={g.genre}
              onMouseDown={() => setPressed(g.genre)}
              onMouseUp={() => setPressed(null)}
              onClick={() => handleTileClick(i)}
              style={{
                position: 'absolute',
                width: `${tileW}px`,
                height: isExp ? `${tileH + 70}px` : `${tileH}px`,
                cursor: 'pointer',
                transform: `translateX(${d * spacing}px) translateZ(${isC ? 80 : -140}px) rotateY(${d * -22}deg) scale(${isC ? (isPress ? 1.02 : 1.1) : 0.82})`,
                transition: 'transform 0.6s cubic-bezier(.33,1,.4,1), opacity 0.6s ease, height 0.4s cubic-bezier(.25,.8,.35,1)',
                opacity: Math.abs(d) > 2 ? 0 : isC ? 1 : 0.5,
                zIndex: 10 - Math.abs(d),
                background: style.bg, border: '4px solid #111', borderRadius: '10px',
                boxShadow: isC ? '10px 14px 0 rgba(0,0,0,0.55)' : '5px 6px 0 rgba(0,0,0,0.4)',
                overflow: 'hidden',
                animation: isC && !expanded ? 'tileGlow 2.6s ease-in-out infinite' : 'none',
              }}
            >
              <div style={{
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: '12px',
                padding: '20px 16px 8px',
              }}>
                <div style={{ fontSize: isMobile ? '42px' : '70px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' }}>{meta.icon}</div>
                <div style={{
                  fontFamily: 'Impact, "Arial Black", sans-serif',
                  fontSize: isMobile ? '15px' : '23px', color: style.accent, letterSpacing: '2px',
                  WebkitTextStroke: '1px #111', textShadow: '3px 3px 0 #111',
                }}>{meta.label}</div>
                <div style={{
                  background: 'rgba(0,0,0,0.35)', color: '#fff',
                  border: '2px solid #111', borderRadius: '14px',
                  fontFamily: 'Impact, sans-serif', fontSize: '12px',
                  padding: '3px 12px',
                }}>{g.count} BOOKS</div>
              </div>

              {/* single merged panel — description + open button together */}
              <div style={{
                position: 'absolute', left: 0, right: 0, bottom: 0,
                padding: '14px 16px 18px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
                background: 'rgba(0,0,0,0.25)',
                transform: isExp ? 'translateY(0)' : 'translateY(100%)',
                opacity: isExp ? 1 : 0,
                transition: 'transform 0.4s cubic-bezier(.25,.8,.35,1), opacity 0.3s ease',
              }}>
                <div style={{
                  color: '#fff', fontSize: '12px', lineHeight: 1.4,
                  fontFamily: '"Comic Sans MS", cursive', textAlign: 'center',
                }}>{GENRE_DESC[g.genre] || ''}</div>
                <div style={{
                  background: style.accent, color: '#111',
                  border: '2px solid #111', borderRadius: '10px',
                  fontFamily: 'Impact, sans-serif', fontSize: '12px',
                  padding: '4px 14px',
                }}>TAP TO OPEN</div>
              </div>
            </div>
          )
        })}

        <button onClick={() => slide(1)} style={{
          position: 'absolute', right: '2vw', zIndex: 20,
          border: '3px solid #111', borderRadius: '50%',
          width: '52px', height: '52px', fontSize: '22px',
          background: '#fff', color: '#111', fontWeight: 900,
          cursor: 'pointer', boxShadow: '3px 3px 0 rgba(0,0,0,0.5)',
        }}>›</button>
      </div>

      <div style={{
        position: 'relative', zIndex: 5,
        color: '#eee', fontSize: isMobile ? '11px' : '15px', fontFamily: '"Comic Sans MS", cursive',
        textShadow: '1px 1px 0 #111', textAlign: 'center', padding: '0 16px',
      }}>Tap to select, tap again for details, tap once more to open 🎤</div>
    </div>
  )
}

export default GenreGrid