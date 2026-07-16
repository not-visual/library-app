import { useEffect, useState } from 'react'

function Splash({ onComplete }) {
  const [phase, setPhase] = useState('start')

  useEffect(() => {
    const t = []
    t.push(setTimeout(() => setPhase('grow'), 300))
    t.push(setTimeout(() => setPhase('reveal'), 1600))
    t.push(setTimeout(() => setPhase('hold'), 2300))
    t.push(setTimeout(() => setPhase('exit'), 3100))
    t.push(setTimeout(() => onComplete(), 3700))
    return () => t.forEach(clearTimeout)
  }, [])

  const grown = phase === 'grow' || phase === 'reveal' || phase === 'hold' || phase === 'exit'
  const revealed = phase === 'reveal' || phase === 'hold' || phase === 'exit'
  const exiting = phase === 'exit'

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 100,
      background: '#0f0f1a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
      opacity: exiting ? 0 : 1,
      transition: 'opacity 0.6s ease',
      pointerEvents: 'none',
    }}>
      {/* expanding color panel behind the book, easing outward smoothly (no bounce) */}
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        width: grown ? '1400px' : '40px',
        height: grown ? '1400px' : '40px',
        transform: 'translate(-50%, -50%)',
        borderRadius: grown ? '0%' : '50%',
        background: 'radial-gradient(ellipse 70% 70% at 50% 50%, #1c1c3a 0%, #0f0f1a 75%)',
        transition: 'width 1.3s cubic-bezier(.22,.61,.36,1), height 1.3s cubic-bezier(.22,.61,.36,1), border-radius 1.3s ease',
      }} />

      {/* the book icon itself, small -> large -> settles */}
      <div style={{
        position: 'relative', zIndex: 2,
        fontSize: grown ? '160px' : '28px',
        transition: 'font-size 1.3s cubic-bezier(.22,.61,.36,1)',
        filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))',
        opacity: phase === 'start' ? 0 : 1,
        transitionProperty: 'font-size, opacity',
        transitionDuration: '1.3s, 0.4s',
      }}>📖</div>

      {/* title, fades/settles in after the book has grown */}
      <div style={{
        position: 'absolute', zIndex: 3,
        bottom: revealed ? '32%' : '24%',
        textAlign: 'center',
        opacity: revealed ? 1 : 0,
        transition: 'bottom 0.7s cubic-bezier(.22,.61,.36,1), opacity 0.6s ease',
      }}>
        <div style={{
          fontFamily: 'Impact, "Arial Black", sans-serif',
          fontSize: '46px', color: '#fff', letterSpacing: '4px',
          textShadow: '3px 3px 0 rgba(0,0,0,0.4)',
        }}>KONPRO</div>
        <div style={{
          fontFamily: '"Comic Sans MS", cursive',
          fontSize: '20px', color: '#ffdd00', letterSpacing: '3px', marginTop: '4px',
        }}>L I B R A R Y</div>
      </div>
    </div>
  )
}

export default Splash