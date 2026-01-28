import React, { useRef } from 'react';
import { OrthographicCamera, Environment } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Grid } from './Grid';
import { Effector } from './Effector';

// Helper component to make a light follow a target vector
const LightFollower = ({ targetRef, color, intensity = 1 }: { targetRef: React.MutableRefObject<THREE.Vector3>, color: string, intensity?: number }) => {
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (light.current && targetRef.current) {
      // Lerp for smooth following (good for jittery hand input)
      light.current.position.lerp(new THREE.Vector3(targetRef.current.x, 8, targetRef.current.z), 0.1);
    }
  });
  return <pointLight ref={light} color={color} intensity={intensity} distance={20} decay={1} castShadow />;
};

interface SceneProps {
  handPos: React.MutableRefObject<THREE.Vector3>;
}

export const Scene: React.FC<SceneProps> = ({ handPos }) => {
  const effectorPos = useRef(new THREE.Vector3(0, 0, 0));
  const directionalLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }) => {
    if (directionalLightRef.current) {
      // Subtle randomized flicker effect
      // Combines a base pulse with high-frequency noise
      const t = clock.getElapsedTime();
      const basePulse = Math.sin(t * 2) * 0.1; // Slow pulse
      const noise = (Math.random() - 0.5) * 0.15; // Random flicker
      
      // Base intensity 1.0 + modifications
      directionalLightRef.current.intensity = 1.0 + basePulse + noise;
    }
  });

  return (
    <>
      <OrthographicCamera 
        makeDefault 
        position={[20, 20, 20]} 
        zoom={35} 
        near={-50} 
        far={200} 
        onUpdate={c => c.lookAt(0, 0, 0)}
      />

      {/* Bright, happy lighting */}
      <ambientLight intensity={0.6} />
      
      <directionalLight 
        ref={directionalLightRef}
        position={[10, 20, 10]} 
        intensity={1.0} 
        castShadow 
        shadow-mapSize={[1024, 1024]}
        color="#fff"
      >
        <orthographicCamera attach="shadow-camera" left={-30} right={30} top={30} bottom={-30} />
      </directionalLight>

      {/* Hand Light (Bright White/Blue magic) */}
      <LightFollower targetRef={handPos} color="#00ffff" intensity={8} />
      
      {/* Magic Ball Light is now inside the Effector component for perfect sync */}

      <Grid effectorPos={effectorPos} handPos={handPos} />
      <Effector effectorPos={effectorPos} />
      
      <Environment preset="park" />
      
      {/* Colorful floor background */}
      <mesh position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.1} />
      </mesh>
      
      {/* Background color */}
      <color attach="background" args={['#87CEEB']} /> 
    </>
  );
};