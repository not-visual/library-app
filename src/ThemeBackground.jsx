// Genre backgrounds. New genre = new case here + a theme value in the DB.
function ThemeBackground({ theme }) {
  if (theme === 'space') return (
    <>
      <div style={{ position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 90% 70% at 50% 30%, #1b2a5e 0%, #0c1233 55%, #05070f 100%)' }} />
      <div style={{ position: 'absolute', left: '12%', top: '15%', width: '40%', height: '40%',
        background: 'radial-gradient(ellipse, rgba(122,90,248,0.25), transparent 65%)', filter: 'blur(10px)' }} />
      {[...Array(46)].map((_, i) => (
        <div key={i} style={{ position: 'absolute',
          left: `${(i * 7.3) % 100}%`, top: `${(i * 13.7) % 100}%`,
          width: i % 6 === 0 ? '3px' : '2px', height: i % 6 === 0 ? '3px' : '2px',
          borderRadius: '50%', background: '#fff', opacity: 0.35 + (i % 6) * 0.1,
          animation: `dotBob ${2 + (i % 4)}s ease-in-out ${i * 0.2}s infinite alternate` }} />
      ))}
    </>
  )
  if (theme === 'forest') return (
    <>
      <div style={{ position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 90% 80% at 50% 90%, #14401f 0%, #0b2413 50%, #041008 100%)' }} />
      <div style={{ position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 40% 50% at 50% 20%, rgba(190,150,255,0.18), transparent 70%)' }} />
      {[...Array(18)].map((_, i) => (
        <div key={i} style={{ position: 'absolute',
          left: `${(i * 11 + 4) % 94}%`, top: `${(i * 17 + 10) % 80}%`,
          width: '5px', height: '5px', borderRadius: '50%',
          background: '#d8ff9e', boxShadow: '0 0 10px 3px rgba(216,255,158,0.7)',
          animation: `dotBob ${3 + (i % 4)}s ease-in-out ${i * 0.5}s infinite alternate` }} />
      ))}
    </>
  )
  if (theme === 'noir') return (
    <>
      <div style={{ position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #10131c 0%, #1a1f2e 60%, #0a0c12 100%)' }} />
      <div style={{ position: 'absolute', left: '50%', top: '-10%', transform: 'translateX(-50%)',
        width: '55%', height: '85%',
        background: 'radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,244,200,0.16), transparent 70%)' }} />
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ position: 'absolute',
          left: `${i * 22 - 8}%`, top: `${45 + (i % 3) * 14}%`,
          width: '46%', height: '60px', borderRadius: '50%',
          background: 'rgba(200,205,220,0.06)', filter: 'blur(18px)',
          animation: `mistDrift ${16 + i * 4}s linear ${i * 3}s infinite` }} />
      ))}
    </>
  )
  if (theme === 'jungle') return (
    <>
      <div style={{ position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #b8541f 0%, #7a3a1a 35%, #1e3517 70%, #0d1c0c 100%)' }} />
      <div style={{ position: 'absolute', left: '50%', top: '18%', transform: 'translateX(-50%)',
        width: '160px', height: '160px', borderRadius: '50%',
        background: 'radial-gradient(circle, #ffd28a 30%, rgba(255,180,90,0.4) 60%, transparent 75%)' }} />
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{ position: 'absolute',
          left: `${(i * 9 + 3) % 92}%`, top: `${(i * 19) % 85}%`,
          width: '14px', height: '8px', borderRadius: '50% 0 50% 0',
          background: '#3f7d2c', opacity: 0.8,
          animation: `dotBob ${4 + (i % 3)}s ease-in-out ${i * 0.6}s infinite alternate` }} />
      ))}
    </>
  )
  // default: comic burst
  const rays = []
  for (let i = 0; i < 12; i++) {
    const a = i * 30
    rays.push(`${i % 2 === 0 ? '#e63946' : '#f6c90e'} ${a}deg ${a + 15}deg, transparent ${a + 15}deg ${a + 30}deg`)
  }
  return (
    <>
      <div style={{ position: 'absolute', inset: '-25%',
        background: `conic-gradient(from 0deg at 50% 50%, ${rays.join(',')})`,
        animation: 'burstSpin 45s linear infinite' }} />
      <div style={{ position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 70% 60% at 50% 50%, transparent 28%, rgba(21,71,138,0.88) 75%, #103a70 100%)' }} />
      <div style={{ position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1.6px, transparent 2.4px)',
        backgroundSize: '18px 18px',
        maskImage: 'radial-gradient(ellipse at center, transparent 25%, black 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 25%, black 70%)' }} />
      {[...Array(8)].map((_, i) => (
        <div key={i} style={{ position: 'absolute',
          left: `${(i * 13 + 5) % 92}%`, top: `${(i * 23 + 8) % 85}%`,
          width: `${14 + (i % 3) * 8}px`, height: `${14 + (i % 3) * 8}px`,
          borderRadius: '50%', background: '#f6c90e', border: '3px solid rgba(0,0,0,0.25)',
          animation: `dotBob ${3 + (i % 3)}s ease-in-out ${i * 0.4}s infinite alternate` }} />
      ))}
    </>
  )
}
export default ThemeBackground