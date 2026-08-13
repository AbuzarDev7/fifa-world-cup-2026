import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'

export default function Trophy({ position = [0, -0.95, -0.2], scale = [0.007, 0.007, 0.007], ...props }) {
  const groupRef = useRef()
  const { scene } = useGLTF('/world_cup_trophy.glb')
  const clonedScene = useMemo(() => scene.clone(), [scene])

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 1
    }
  })

  return (
    <group ref={groupRef} position={position} scale={scale} {...props}>
      <primitive object={clonedScene} />
    </group>
  )
}

useGLTF.preload('/world_cup_trophy.glb')

