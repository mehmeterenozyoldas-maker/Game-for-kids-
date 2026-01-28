import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Scene } from './components/Scene';
import { HandInput } from './components/HandInput';
import { synth } from './utils/audio';

const App: React.FC = () => {
  // Shared ref for hand position, passed to both the tracker and the 3D scene
  const handPos = useRef(new THREE.Vector3(100, 0, 100));

  const handleStart = () => {
    synth.init();
    synth.resume();
  };

  return (
    <div 
      className="h-screen w-full bg-[#87CEEB] flex items-center justify-center relative overflow-hidden"
      onPointerDown={handleStart}
    >
      {/* Hand Tracker HUD */}
      <HandInput handPos={handPos} />

      {/* UI Overlay */}
      <div className="absolute top-8 left-8 z-10 pointer-events-none select-none">
        <h1 className="text-5xl font-black text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.2)] tracking-wider" style={{ fontFamily: 'Comic Sans MS, cursive, sans-serif' }}>
          Rainbow Grid!
        </h1>
        <p className="text-white text-xl font-bold mt-2 drop-shadow-md">
          Wave your hand to make music! 🎵
        </p>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]} 
        gl={{ antialias: true }}
      >
        <Scene handPos={handPos} />
      </Canvas>
      
      <div className="absolute bottom-4 w-full text-center z-10 pointer-events-none">
        <p className="text-white/80 font-bold text-lg animate-pulse">
          Find the Magic Ball!
        </p>
      </div>
    </div>
  );
};

export default App;