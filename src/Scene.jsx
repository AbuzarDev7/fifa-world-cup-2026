import React from 'react'
import { Environment, ScrollControls } from '@react-three/drei'
import Trophy from './Trophy'
import Carousel from './Carousel'
import { worldCupData } from './worldCupData'

export default function Scene({ setActiveIndex }) {
  return (
    <>
      <color attach="background" args={['#eaeaea']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} />

      <Environment preset="studio" />

      {/* Background 3D World Cup Trophy */}
      <Trophy />

      <ScrollControls
        pages={10}
        damping={0.1}
      >
        <Carousel setActiveIndex={setActiveIndex} />
      </ScrollControls>
    </>
  )
}
