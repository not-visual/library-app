import { useEffect, useRef, useState } from 'react'
import ComicReader from './ComicReader'
import ThemeBackground from './ThemeBackground'
import { useResponsive } from './useResponsive'

const STORY_API = 'https://library-assistant-production-402c.up.railway.app'

const SNAP = 'cubic-bezier(.2,1.5,.4,1)'
const EASE = 'cubic-bezier(.33,.0,.15,1)'

const KEYFRAMES = `
  @keyframes burstSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  @keyframes dotBob { 0% { transform: translateY(0); } 100% { transform: translateY(-14px); } }
  @keyframes mistDrift { 0% { transform: translateX(-30%); } 100% { transform: translateX(130%); } }
  @keyframes pageFlip { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(-180deg); } }
  @keyframes coverPop { 0% { transform: scale(0.3) rotate(-8deg); opacity: 0; } 70% { transform: scale(1.06) rotate(1deg); } 100% { transform: scale(1) rotate(0); opacity: 1; } }
  @keyframes carouselGlow { 0%,100% { filter: drop-shadow(0 0 24px rgba(255,255,255,0.25)); } 50% { filter: drop-shadow(0 0 44px rgba(255,255,255,0.5)); } }
  @keyframes bookPop {
    0%   { transform: translate(-50%, -50%) scale(0.05) rotate(-540deg); opacity: 0; }
    55%  { transform: translate(-50%, -50%) scale(1.22) rotate(7deg); opacity: 1; }
    75%  { transform: translate(-50%, -50%) scale(0.95) rotate(-3deg); }
    100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); opacity: 1; }
  }
  @keyframes shockRing {
    0%   { transform: translate(-50%, -50%) scale(0.2); opacity: 0.9; border-width: 14px; }
    100% { transform: translate(-50%, -50%) scale(2.6); opacity: 0; border-width: 2px; }
  }
`

