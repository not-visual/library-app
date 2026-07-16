import { useEffect, useState, useRef } from 'react'
import StoryPlayer from './StoryPlayer'
import GenreGrid from './GenreGrid'
import IntroSplash from './Splash'
import { useResponsive } from './useResponsive'

const RAILWAY = 'https://library-assistant-production-402c.up.railway.app'
// Story endpoints run on your local backend for now.
// After deploying the new backend to Railway, change this to the RAILWAY url.
const STORY_API = 'https://library-assistant-production-402c.up.railway.app'

function App() {
  const [books, setBooks] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [showBooks, setShowBooks] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedBook, setSelectedBook] = useState(null)
  const [story, setStory] = useState(null)
  const lastStoryId = useRef(null)
  const lastCategory = useRef(null)
  const lastBookId = useRef(null)
  const sessionId = useRef('default')
  const { isMobile } = useResponsive()

  const fetchBooks = (category, availability = 'all') => {
    setLoading(true)
    let url = `${RAILWAY}/books`
    const params = []
    if (category && category !== 'all') params.push(`category=${category}`)
    if (availability && availability !== 'all') params.push(`availability=${availability}`)
    if (params.length > 0) url += '?' + params.join('&')

    fetch(url)
      .then(r => r.json())
      .then(data => {
        setBooks(data)
        setLoading(false)
        setShowBooks(true)
        setSelectedBook(null)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }

  const fetchBook = (bookId) => {
    fetch(`${RAILWAY}/books/${bookId}`)
      .then(r => r.json())
      .then(data => {
        setSelectedBook(data)
        setShowBooks(false)
      })
      .catch(console.error)
  }

  // Reset state on page load
  useEffect(() => {
    fetch(`${RAILWAY}/webhook/display`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: null, availability: 'all', session_id: 'default' })
    }).catch(console.error)

    fetch(`${RAILWAY}/webhook/book/reset?session_id=default`)
      .catch(console.error)

    fetch(`${STORY_API}/webhook/story/reset?session_id=default`)
      .catch(console.error)
  }, [])

  // Poll for category changes
  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`${RAILWAY}/webhook/display/latest?session_id=${sessionId.current}`)
        .then(r => r.json())
        .then(data => {
          const newKey = `${data.category}-${data.availability}`
          if (data.category && data.category !== 'null' && newKey !== lastCategory.current) {
            lastCategory.current = newKey
            setActiveCategory(data.category)
            fetchBooks(data.category, data.availability || 'all')
          }
        })
        .catch(console.error)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Poll for individual book changes
  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`${RAILWAY}/webhook/book/latest?session_id=${sessionId.current}`)
        .then(r => r.json())
        .then(data => {
          if (data.book_id && data.book_id !== lastBookId.current) {
            lastBookId.current = data.book_id
            fetchBook(data.book_id)
          }
        })
        .catch(console.error)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Poll for story playback requests
  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`${STORY_API}/webhook/story/latest?session_id=${sessionId.current}`)
        .then(r => r.json())
        .then(data => {
          if (data.story && data.story.story_id !== lastStoryId.current) {
            lastStoryId.current = data.story.story_id
            setStory(data.story)
          }
        })
        .catch(console.error)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Load KonPro avatar widget
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://cdn.konpro.ai/widget/index.min.js'
    script.async = true

    script.onload = () => {
      setTimeout(() => {
        if (!window.KonAI) return
        window.KonAI.init({
          sessionEndpoint: `${RAILWAY}/api/widget-session`,
          agenticAvatarId: '83647634-05e1-4a83-bb7b-2274f9142dde',
          containerId: 'konpro-avatar',
          position: { position: 'relative' },
          audioOnly: false,
          enableLipsync: true,
          enableWebRTC: true,
          usePlaceholderVideo: true,
          videoFit: 'contain',
          allowInterruption: true,
          uiDetails: {
  showTranscript: false,
  showHeader: false,
  showStatus: false,
  showControls: {
    call: true,
    mute: true,
    interrupt: false,
    audioMute: false,
  },
},
  
          onReady: (w) => console.log('Widget ready', w),
          onError: (err) => console.error('Widget error', err),
        })
      }, 1000)
    }

    script.onerror = () => console.log('Failed to load KonPro script')
    document.body.appendChild(script)
  }, [])

  const handleClose = () => {
    setShowBooks(false)
    setSelectedBook(null)
    setBooks([])
    setActiveCategory(null)
    lastCategory.current = null
    lastBookId.current = 'closed'

    fetch(`${RAILWAY}/webhook/display`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: null, availability: 'all', session_id: 'default' })
    }).catch(console.error)

    fetch(`${RAILWAY}/webhook/book/reset?session_id=default`)
      .catch(console.error)
  }

  const handleStoryEnd = () => {
    setStory(null)
    lastStoryId.current = null
    fetch(`${STORY_API}/webhook/story/reset?session_id=default`).catch(console.error)
  }

  const CATEGORY_LABELS = {
    all: '📚 All Books',
    scifi: '🚀 Sci-Fi',
    drama: '🎭 Drama',
    fiction: '📖 Fiction',
    children: '🧸 Children'
  }

  const [introDone, setIntroDone] = useState(false)
  const isSmallBox = introDone

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#0f0f1a',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* AVATAR */}
      <div
        id="konpro-avatar"
        className={isSmallBox ? 'avatar-mini' : ''}
        style={{
  position: isSmallBox ? 'absolute' : 'relative',
  bottom: isSmallBox ? (isMobile ? '12px' : '24px') : undefined,
  left: isSmallBox ? (isMobile ? '12px' : '24px') : undefined,
  width: isSmallBox ? (isMobile ? '120px' : '260px') : '100%',
  height: isSmallBox ? (isMobile ? '160px' : '340px') : '100%',
  borderRadius: isSmallBox ? '16px' : '0',
  overflow: 'hidden',
  zIndex: 50,
  transition: 'all 0.5s ease',
  boxShadow: isSmallBox ? '0 8px 32px rgba(0,0,0,0.5)' : 'none',
}}
      />

      {/* INTRO SPLASH — plays once on load */}
{!introDone && <IntroSplash onComplete={() => setIntroDone(true)} />}

