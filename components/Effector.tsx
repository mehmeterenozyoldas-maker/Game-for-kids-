import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';

interface EffectorProps {
  effectorPos: React.MutableRefObject<THREE.Vector3>;
}

export const Effector: React.FC<EffectorProps> = ({ effectorPos }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    
    // Wider, slower movement for the game "target"
    const x = Math.sin(t * 0.8) * 8; 
    const z = Math.cos(t * 1.1) * 6; 
    const y = 2 + Math.sin(t * 3) * 0.5; 
    
    // Move the entire group (light + ball)
    if (groupRef.current) {
        groupRef.current.position.set(x, y, z);
    }
    
    // Rotate only the sphere mesh for visual flair
    if (meshRef.current) {
        meshRef.current.rotation.x += 0.02;
        meshRef.current.rotation.y += 0.03;
    }

    effectorPos.current.set(x, y, z);
  });

  return (
    <group ref={groupRef}>
        <Sphere 
            ref={meshRef} 
            args={[0.8, 32, 32]} 
            castShadow
        >
            <meshStandardMaterial 
                color="#FFD700" // Gold
                roughness={0.1} 
                metalness={0.8}
                emissive="#FFA500"
                emissiveIntensity={1}
            />
        </Sphere>
        
        {/* Light attached to the ball for zero lag */}
        {/* Positioned slightly above (relative Y=6) to match previous scene lighting */}
        <pointLight 
            color="#ffd700" 
            intensity={8} 
            distance={20} 
            decay={1} 
            castShadow 
            position={[0, 6, 0]}
        />
    </group>
  );
};