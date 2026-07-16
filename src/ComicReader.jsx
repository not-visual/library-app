import { useEffect, useRef, useState } from 'react'

function ComicReader({ pages, title, onDone }) {
  const page = pages[0]
  const audioRef = useRef(null)
  const started = useRef(false)
  const [t, setT] = useState(0)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const a = new Audio(page.audio_url)
    audioRef.current = a
    const tick = () => setT(a.currentTime)
    a.addEventListener('timeupdate', tick)
    a.addEventListener('ended', () => { setEnded(true); setTimeout(onDone, 9000) })
    a.play().catch(() => {
      const resume = () => { a.play(); document.removeEventListener('click', resume) }
      document.addEventListener('click', resume)
    })
    return () => { a.pause(); a.src = '' }
  }, [])

  const activeSfx = (page.sfx || []).filter(s => t >= s.at && t < s.at + 1.6)

  return (
    <div style={{ position: 'absolute', inset: '20px', display: 'flex', flexDirection: 'column', zIndex: 3 }}>
      <style>{`
        @keyframes panelSnap { 0% { transform: scale(0.8); opacity: 0; } 70% { transform: scale(1.04); } 100% { transform: scale(1); opacity: 1; } }
        @keyframes kenBurns { 0% { transform: scale(1); } 100% { transform: scale(1.08) translate(-1.5%, -1%); } }
        @keyframes sfxPop { 0% { transform: scale(0.2) rotate(-12deg); opacity: 0; } 55% { transform: scale(1.25) rotate(4deg); opacity: 1; } 100% { transform: scale(1) rotate(-3deg); opacity: 1; } }
        @keyframes stampSlam { 0% { transform: scale(2.6) rotate(-18deg); opacity: 0; } 60% { transform: scale(0.95) rotate(-8deg); opacity: 1; } 100% { transform: scale(1) rotate(-8deg); opacity: 1; } }
        @keyframes promptIn { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* TOP — panel art, takes majority of vertical space */}
      <div style={{
        flex: '1 1 62%', position: 'relative', overflow: 'hidden',
        border: '5px solid #111', borderRadius: '6px', margin: '4px 4px 12px 4px',
        background: '#fff',
        boxShadow: '6px 6px 0 rgba(0,0,0,0.85)',
        animation: 'panelSnap 0.55s cubic-bezier(.2,1.4,.4,1) both',
      }}>
        <img src={page.image_url} alt="" style={{
          width: '100%', height: '100%', objectFit: 'cover',
          animation: 'kenBurns 16s ease-out forwards',
        }} />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(rgba(0,0,0,0.14) 1px, transparent 1.6px)',
          backgroundSize: '7px 7px', mixBlendMode: 'multiply',
        }} />

        {/* SFX bursts — anchored to the panel, since that's where the "action" is */}
        {activeSfx.map((s, i) => (
          <div key={`${s.text}${i}`} style={{
            position: 'absolute',
            left: s.x || '44%', top: s.y || '18%',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 'clamp(32px, 4.5vw, 76px)',
            color: '#ffdd00',
            WebkitTextStroke: '3px #111',
            textShadow: '5px 5px 0 #e33, 8px 8px 0 rgba(0,0,0,0.6)',
            animation: 'sfxPop 0.45s cubic-bezier(.2,1.6,.4,1) both',
            zIndex: 9, pointerEvents: 'none',
          }}>{s.text}</div>
        ))}
      </div>

      {/* BOTTOM — narration text with karaoke word highlighting */}
      <div style={{
        flex: '1 1 38%', position: 'relative', margin: '0 4px 4px 4px',
        border: '5px solid #111', borderRadius: '6px',
        background: 'repeating-linear-gradient(180deg, #fffdf4 0px, #fffdf4 30px, #f6f0dc 31px)',
        boxShadow: '6px 6px 0 rgba(0,0,0,0.85)',
        padding: '4% 6%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflowY: 'auto',
        animation: 'panelSnap 0.55s cubic-bezier(.2,1.4,.4,1) 0.25s both',
      }}>
        <p style={{
          fontFamily: '"Comic Sans MS", "Segoe UI", cursive',
          fontSize: 'clamp(16px, 2.4vw, 28px)',
          lineHeight: 1.7, color: '#1a1a1a', fontWeight: 700,
          textAlign: 'center', margin: 0,
        }}>
          {page.words.map((w, i) => {
            const lit = t >= w.s
            const current = t >= w.s && t <= w.e
            return (
              <span key={i} style={{
                background: current ? '#ffd94d' : 'transparent',
                color: lit ? '#111' : '#b9b09a',
                borderRadius: '4px', padding: '0 2px',
                transition: 'color 0.15s ease, background 0.12s ease',
              }}>{w.w} </span>
            )
          })}
        </p>
      </div>

      {/* TO BE CONTINUED + borrow prompt */}
      {ended && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 10,
          background: 'rgba(0,0,0,0.25)', borderRadius: '8px',
        }}>
          <div style={{
            border: '6px solid #c1121f', color: '#c1121f',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 'clamp(30px, 4.4vw, 72px)', letterSpacing: '4px',
            padding: '14px 38px', borderRadius: '10px',
            background: 'rgba(255,252,240,0.92)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            animation: 'stampSlam 0.5s cubic-bezier(.2,1.3,.4,1) both',
            textAlign: 'center',
          }}>
            TO BE CONTINUED…
          </div>
          <div style={{
            position: 'absolute', bottom: '6%',
            fontFamily: '"Comic Sans MS", cursive', fontWeight: 700,
            fontSize: 'clamp(14px, 2vw, 26px)', color: '#fff',
            textShadow: '2px 2px 0 #111', textAlign: 'center',
            animation: 'promptIn 0.6s ease 0.8s both',
            padding: '0 16px',
          }}>
            Say "I want to borrow it!" 🎤 &nbsp;or&nbsp; "show me another comic!"
          </div>
        </div>
      )}
    </div>
  )
}

export default ComicReader