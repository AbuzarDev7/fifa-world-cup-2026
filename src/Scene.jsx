import React from 'react'
import { ScrollControls } from '@react-three/drei'
import Trophy from './Trophy'
import Carousel from './Carousel'
import { worldCupData } from './worldCupData'

export default function Scene({ setActiveIndex }) {
  return (
    <>
      <color attach="background" args={['#eaeaea']} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 10, 5]} intensity={3.0} castShadow />
      <directionalLight position={[-5, 8, -3]} intensity={2.0} color="#ffe8a0" />

      <hemisphereLight skyColor="#ffffff" groundColor="#bbbbbb" intensity={1.5} />

      {/* Trophy focused strong lights */}
      <pointLight position={[0, 3, 2]} intensity={8} color="#ffd700" distance={10} decay={2} />
      <pointLight position={[2, 2, 2]} intensity={6} color="#ffffff" distance={8} decay={2} />
      <pointLight position={[-2, 2, 2]} intensity={6} color="#ffe8a0" distance={8} decay={2} />
      <pointLight position={[0, 5, 0]} intensity={5} color="#fff5cc" distance={12} decay={2} />
      <spotLight position={[0, 8, 3]} angle={0.4} penumbra={0.3} intensity={10} color="#ffd700" castShadow />
      <spotLight position={[3, 6, -2]} angle={0.5} penumbra={0.4} intensity={8} color="#ffffff" />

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
