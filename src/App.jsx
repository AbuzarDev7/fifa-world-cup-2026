import { useState, Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { gsap } from 'gsap'
import Scene from './Scene'
import { worldCupData } from './worldCupData'

function App() {
  const [activeIndex, setActiveIndex] = useState(0)

  const rawIndex = typeof activeIndex === 'number' && !isNaN(activeIndex) ? Math.floor(activeIndex) : 0
  const safeIndex = ((rawIndex % worldCupData.length) + worldCupData.length) % worldCupData.length

  const [displayIndex, setDisplayIndex] = useState(safeIndex)
  const prevIndex = useRef(safeIndex)

  const yearRef = useRef()
  const hostRef = useRef()
  const winnerRef = useRef()
  const titleRef = useRef()

  const data = worldCupData[displayIndex] || worldCupData[0]

  useEffect(() => {
    if (prevIndex.current === safeIndex) return

    const targets = [yearRef.current, titleRef.current, hostRef.current, winnerRef.current].filter(Boolean)
    if (targets.length === 0) {
      setDisplayIndex(safeIndex)
      prevIndex.current = safeIndex
      return
    }

    const tl = gsap.timeline()

    // Smooth fade out old text
    tl.to(targets, {
      y: -12,
      opacity: 0,
      duration: 0.15,
      ease: 'power2.in',
      stagger: 0.02,
    })

    // Swap text data in React state mid-transition
    tl.add(() => {
      setDisplayIndex(safeIndex)
      prevIndex.current = safeIndex
    })

    // Smooth fade in new text
    tl.fromTo(
      targets,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', stagger: 0.03 }
    )

    return () => {
      tl.kill()
    }
  }, [safeIndex])

  return (
    <>
      {/* 3D Canvas Layer */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
        <Canvas camera={{ position: [0, 0, 10.0], fov: 45 }}>
          <Suspense fallback={null}>
            <Scene setActiveIndex={setActiveIndex} />
          </Suspense>
        </Canvas>
      </div>

      {/* HTML UI Overlay Layer */}
      <div className="ui-layer">
        <div className="header">
          <div className="header-title">The Immortals</div>
          <div className="header-menu">Menu</div>
        </div>

        <div className="middle-section">
          <div className="left-stats">
            <div className="stat-group">
              <span className="stat-label">Host</span>
              <span ref={hostRef} className="stat-value">{data.host}</span>
            </div>
            <div className="stat-group">
              <span className="stat-label">Winner</span>
              <span ref={winnerRef} className="stat-value">{data.winner}</span>
            </div>
          </div>

          <div ref={yearRef} className="right-year">
            {data.year}
          </div>
        </div>

        <div className="bottom-section">
          <div ref={titleRef} className="bottom-title">{data.title}</div>
        </div>
      </div>
    </>
  )
}

export default App
