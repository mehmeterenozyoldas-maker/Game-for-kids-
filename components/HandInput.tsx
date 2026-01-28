import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm';
import * as THREE from 'three';

interface HandInputProps {
  handPos: React.MutableRefObject<THREE.Vector3>;
}

export const HandInput: React.FC<HandInputProps> = ({ handPos }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId: number;

    const setupMediaPipe = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });

      startWebcam();
    };

    const startWebcam = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", predictWebcam);
        }
        setLoading(false);
      }
    };

    const predictWebcam = () => {
      if (!handLandmarker || !videoRef.current) return;

      const startTimeMs = performance.now();
      if (videoRef.current.currentTime > 0) {
        const result = handLandmarker.detectForVideo(videoRef.current, startTimeMs);

        const tracking = result.landmarks && result.landmarks.length > 0;
        
        // Only update state if it changes to avoid unnecessary re-renders
        setIsTracking(prev => {
            if (prev !== tracking) return tracking;
            return prev;
        });

        if (tracking) {
          // Get Index Finger Tip (Landmark 8)
          const indexTip = result.landmarks[0][8];

          // Map 2D Normalized Coords (0-1) to 3D World Coords
          // Camera zoom is 40, so visible range is roughly -20 to 20
          // Webcam is mirrored, so we invert X
          
          const worldX = (0.5 - indexTip.x) * 45; // Scale factor tuned for isometric view
          const worldZ = (indexTip.y - 0.5) * 45; 
          
          // Smoothly interpolate for less jitter
          handPos.current.lerp(new THREE.Vector3(worldX, 0, worldZ), 0.2);
        } else {
            // Move hand away if not detected
            handPos.current.lerp(new THREE.Vector3(100, 0, 100), 0.1);
        }
      }
      animationFrameId = requestAnimationFrame(predictWebcam);
    };

    setupMediaPipe();

    return () => {
      cancelAnimationFrame(animationFrameId);
      handLandmarker?.close();
    };
  }, [handPos]);

  return (
    <div 
      className={`absolute top-8 right-8 z-50 overflow-hidden rounded-2xl border-4 shadow-xl bg-black transition-all duration-300 ease-in-out
        ${isTracking 
          ? 'border-green-400 shadow-[0_0_20px_rgba(74,222,128,0.6)] scale-105' 
          : 'border-white opacity-80'}`}
    >
      {loading && <div className="p-4 text-white font-bold">Loading AI...</div>}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-48 h-36 object-cover transform -scale-x-100" // Mirror the video
        style={{ opacity: loading ? 0 : 1 }}
      />
      <div 
        className={`absolute bottom-2 left-0 w-full text-center text-xs font-bold drop-shadow-md transition-colors duration-300 
        ${isTracking ? 'text-green-400' : 'text-white'}`}
      >
        {isTracking ? 'Hand Detected! ✨' : 'Show Hand ✋'}
      </div>
    </div>
  );
};