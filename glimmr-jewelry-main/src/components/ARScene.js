import React, { useRef, useEffect, Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { JewelryModel } from './JewelryModel';

// Loader component remains the same
const Loader = () => (
  <mesh>
    <boxGeometry args={[0.5, 0.5, 0.5]} />
    <meshStandardMaterial color="white" wireframe />
  </mesh>
);

// A new component to display error messages to the user
const ErrorDisplay = ({ message }) => (
  <div style={{ 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    width: '100%', 
    height: '100%', 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0, 0, 0, 0.7)', 
    color: 'white', 
    padding: '20px',
    textAlign: 'center',
    boxSizing: 'border-box'
  }}>
    <p>{message}</p>
  </div>
);

export const ARScene = ({ selectedJewel }) => {
  const videoRef = useRef(null);
  // --- STATE FOR USER FEEDBACK ---
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    // Reset error on component mount/update
    setCameraError(null);

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 360 }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access error:", err);
        // --- SET ERROR MESSAGE FOR THE USER ---
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setCameraError("Camera not found. Please ensure a webcam is connected and enabled.");
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraError("Permission denied. Please allow camera access in your browser settings and refresh the page.");
        } else {
          setCameraError("An unexpected error occurred while accessing the camera.");
        }
      }
    };
    startCamera();

    // Cleanup function remains the same and is excellent
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    };
  }, []); // Empty dependency array is correct

  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: 'scaleX(-1)',
          // Hide video element if there's an error to show the message clearly
          visibility: cameraError ? 'hidden' : 'visible'
        }}
      />
      {/* Only render the 3D canvas if there is no camera error */}
      {!cameraError && (
        <Canvas
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          camera={{ fov: 45, near: 0.1, far: 1000, position: [0, 0, 5] }}
        >
          <ambientLight intensity={1.2} />
          <pointLight position={[10, 10, 10]} intensity={1.5} />
          
          <Suspense fallback={<Loader />}>
            <JewelryModel videoRef={videoRef} selectedJewel={selectedJewel} />
          </Suspense>
        </Canvas>
      )}
      {/* Display the error message to the user */}
      {cameraError && <ErrorDisplay message={cameraError} />}
    </div>
  );
};