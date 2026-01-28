import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { synth, getNoteFromPosition } from '../utils/audio';

interface TileProps {
  position: [number, number, number];
  effectorPos: React.MutableRefObject<THREE.Vector3>;
  handPos: React.MutableRefObject<THREE.Vector3>;
}

export const Tile: React.FC<TileProps> = ({ position, effectorPos, handPos }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const wasActive = useRef(false);
  
  // Interaction Settings
  const INITIAL_Z = 0;
  const HOVER_HEIGHT = 1.5; 
  const RADIUS = 2.5;
  const TRIGGER_THRESHOLD = 0.4;
  
  // Calculate a static rainbow color based on position
  const rainbowColor = useMemo(() => {
    const color = new THREE.Color();
    // Use HSL for rainbow effect. 
    // Hue depends on X and Y position.
    const hue = ((position[0] * 0.05) + (position[1] * 0.05)) % 1;
    color.setHSL(hue, 0.9, 0.6); // High saturation, medium lightness
    return color;
  }, [position]);

  const activeColor = new THREE.Color("#ffffff"); // White hot when active
  const baseColor = rainbowColor;

  const noteFreq = useMemo(() => getNoteFromPosition(position[0], position[1]), [position]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const tileWorldX = position[0];
    const tileWorldZ = position[1]; 

    const getIntensity = (target: THREE.Vector3) => {
      const dx = tileWorldX - target.x;
      const dz = tileWorldZ - target.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < RADIUS) {
        return Math.pow(1 - (dist / RADIUS), 2);
      }
      return 0;
    };

    const iEffector = getIntensity(effectorPos.current);
    const iHand = getIntensity(handPos.current);
    const totalIntensity = Math.max(iEffector, iHand);

    // Audio & Haptics Trigger
    if (totalIntensity > TRIGGER_THRESHOLD && !wasActive.current) {
      wasActive.current = true;
      
      // Play note
      synth.playTone(noteFreq, 0.15);

      // Advanced Haptics: Only vibrate if hand caused the activation
      if (iHand > iEffector && typeof navigator !== 'undefined' && navigator.vibrate) {
        // Distinct pattern: Pulse (15ms) - Gap (30ms) - Pulse (15ms)
        // This creates a subtle "texture" feel rather than a generic buzz
        navigator.vibrate([15, 30, 15]);
      }
    } else if (totalIntensity < TRIGGER_THRESHOLD) {
      wasActive.current = false;
    }

    // Physics
    const targetZ = INITIAL_Z + totalIntensity * HOVER_HEIGHT;
    easing.damp(meshRef.current.position, 'z', targetZ, 0.1, delta);

    // Rotation: Subtle twist based on intensity
    const targetRotation = totalIntensity * (Math.PI / 4);
    easing.damp(meshRef.current.rotation, 'y', targetRotation, 0.1, delta);

    // Visuals
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    if (material) {
        // Shift to white when pressed, otherwise rainbow
        const targetColor = totalIntensity > 0.2 ? activeColor : baseColor;
        easing.dampC(material.color, targetColor, 0.2, delta);

        // Glow intensity
        const targetEmissive = totalIntensity * 1.5;
        easing.damp(material, 'emissiveIntensity', targetEmissive, 0.1, delta);
        
        // Emissive color matches the tile color but brighter
        easing.dampC(material.emissive, baseColor, 0.2, delta);
    }
  });

  return (
    <RoundedBox
      ref={meshRef}
      args={[1, 1, 0.5]}
      radius={0.2} 
      smoothness={4}
      position={position}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={baseColor}
        roughness={0.3}
        metalness={0.1}
        emissive={baseColor}
        emissiveIntensity={0}
      />
    </RoundedBox>
  );
};