import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Tile } from './Tile';

interface GridProps {
  effectorPos: React.MutableRefObject<THREE.Vector3>;
  handPos: React.MutableRefObject<THREE.Vector3>;
}

export const Grid: React.FC<GridProps> = ({ effectorPos, handPos }) => {
  const { viewport } = useThree();

  // Configuration - Chunkier tiles for kids
  const tileSize = 1.2;
  const gap = 0.2; 
  const totalPerTile = tileSize + gap;
  
  // Buffer to cover rotation and edges so tiles don't cut off
  // Increased slightly to ensure full coverage on all aspect ratios
  const BUFFER = 8;

  // Calculate grid dimensions
  // Using Math.ceil ensures we always have enough tiles to cover the view
  const cols = Math.ceil(viewport.width / totalPerTile) + BUFFER;
  const rows = Math.ceil(viewport.height / totalPerTile) + BUFFER;

  const width = cols * totalPerTile;
  const height = rows * totalPerTile;

  const offsetX = width / 2 - totalPerTile / 2;
  const offsetY = height / 2 - totalPerTile / 2;

  const tiles = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        positions.push([
          x * totalPerTile - offsetX,
          y * totalPerTile - offsetY,
          0
        ]);
      }
    }
    return positions;
  }, [cols, rows, totalPerTile, offsetX, offsetY]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {/* No interactive plane needed anymore, input comes from webcam */}
      {tiles.map((pos) => (
        <Tile 
          key={`${pos[0]}-${pos[1]}`} 
          position={pos} 
          effectorPos={effectorPos} 
          handPos={handPos}
        />
      ))}
    </group>
  );
};