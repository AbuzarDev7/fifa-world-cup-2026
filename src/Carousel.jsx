import React, { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import * as THREE from 'three'
import { worldCupData } from './worldCupData'

// Curated high quality football team match & celebration photos
const teamPhotoMap = {
  brazil: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80',
  argentina: 'https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?w=800&auto=format&fit=crop&q=80',
  germany: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=800&auto=format&fit=crop&q=80',
  italy: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&auto=format&fit=crop&q=80',
  france: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800&auto=format&fit=crop&q=80',
  uruguay: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&auto=format&fit=crop&q=80',
  england: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800&auto=format&fit=crop&q=80',
  spain: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=800&auto=format&fit=crop&q=80',
  default: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=80'
}

// Safely draw loaded football team photo onto a 2D Canvas Texture
function drawTeamCanvas(imgOrNull) {
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 500
  const ctx = canvas.getContext('2d')

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, 800, 500, 24)
  ctx.clip()

  if (imgOrNull) {
    // Scale football team image to cover 800x500
    const hRatio = 800 / imgOrNull.width
    const vRatio = 500 / imgOrNull.height
    const ratio = Math.max(hRatio, vRatio)
    const shiftX = (800 - imgOrNull.width * ratio) / 2
    const shiftY = (500 - imgOrNull.height * ratio) / 2

    ctx.drawImage(
      imgOrNull,
      0, 0, imgOrNull.width, imgOrNull.height,
      shiftX, shiftY, imgOrNull.width * ratio, imgOrNull.height * ratio
    )
  } else {
    // Dynamic Football Stadium Field Gradient (Fallback)
    const g = ctx.createLinearGradient(0, 0, 800, 500)
    g.addColorStop(0, '#0f172a')
    g.addColorStop(0.5, '#1e293b')
    g.addColorStop(1, '#080a10')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 800, 500)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(400, 250, 150, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Glossy lighting & vignette overlay
  const glass = ctx.createLinearGradient(0, 0, 800, 500)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.12)')
  glass.addColorStop(0.5, 'rgba(0, 0, 0, 0)')
  glass.addColorStop(1, 'rgba(0, 0, 0, 0.35)')
  ctx.fillStyle = glass
  ctx.fillRect(0, 0, 800, 500)

  // Card Border Frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  ctx.lineWidth = 4
  ctx.strokeRect(4, 4, 792, 492)

  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

const RADIUS = 5.6
const CARD_W = 1.7
const CARD_H = 1.0625

export default function Carousel({ setActiveIndex }) {
  const group = useRef()
  const scroll = useScroll()
  const lastIndex = useRef(-1)

  useFrame((state, delta) => {
    if (!group.current) return
    const totalItems = worldCupData.length
    const rawOffset = scroll?.offset ?? 0
    const offset = isNaN(rawOffset) ? 0 : Math.min(Math.max(0, rawOffset), 1)

    // Smooth scroll-driven 3D rotation
    const targetRotation = -offset * ((totalItems - 1) / totalItems) * Math.PI * 2

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetRotation,
      6,
      delta
    )

    // Sync active item index with UI
    const currentIdx = Math.min(
      Math.max(0, Math.round(offset * (totalItems - 1))),
      totalItems - 1
    )

    if (currentIdx !== lastIndex.current) {
      lastIndex.current = currentIdx
      setActiveIndex(currentIdx)
    }
  })

  return (
    <group ref={group}>
      {worldCupData.map((item, i) => {
        const angle = (i / worldCupData.length) * Math.PI * 2
        const x = Math.sin(angle) * RADIUS
        const z = Math.cos(angle) * RADIUS
        return (
          <CarouselCard
            key={i}
            index={i}
            item={item}
            position={[x, 0, z]}
            rotation={[0, angle, 0]}
            groupRef={group}
            totalItems={worldCupData.length}
            scroll={scroll}
          />
        )
      })}
    </group>
  )
}

function CarouselCard({ item, position, rotation, index, groupRef, totalItems, scroll }) {
  const meshRef = useRef()
  const matRef = useRef()
  const [texture, setTexture] = useState(() => drawTeamCanvas(null))
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const winnerKey = (item.winner || '').toLowerCase()
    let photoUrl = teamPhotoMap.default
    for (const key in teamPhotoMap) {
      if (winnerKey.includes(key)) {
        photoUrl = teamPhotoMap[key]
        break
      }
    }

    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = () => {
      setTexture(drawTeamCanvas(img))
    }
    img.onerror = () => {
      // Safe fallback: retains stadium backdrop, 0% crash risk
    }
    img.src = photoUrl
  }, [item.winner])

  useFrame((state, delta) => {
    if (!meshRef.current || !groupRef.current) return

    const anglePerItem = (Math.PI * 2) / totalItems
    const itemAngle = (index / totalItems) * Math.PI * 2
    let currentRot = groupRef.current.rotation.y

    // Calculate card offset from center front
    let diff = (itemAngle + currentRot) % (Math.PI * 2)
    if (diff > Math.PI) diff -= Math.PI * 2
    if (diff < -Math.PI) diff += Math.PI * 2

    const distFromFront = Math.abs(diff)
    const maxVisibleAngle = anglePerItem * 2.2

    if (distFromFront > maxVisibleAngle) {
      meshRef.current.visible = false
    } else {
      meshRef.current.visible = true

      // Lerp scale and opacity for depth effect
      const t = Math.min(distFromFront / anglePerItem, 1)
      const baseScale = THREE.MathUtils.lerp(1.0, 0.8, t)
      const hoverBoost = hovered ? 1.06 : 1.0
      const targetW = CARD_W * baseScale * hoverBoost
      const targetH = CARD_H * baseScale * hoverBoost
      const targetOpacity = THREE.MathUtils.lerp(1.0, 0.35, t)

      meshRef.current.scale.x = THREE.MathUtils.damp(meshRef.current.scale.x, targetW / CARD_W, 8, delta)
      meshRef.current.scale.y = THREE.MathUtils.damp(meshRef.current.scale.y, targetH / CARD_H, 8, delta)

      if (matRef.current) {
        matRef.current.opacity = THREE.MathUtils.damp(
          matRef.current.opacity ?? 1,
          targetOpacity,
          8,
          delta
        )
      }
    }
  })

  const handleClick = (e) => {
    e.stopPropagation()
    if (scroll && scroll.el) {
      const targetScroll = (index / (totalItems - 1)) * (scroll.el.scrollHeight - scroll.el.clientHeight)
      scroll.el.scrollTo({ top: targetScroll, behavior: 'smooth' })
    }
  }

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <planeGeometry args={[CARD_W, CARD_H]} />
      <meshBasicMaterial
        ref={matRef}
        map={texture}
        transparent={true}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}