const COVER_STYLES = {
  burst:  { bg: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1.6px) 0 0 / 6px 6px, linear-gradient(160deg, #e63946 0%, #c1121f 60%, #8d0801 100%)', accent: '#ffdd00' },
  space:  { bg: 'linear-gradient(160deg, #2b3f8f 0%, #16205c 60%, #0a0f33 100%)', accent: '#8fd3ff' },
  forest: { bg: 'linear-gradient(160deg, #2f7a3a 0%, #1c5427 60%, #0d3315 100%)', accent: '#d8ff9e' },
  noir:   { bg: 'linear-gradient(160deg, #3a4155 0%, #23283a 60%, #12151f 100%)', accent: '#ffe9a8' },
  jungle: { bg: 'linear-gradient(160deg, #a3541f 0%, #6d3a17 55%, #2e4a1c 100%)', accent: '#ffd28a' },
}

const GENRE_META = {
  comics:    { icon: '💥', label: 'COMICS' },
  mystery:   { icon: '🕵️', label: 'MYSTERY' },
  scifi:     { icon: '🚀', label: 'SCI-FI' },
  fairytale: { icon: '🧚', label: 'FAIRY TALES' },
  adventure: { icon: '🗺️', label: 'ADVENTURE' },
}

function StoryPlayer({ story, onEnd, onSelectStory }) {
  const [phase, setPhase] = useState('intro')
  const { isMobile } = useResponsive()
  const isGallery = story.kind === 'gallery'
  const isCarousel = story.kind === 'genre_carousel'
  const theme = story.theme || 'burst'
  const cover = COVER_STYLES[theme] || COVER_STYLES.burst

  useEffect(() => {
    if (isGallery || isCarousel) return
    const t = []
    t.push(setTimeout(() => setPhase('pop'), 350))
    t.push(setTimeout(() => setPhase('open'), 2200))
    t.push(setTimeout(() => setPhase('flip'), 3600))
    t.push(setTimeout(() => setPhase('read'), 6500))
    return () => t.forEach(clearTimeout)
  }, [])

  const finish = () => {
    setPhase('closing')
    setTimeout(onEnd, 1100)
  }

  // ---------- STAGE 1: GENRE CAROUSEL (avatar/voice-driven) ----------
  if (isCarousel) {
    return <GenreCarousel items={story.items || []} onClose={finish} />
  }

  // ---------- STAGE 2: BOOK GALLERY CAROUSEL ----------
  if (isGallery) {
    return (
      <BookCarousel
        story={story}
        cover={cover}
        onClose={finish}
        onOpenBook={(bookId) => {
          fetch(`${STORY_API}/library/story/${bookId}`)
            .then(r => r.json())
            .then(data => {
              if (data.ok && onSelectStory) onSelectStory(data)
            })
            .catch(console.error)
        }}
      />
    )
  }

  // ---------- STAGE 3: READER / NARRATION ANIMATION ----------
  const opened = phase === 'open' || phase === 'flip' || phase === 'read' || phase === 'closing'
  const popped = phase === 'pop' || opened
  const D = 8

  const heroW = opened ? 'min(94vw, 1420px)' : popped ? (isMobile ? '210px' : '330px') : (isMobile ? '105px' : '165px')
  const heroH = opened ? 'min(80vh, 820px)' : popped ? (isMobile ? '300px' : '470px') : (isMobile ? '150px' : '235px')

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 20,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
      opacity: phase === 'closing' ? 0 : 1,
      transition: 'opacity 1s ease',
    }}>
      <style>{KEYFRAMES}</style>

      <ThemeBackground theme={theme} />

      {phase === 'pop' && (
        <div style={{
          position: 'absolute', left: '50%', top: '50%',
          width: '340px', height: '340px', borderRadius: '50%',
          border: `10px solid ${cover.accent}`,
          animation: 'shockRing 0.7s ease-out 0.55s both',
          pointerEvents: 'none', zIndex: 3,
        }} />
      )}

      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        boxShadow: 'inset 0 0 200px 50px rgba(0,0,0,0.35)',
      }} />

      <div style={{ perspective: '1800px', position: 'relative', width: isMobile ? '105px' : '165px', height: isMobile ? '150px' : '235px', zIndex: 4 }}>
        <div style={{
          position: 'absolute', left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: heroW, height: heroH,
          transition: `width 1.2s ${EASE}, height 1.2s ${EASE}`,
          transformStyle: 'preserve-3d',
          animation: phase === 'pop' ? `bookPop 1s ${SNAP} both` : 'none',
          opacity: phase === 'intro' ? 0 : 1,
          filter: phase === 'pop'
            ? `drop-shadow(0 0 46px ${cover.accent}) drop-shadow(0 26px 36px rgba(0,0,0,0.55))`
            : 'drop-shadow(0 34px 70px rgba(0,0,0,0.6))',
        }}>

          <div style={{
            position: 'absolute', inset: 0,
            borderRadius: opened ? '10px' : '2px 6px 6px 2px',
            background: 'linear-gradient(180deg, #fffdf6 0%, #f7f1e2 100%)',
            boxShadow: 'inset 0 0 0 4px #111',
            padding: opened ? '20px' : '4px',
            transition: `all 1.1s ${EASE}`,
            overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {phase === 'read' && story.pages && (
              <ComicReader pages={story.pages} title={story.title} onDone={finish} />
            )}

            <div style={{
              position: 'absolute', inset: opened ? '20px' : '4px',
              borderRadius: '6px',
              background: 'linear-gradient(180deg, #fffdf6 0%, #f4edda 100%)',
              backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 26px, rgba(0,0,0,0.02) 27px)',
              opacity: phase === 'read' || phase === 'closing' ? 0 : 1,
              transition: 'opacity 0.7s ease',
              pointerEvents: 'none', zIndex: 4,
            }} />

            {phase === 'flip' && [0, 1, 2].map(i => (
              <div key={i} style={{
                position: 'absolute', top: '20px', bottom: '20px', left: '50%',
                width: 'calc(50% - 20px)',
                transformOrigin: 'left center',
                animation: `pageFlip 0.55s ${EASE} ${i * 0.35}s forwards`,
                background: 'linear-gradient(90deg, #f2ebd6 0%, #fffdf6 12%, #fbf6e8 88%, #ece4cd 100%)',
                borderRadius: '0 6px 6px 0',
                boxShadow: '2px 4px 14px rgba(0,0,0,0.18)',
                zIndex: 5 - i, pointerEvents: 'none',
              }} />
            ))}

            <div style={{
              position: 'absolute', top: 0, bottom: 0, left: '50%',
              width: '40px', transform: 'translateX(-50%)',
              background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.14) 45%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.14) 55%, transparent)',
              zIndex: 6, pointerEvents: 'none',
              opacity: phase === 'flip' ? 1 : 0.08,
              transition: 'opacity 0.8s ease',
            }} />
          </div>

          <div style={{
            position: 'absolute', inset: 0,
            transformOrigin: 'left center',
            transform: opened ? `translateZ(${D}px) rotateY(-160deg)` : `translateZ(${D}px) rotateY(0deg)`,
            opacity: phase === 'flip' || phase === 'read' || phase === 'closing' ? 0 : 1,
            transition: `transform 1.2s ${EASE}, opacity 0.4s ease ${opened ? '0.8s' : '0s'}`,
            borderRadius: '2px 6px 6px 2px',
            background: cover.bg,
            boxShadow: 'inset 0 0 0 4px #111',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '12px', padding: '8%',
            backfaceVisibility: 'hidden',
            zIndex: 7,
          }}>
            <div style={{
              position: 'absolute', top: '5%', left: '7%',
              background: cover.accent, color: '#111',
              fontFamily: 'Impact, sans-serif',
              fontSize: popped ? '16px' : '10px',
              padding: '3px 9px', border: '3px solid #111',
              transform: 'rotate(-5deg)',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.4)',
              transition: 'font-size 1.1s ease',
            }}>ISSUE #1</div>
            <div style={{
              position: 'absolute', top: '5%', right: '7%',
              width: popped ? '44px' : '28px', height: popped ? '44px' : '28px',
              borderRadius: '50%', background: '#fff',
              border: '3px solid #111',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Impact, sans-serif', fontSize: popped ? '14px' : '9px',
              color: '#111', transform: 'rotate(6deg)',
              transition: 'all 1.1s ease',
            }}>10¢</div>
            {story.thumbnail_url ? (
              <img src={story.thumbnail_url} alt="" style={{
                width: '72%', aspectRatio: '1', objectFit: 'cover', borderRadius: '4px',
                border: '3px solid #111',
                boxShadow: '5px 5px 0 rgba(0,0,0,0.5)',
              }} />
            ) : (
              <div style={{ fontSize: popped ? '76px' : '44px', transition: 'font-size 1.1s ease' }}>📖</div>
            )}
            <div style={{
              fontSize: popped ? (isMobile ? '16px' : '24px') : (isMobile ? '9px' : '13px'),
              fontFamily: 'Impact, "Arial Black", sans-serif',
              letterSpacing: '1px',
              color: cover.accent, textAlign: 'center',
              WebkitTextStroke: '1px #111',
              textShadow: '3px 3px 0 #111',
              lineHeight: 1.2,
              transition: 'font-size 1.1s ease',
            }}>{story.title}</div>
          </div>

          <div style={{
            position: 'absolute', top: '2px', bottom: '2px', right: '-4px',
            width: `${D}px`,
            background: 'repeating-linear-gradient(90deg, #f6f0df 0px, #f6f0df 1px, #d9d2bd 2px)',
            borderRadius: '0 2px 2px 0',
            opacity: opened ? 0 : 1, transition: 'opacity 0.6s ease',
          }} />
        </div>
      </div>

      {phase === 'read' && (
        <button onClick={finish} style={{
          position: 'absolute', top: '4vh', right: '4vw', zIndex: 30,
          border: '3px solid #111', borderRadius: '50%',
          width: '58px', height: '58px', fontSize: '20px',
          background: cover.accent, color: '#111', fontWeight: 900,
          cursor: 'pointer', boxShadow: '4px 4px 0 rgba(0,0,0,0.5)',
        }}>✕</button>
      )}
      {story.attribution && phase === 'read' && (
        <div style={{
          position: 'absolute', bottom: '3vh', left: '4vw', zIndex: 30,
          opacity: 0.55, fontSize: '11px', color: '#fff',
        }}>{story.attribution}</div>
      )}
    </div>
  )
}