{/* GENRE GRID — manual click-through home screen */}
{introDone && !story && !showBooks && !selectedBook && (
  <GenreGrid onOpenGallery={(galleryStory) => setStory(galleryStory)} />
)}

      {/* BOOK CATALOGUE PANEL */}
      {showBooks && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '100%', height: '100%',
          background: '#0f0f1a',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 5,
          animation: 'fadeIn 0.4s ease',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '24px 32px',
            borderBottom: '1px solid #1a1a2e',
          }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: 'white' }}>
                {CATEGORY_LABELS[activeCategory] || '📚 Library Catalogue'}
              </h2>
              <p style={{ color: '#888', fontSize: '13px', marginTop: '4px' }}>
                {books.length} books found
              </p>
            </div>
            <button onClick={handleClose} style={{
              background: '#1a1a2e',
              border: '1px solid #2a2a3e',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
            }}>
              ✕ Close
            </button>
          </div>

          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px 32px 24px 300px',
          }}>
            {loading ? (
              <p style={{ color: '#888' }}>Loading books...</p>
            ) : books.length === 0 ? (
              <p style={{ color: '#888' }}>No books found.</p>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '20px',
              }}>
                {books.map(book => (
                  <div key={book.id} style={{
                    background: '#1a1a2e',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid #2a2a3e',
                  }}>
                    <div style={{ height: '200px', background: '#2a2a3e', overflow: 'hidden' }}>
                      {book.image_url ? (
                        <img
                          src={book.image_url}
                          alt={book.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => e.target.style.display = 'none'}
                        />
                      ) : (
                        <div style={{
                          width: '100%', height: '100%',
                          display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: '48px',
                        }}>📖</div>
                      )}
                    </div>
                    <div style={{ padding: '14px' }}>
                      <p style={{ fontWeight: '700', fontSize: '14px', marginBottom: '4px', color: 'white' }}>
                        {book.title}
                      </p>
                      <p style={{ color: '#888', fontSize: '12px', marginBottom: '8px' }}>
                        {book.author}
                      </p>
                      <span style={{
                        background: book.available_copies > 0 ? '#1a472a' : '#4a1a1a',
                        color: book.available_copies > 0 ? '#4ade80' : '#f87171',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '600',
                      }}>
                        {book.available_copies > 0 ? `${book.available_copies} Available` : 'Borrowed'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INDIVIDUAL BOOK DETAIL */}
      {selectedBook && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '100%', height: '100%',
          zIndex: 5,
          animation: 'fadeIn 0.4s ease',
          overflow: 'hidden',
        }}>
          {selectedBook.image_url && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%', height: '100%',
              backgroundImage: `url(${selectedBook.image_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(20px) brightness(0.3)',
              transform: 'scale(1.1)',
            }} />
          )}

          <div style={{
            position: 'absolute',
            top: 0, left: 0,
            width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.5)',
          }} />

          <div style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            padding: '40px 60px 40px 300px',
            gap: '60px',
          }}>
            {selectedBook.image_url && (
              <img
                src={selectedBook.image_url}
                alt={selectedBook.title}
                style={{
                  width: '220px',
                  height: '320px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                  flexShrink: 0,
                }}
              />
            )}

            <div style={{ flex: 1 }}>
              <p style={{
                color: '#888', fontSize: '14px',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '2px'
              }}>
                {selectedBook.category}
              </p>
              <h1 style={{
                fontSize: '48px', fontWeight: '900',
                color: 'white', marginBottom: '12px', lineHeight: '1.1'
              }}>
                {selectedBook.title}
              </h1>
              <p style={{ fontSize: '20px', color: '#aaa', marginBottom: '32px' }}>
                {selectedBook.author}
              </p>
              {selectedBook.summary && (
                <p style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: 'white',
                  lineHeight: '1.7',
                  maxWidth: '600px',
                  marginBottom: '32px',
                }}>
                  {selectedBook.summary}
                </p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{
                  background: selectedBook.available_copies > 0 ? '#1a472a' : '#4a1a1a',
                  color: selectedBook.available_copies > 0 ? '#4ade80' : '#f87171',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '700',
                }}>
                  {selectedBook.available_copies > 0 ? `${selectedBook.available_copies} copies available` : 'Currently borrowed'}
                </span>
                <button onClick={handleClose} style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '8px 20px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                }}>
                  ✕ Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STORY PLAYER */}
      {story && <StoryPlayer key={story.story_id} story={story} onEnd={handleStoryEnd} onSelectStory={setStory} />}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}

export default App