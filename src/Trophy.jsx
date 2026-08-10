import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'

export default function Trophy(props) {
  const groupRef = useRef()
  const { scene } = useGLTF('/world_cup_trophy.glb')
  const clonedScene = useMemo(() => scene.clone(), [scene])

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2
    }
  })

  return (
    <group ref={groupRef} {...props} position={[0, -0.7, -0.5]} scale={[0.008, 0.008, 0.008]}>
      <primitive object={clonedScene} />
    </group>
  )
}

useGLTF.preload('/world_cup_trophy.glb')