function BookCarousel({ story, cover, onClose, onOpenBook }) {
  const [center, setCenter] = useState(0)
  const [entered, setEntered] = useState(false)
  const items = story.items || []
  const meta = GENRE_META[story.genre] || { icon: '📖', label: (story.genre || '').toUpperCase() }
  const totalCopies = items.reduce((sum, c) => sum + (c.copies || 0), 0)
  const { isMobile } = useResponsive()
  const bookW = isMobile ? 130 : 220
  const bookH = isMobile ? 190 : 320
  const bookSpacing = isMobile ? 115 : 230

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 50)
    return () => clearTimeout(t)
  }, [])

  const slide = (dir) => {
    if (!items.length) return
    setCenter(c => (c + dir + items.length) % items.length)
  }

  const handleClick = (i) => {
    if (i === center) onOpenBook(items[i].id)
    else setCenter(i)
  }

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 20, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '32px',
    }}>
      <style>{KEYFRAMES}</style>
      <ThemeBackground theme={story.theme} />

      <div style={{
        position: 'relative', zIndex: 5,
        display: 'flex', alignItems: 'center', gap: '14px',
      }}>
        <span style={{ fontSize: '36px' }}>{meta.icon}</span>
        <span style={{
          fontFamily: 'Impact, "Arial Black", sans-serif',
          fontSize: isMobile ? '18px' : '28px', color: cover.accent, letterSpacing: '2px',
          WebkitTextStroke: '1px #111', textShadow: '3px 3px 0 #111',
        }}>{meta.label}</span>
        <span style={{
          background: 'rgba(0,0,0,0.35)', color: '#fff',
          border: '2px solid #111', borderRadius: '14px',
          fontFamily: 'Impact, sans-serif', fontSize: '13px',
          padding: '3px 14px', marginLeft: '6px',
        }}>{totalCopies} COPIES TOTAL</span>
      </div>

      <div style={{
        position: 'relative', zIndex: 5,
        width: 'min(94vw, 1300px)', height: '380px',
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

        {items.map((c, i) => {
          let d = i - center
          if (d > items.length / 2) d -= items.length
          if (d < -items.length / 2) d += items.length
          const isC = d === 0

          const restTransform = `translateX(${d * bookSpacing}px) translateZ(${isC ? 80 : -140}px) rotateY(${d * -22}deg) scale(${isC ? 1.1 : 0.82})`

          const spinAngle = 360 + (i * 137) % 360
          const spinX = ((i % 2 === 0 ? -1 : 1) * (60 + i * 15))
          const spinStart = `translateX(${spinX}px) translateZ(-400px) rotateY(${spinAngle}deg) rotate(${spinAngle}deg) scale(0.15)`

          return (
            <div
              key={c.id}
              onClick={() => handleClick(i)}
              style={{
                position: 'absolute', width: `${bookW}px`, height: `${bookH}px`,
                cursor: 'pointer',
                transform: entered ? restTransform : spinStart,
                opacity: entered ? (Math.abs(d) > 2 ? 0 : isC ? 1 : 0.5) : 0,
                transition: `transform 0.75s cubic-bezier(.22,.61,.36,1) ${i * 0.09}s, opacity 0.5s ease ${i * 0.09}s`,
                zIndex: 10 - Math.abs(d),
                background: cover.bg, border: '4px solid #111', borderRadius: '6px',
                boxShadow: isC ? '10px 14px 0 rgba(0,0,0,0.55)' : '5px 6px 0 rgba(0,0,0,0.4)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '14px',
                animation: entered && isC ? 'carouselGlow 2.6s ease-in-out infinite' : 'none',
              }}
            >
              {c.thumbnail_url
                ? <img src={c.thumbnail_url} alt="" style={{ width: '80%', aspectRatio: '1', objectFit: 'cover', border: '3px solid #111', borderRadius: '3px' }} />
                : <div style={{ fontSize: '54px' }}>📖</div>}
              <div style={{
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontSize: isMobile ? '11px' : '14px', color: cover.accent, letterSpacing: '0.5px',
                WebkitTextStroke: '0.5px #111', textShadow: '2px 2px 0 #111', lineHeight: 1.3,
                textAlign: 'center', width: '100%', padding: '0 6px',
                wordBreak: 'break-word',
              }}>{c.title}</div>
              <div style={{
                background: c.copies > 0 ? '#1a472a' : '#4a1a1a',
                color: c.copies > 0 ? '#4ade80' : '#f87171',
                border: '2px solid #111',
                fontFamily: 'Impact, sans-serif',
                fontSize: isMobile ? '9px' : '11px', padding: '2px 10px', borderRadius: '12px',
                textAlign: 'center', whiteSpace: 'nowrap',
              }}>
                {c.copies > 0 ? `${c.copies} COPIES` : 'BORROWED'}
              </div>
              {isC && entered && (
                <div style={{
                  background: cover.accent, color: '#111',
                  border: '2px solid #111', borderRadius: '10px',
                  fontFamily: 'Impact, sans-serif', fontSize: isMobile ? '10px' : '12px',
                  padding: '3px 12px', marginTop: '2px',
                }}>TAP TO READ</div>
              )}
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

      <button onClick={onClose} style={{
        position: 'absolute', top: '4vh', right: '4vw', zIndex: 30,
        border: '3px solid #111', borderRadius: '50%',
        width: '58px', height: '58px', fontSize: '20px',
        background: cover.accent, color: '#111', fontWeight: 900,
        cursor: 'pointer', boxShadow: '4px 4px 0 rgba(0,0,0,0.5)',
      }}>✕</button>
    </div>
  )
}

function GenreCarousel({ items, onClose }) {
  const [center, setCenter] = useState(0)
  const { isMobile } = useResponsive()
  const tileW = isMobile ? 150 : 250
  const tileH = isMobile ? 210 : 360
  const spacing = isMobile ? 130 : 240

  useEffect(() => {
    const iv = setInterval(() => setCenter(c => (c + 1) % items.length), 2800)
    return () => clearInterval(iv)
  }, [items.length])

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 20, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <style>{KEYFRAMES}</style>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 90% 70% at 50% 30%, #2b2440 0%, #17131f 55%, #0c0a12 100%)',
      }} />
      <div style={{
        position: 'relative', zIndex: 5, marginBottom: isMobile ? '20px' : '40px',
        fontFamily: 'Impact, "Arial Black", sans-serif', fontSize: isMobile ? '20px' : '30px',
        color: '#fff', letterSpacing: isMobile ? '1.5px' : '3px', textShadow: '3px 3px 0 #111',
        textAlign: 'center', padding: '0 10px',
      }}>CHOOSE YOUR WORLD</div>

      <div style={{
        position: 'relative', zIndex: 5,
        width: '100vw', height: isMobile ? '300px' : '420px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        perspective: '1400px',
      }}>
        {items.map((g, i) => {
          let d = i - center
          if (d > items.length / 2) d -= items.length
          if (d < -items.length / 2) d += items.length
          const isC = d === 0
          const style = COVER_STYLES[g.theme] || COVER_STYLES.burst
          const meta = GENRE_META[g.genre] || { icon: '📖', label: (g.genre || '').toUpperCase() }
          return (
            <div key={g.genre} style={{
              position: 'absolute',
              width: `${tileW}px`, height: `${tileH}px`,
              transform: `translateX(${d * spacing}px) translateZ(${isC ? 80 : -120}px) rotateY(${d * -18}deg) scale(${isC ? 1.08 : 0.86})`,
              transition: 'transform 0.9s cubic-bezier(.33,.0,.15,1), opacity 0.9s ease',
              opacity: Math.abs(d) > 2 ? 0 : isC ? 1 : 0.55,
              zIndex: 10 - Math.abs(d),
              background: style.bg,
              border: '4px solid #111', borderRadius: '10px',
              boxShadow: isC ? '10px 12px 0 rgba(0,0,0,0.55)' : '5px 6px 0 rgba(0,0,0,0.4)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '14px',
              animation: isC ? 'carouselGlow 2.6s ease-in-out infinite' : 'none',
              cursor: 'default',
            }}>
              <div style={{ fontSize: isMobile ? '52px' : '84px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' }}>{meta.icon}</div>
              <div style={{
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontSize: isMobile ? '17px' : '26px', color: style.accent, letterSpacing: '2px',
                WebkitTextStroke: '1px #111', textShadow: '3px 3px 0 #111',
              }}>{meta.label}</div>
              <div style={{
                background: 'rgba(0,0,0,0.35)', color: '#fff',
                border: '2px solid #111', borderRadius: '14px',
                fontFamily: 'Impact, sans-serif', fontSize: '13px',
                padding: '3px 14px',
              }}>{g.count} BOOKS</div>
            </div>
          )
        })}
      </div>

      <div style={{
        position: 'relative', zIndex: 5, marginTop: isMobile ? '20px' : '36px',
        color: '#cfc9e8', fontSize: isMobile ? '12px' : '17px', fontFamily: '"Comic Sans MS", cursive',
        textShadow: '1px 1px 0 #111', textAlign: 'center', padding: '0 16px',
      }}>Say a world's name to open it! 🎤</div>

      <button onClick={onClose} style={{
        position: 'absolute', top: '4vh', right: '4vw', zIndex: 30,
        border: '3px solid #111', borderRadius: '50%',
        width: '58px', height: '58px', fontSize: '20px',
        background: '#ffdd00', color: '#111', fontWeight: 900,
        cursor: 'pointer', boxShadow: '4px 4px 0 rgba(0,0,0,0.5)',
      }}>✕</button>
    </div>
  )
}

export default StoryPlayer