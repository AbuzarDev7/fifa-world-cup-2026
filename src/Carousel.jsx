import React, { useRef, useState, useEffect } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { useScroll, shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { worldCupData } from './worldCupData'

// Local high quality historic World Cup images
import img1930 from './1930.webp'
import img1934 from './Italy-line-up-before-the-1934-FIFA-World-Cup-final.webp'
import img1938 from './GettyImages-3381345.jpg.webp'
import img1950 from './1950.jpg'
import img1958 from './1958.jpg'
import img1982 from './1982.jpg'

// Custom WebGL Water Ripple & Refraction Shader Material
const CardWaterMaterial = shaderMaterial(
  {
    uTexture: null,
    uTime: 0,
    uHover: 0,
    uOpacity: 1.0,
  },
  // Vertex Shader: 3D liquid wave surface displacement
  /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    uniform float uTime;
    uniform float uHover;

    void main() {
      vUv = uv;
      vNormal = normal;
      vec3 pos = position;

      // 3D liquid wave displacement
      float wave1 = sin(pos.x * 6.0 + pos.y * 4.0 + uTime * 2.5) * 0.025;
      float wave2 = cos(pos.x * 4.0 - pos.y * 5.0 + uTime * 1.8) * 0.02;
      float hoverWave = sin(length(pos.xy) * 12.0 - uTime * 5.0) * 0.04 * uHover;

      pos.z += wave1 + wave2 + hoverWave;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader: Water refraction distortion, caustics, and chromatic aberration
  /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHover;
    uniform float uOpacity;

    void main() {
      vec2 uv = vUv;

      // Dynamic liquid water refraction UV distortion
      float waveX = sin(uv.y * 16.0 + uTime * 2.4) * 0.012;
      float waveY = cos(uv.x * 16.0 + uTime * 2.0) * 0.012;

      // Concentric mouse hover ripples
      vec2 center = vec2(0.5);
      float dist = length(uv - center);
      float ripple = sin(dist * 35.0 - uTime * 6.0) * 0.022 * uHover;

      vec2 distortedUv = clamp(uv + vec2(waveX + ripple, waveY + ripple), 0.0, 1.0);

      // Chromatic Aberration in water refraction
      float ca = 0.004 + 0.007 * uHover;
      float r = texture2D(uTexture, distortedUv + vec2(ca, 0.0)).r;
      float g = texture2D(uTexture, distortedUv).g;
      float b = texture2D(uTexture, distortedUv - vec2(ca, 0.0)).b;
      vec4 texColor = vec4(r, g, b, 1.0);

      // Water Surface Caustics / Sun Shimmer lines
      float caustic = sin((distortedUv.x * 14.0 + distortedUv.y * 10.0) + uTime * 3.0) 
                    * cos((distortedUv.x * 10.0 - distortedUv.y * 14.0) - uTime * 2.2);
      caustic = smoothstep(0.3, 0.85, caustic) * 0.3;

      // Water sheen specular highlight (cyan/blue shimmer tint)
      vec3 waterShimmer = vec3(0.2, 0.7, 1.0) * caustic * (0.8 + uHover * 0.6);

      vec3 finalColor = texColor.rgb + waterShimmer;

      gl_FragColor = vec4(finalColor, uOpacity);
    }
  `
)

extend({ CardWaterMaterial })

// Custom specific photos per World Cup year
const yearPhotoMap = {
  '1930': img1930,
  '1934': img1934,
  '1938': img1938,
  '1950': img1950,
  '1954': "https://imgs.search.brave.com/0m2l5G0Bv2xiwEuTXvyvna4UGBs1u40O-yGOA5ViSbA/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdlcy5jb20vaWQvNTQ1/NzQzMDc3L3Bob3Rv/LzE5NTQtZmlmYS13/b3JsZC1jdXAtaW4t/c3dpdHplcmxhbmQt/bGluZS11cC1vZi10/aGUtZ2VybWFuLW5hdGlvbmFsLXRlYW0tYmVmb3JlLXRoZS1m/aW5hbC5qcGc_cz02MTJ4NjEyJnc9MCZr/PTIwJmM9RGNXMHF2/aXI4eTFfd19iQVky/eEJDSkt2ZmxmeXBR/WmNhUmMxMm5HdFp6/cz0",
  '1958': img1958,
  '1962': "https://imgs.search.brave.com/8CP6PEvZN0xPfIdG-OI0APA4RwoSsTKPo205esE-4cY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRpYS5nZXR0eWltYWdlcy5jb20vaWQvODA3/NDk2NTUvcGhvdG8vZm9vdGJhbGwtMTd0/aC1qdW5lLTE5NjIt/c2FudGlhZ28tY2hp/bGUtd29ybGQtY3Vw/LWZpbmFscy1maW5hbC1icmF6aWwtMy12/LWN6ZWNob3Nsb3Zh/a2lhLTEuanBnP3M9/NjEyeDYxMiZ3PTAm/az0yMCZjPUVQeTkx/ZkRTN3FWUGl6ckll/VkZzaWFSNUtDUHBo/X29xdzlZcG8tT3dn/WjQ9",
  '1966': "https://imgs.search.brave.com/wgLzwHpVwdG3JOGFDg1zS_uv_cncsiauXkDbwdVIP8w/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/c2l4dGllc2NpdHku/bmV0L1dlbWJsZXkv/NjZ0ZWFtLmpwZw",
  '1970': "https://imgs.search.brave.com/sLmk69niS4LQIvPlsH3Sc5kzWMV6OhIyOM9RzazSIVg/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9wcmV2/aWV3LnJlZGQuaXQv/MTk3MHMtd29ybGQt/Y3VwLWFsbC1zdGFycy0xMS10ZWFtLWZv/cm1hdGlvbi00LTMt/My12MC1hdThrNXRz/ZTZkYmYxLmpwZWc_/d2lkdGg9NjQwJmNy/b3A9c21hcnQmYXV0/bz13ZWJwJnM9ZTAz/NWYxYjFmN2Q2YmMy/OGFmYjQ4YWNmM2Q0/YzExNzliNjUzNzdm/Mg",
  '1974': "https://imgs.search.brave.com/mYRA5uZJB1mxS-5HndiAe4s8mfqjzxPiNohQ2RK7HVM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/cGljdHVyZWFsbGlh/bmNlLnNvZGF0ZWNo/LmNvbS9TQ0tBL3B1/YmxpYy8xMzAyMDU1/LmpwZw",
  '1978': "https://imgs.search.brave.com/jbIdIOyc7FBVHarjiIU7TseFHpeZylNTks_GGHRbww0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/b2x5bXBpY3MuY29t/L2ltYWdlcy9pbWFn/ZS9wcml2YXRlL3Rf/c18xNl85X2dfYXV0/by90X3NfdzE0NjAv/Zl9hdXRvL3ByaW1h/cnkvZm5tb2t2dTB6/cmdyZHdqbGp4dXc", 
  '1982': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdaxRCJ0ZeYC_fSrjOJ-RE6qOmvW2NUQ18lAFaPcXczg&s=10",
  '1986': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQD_fR4ww7MNgRzgDcc2xrK_UTEsKlIN5tL44gGPZ-QhRp6nU0cuLeHipA&s=10",
  '1990': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxe7B0fP3LN0dRTPf5unp5Vk_r_iDHCTRWR3WZsx-cqQ&s=10",
  '1994': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaMNFgmK-hBdnhdo6q-CuB3SiLXXiwAjFsRlbGuMbD8g&s=10",
  '1998': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCxIyU1qnixJ_9q204V00mgc2y-_FIQpVVNa4XTuE_ayNNRHYp0Fq6qqc&s=10",
  '2002': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9htIR7PsB96O34IrNA3YpWstzUpDsMhT31sxUH2NSDFh5BSm6q_tX45U&s=10",
  '2006': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTc27WBqVm3BfxB6hcCUFsOe9VdDWvBCj32f8_pevE3fGIfqSjbuXrZnI_C&s=10",
  '2010': "https://static01.nyt.com/images/2010/07/12/sports/soccer/12soccerA1/12soccerA1-articleLarge.jpg?quality=75&auto=webp&disable=upscale",
  '2014': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6OtVy4AJN5ZY7n5m3EuLx_0duCVr-II1df_PLOB5r5CvRQYsAXDtipJ2m&s=10",
  '2018': "https://images.mlssoccer.com/image/private/t_editorial_landscape_12_desktop/mls-lag-prd/jua6trkfwsccfydfm02f.jpg",
  '2022': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMEQDjSBXL_LvhWR5SFCp-9AGuAv2iETnEZAxlitSIhto4vjZb7m-jKL0&s=10",
  '2026': "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpsqkC-OuqB8vowZ_HL5_Ji5sBzmWrewmyEgXz4HVWtQy_gk9rCpQMLpY&s=10",
};

const localFallbackMap = {
  '1930': img1930,
  '1934': img1934,
  '1938': img1938,
  '1950': img1950,
  '1954': img1950,
  '1958': img1958,
  '1962': img1958,
  '1982': img1982,
}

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

const RADIUS = 7.5
const CARD_W = 1.0
const CARD_H = 0.68
const textureLoader = new THREE.TextureLoader()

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
  const [texture, setTexture] = useState(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    let photoUrl = yearPhotoMap[item.year]
    if (!photoUrl) {
      const winnerKey = (item.winner || '').toLowerCase()
      for (const key in teamPhotoMap) {
        if (winnerKey.includes(key)) {
          photoUrl = teamPhotoMap[key]
          break
        }
      }
    }
    if (!photoUrl) photoUrl = teamPhotoMap.default

    const localAsset = localFallbackMap[item.year] || img1958 || img1930

    function loadImage(url, isFallback = false) {
      if (!url) {
        setTexture(drawTeamCanvas(null))
        return
      }
      const img = new Image()
      if (typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) {
        img.crossOrigin = 'Anonymous'
      }
      img.onload = () => {
        setTexture(drawTeamCanvas(img))
      }
      img.onerror = () => {
        if (!isFallback && localAsset && localAsset !== url) {
          loadImage(localAsset, true)
        } else {
          setTexture(drawTeamCanvas(null))
        }
      }
      img.src = url
    }

    loadImage(photoUrl)
  }, [item.year, item.winner])

  useFrame((state, delta) => {
    if (!meshRef.current || !groupRef.current) return

    if (matRef.current) {
      matRef.current.uTime = state.clock.getElapsedTime()
      matRef.current.uHover = THREE.MathUtils.damp(
        matRef.current.uHover || 0,
        hovered ? 1.0 : 0.0,
        8,
        delta
      )
      if (texture) {
        matRef.current.uTexture = texture
      }
    }

    const anglePerItem = (Math.PI * 2) / totalItems
    const itemAngle = (index / totalItems) * Math.PI * 2
    let currentRot = groupRef.current.rotation.y

    // Calculate card offset from center front
    let diff = (itemAngle + currentRot) % (Math.PI * 2)
    if (diff > Math.PI) diff -= Math.PI * 2
    if (diff < -Math.PI) diff += Math.PI * 2

    const distFromFront = Math.abs(diff)
    const maxVisibleAngle = anglePerItem * 1.6

    if (distFromFront > maxVisibleAngle) {
      meshRef.current.visible = false
    } else {
      meshRef.current.visible = true

      // Scale & opacity lerp: center card is prominent, side cards shrink with clean gaps
      const t = Math.min(distFromFront / anglePerItem, 1.0)
      const curve = Math.pow(t, 0.7)
      
      const baseScale = THREE.MathUtils.lerp(1.3, 0.55, curve)
      const hoverBoost = hovered ? 1.06 : 1.0
      const targetW = CARD_W * baseScale * hoverBoost
      const targetH = CARD_H * baseScale * hoverBoost
      const targetOpacity = THREE.MathUtils.lerp(1.0, 0.15, curve)

      meshRef.current.scale.x = THREE.MathUtils.damp(meshRef.current.scale.x, targetW / CARD_W, 8, delta)
      meshRef.current.scale.y = THREE.MathUtils.damp(meshRef.current.scale.y, targetH / CARD_H, 8, delta)

      if (matRef.current) {
        matRef.current.uOpacity = THREE.MathUtils.damp(
          matRef.current.uOpacity ?? 1,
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

  const displayTexture = texture || drawTeamCanvas(null)

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <planeGeometry args={[CARD_W, CARD_H, 32, 32]} />
      <cardWaterMaterial
        ref={matRef}
        uTexture={displayTexture}
        transparent={true}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}


