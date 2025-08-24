import React, { useRef, useState, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import * as faceapi from "face-api.js";

// ✅ FIX: Define helper objects ONCE outside the component for performance.
const targetQuaternion = new THREE.Quaternion();
const matrix = new THREE.Matrix4();

export const JewelryModel = ({ videoRef, selectedJewel }) => {
  // --- Refs for 3D Objects ---
  const necklaceRef = useRef();
  const leftEarRef = useRef();
  const rightEarRef = useRef();

  // --- State Management ---
  const [faceData, setFaceData] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // --- Model Loading ---
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = '/weights';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        console.log("Face-api models loaded successfully.");
      } catch (error) {
        console.error("CRITICAL: Error loading face-api models:", error);
      }
    };
    loadModels();
  }, []);

  // Load the selected jewelry GLTF model
  const { scene } = useGLTF(
    selectedJewel !== "none" ? `/models/${selectedJewel}.glb` : '/models/earring.glb'
  );
  const clonedScene = useMemo(() => scene.clone(), [scene]);

  // --- Real-time Face Detection ---
  useEffect(() => {
    let animationFrameId;
    const detectFace = async () => {
      if (modelsLoaded && videoRef.current && !videoRef.current.paused) {
        const detection = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.3 }))
          .withFaceLandmarks();
        setFaceData(detection ? detection.landmarks.positions : null);
      }
      animationFrameId = requestAnimationFrame(detectFace);
    };
    detectFace();
    return () => cancelAnimationFrame(animationFrameId);
  }, [videoRef, modelsLoaded]);


  // --- 3D Model Positioning & Rotation ---
  useFrame((state, delta) => {
    // Hide all models if no face is detected
    const isVisible = !!faceData;
    if (necklaceRef.current) necklaceRef.current.visible = isVisible && selectedJewel === "necklace";
    if (leftEarRef.current) leftEarRef.current.visible = isVisible && selectedJewel === "earring";
    if (rightEarRef.current) rightEarRef.current.visible = isVisible && selectedJewel === "earring";

    if (!isVisible) return;

    const toWorldPos = (point) => {
      return new THREE.Vector3(
        (point.x / 640 - 0.5) * 10,
        -(point.y / 360 - 0.5) * 5.6,
        0.5
      );
    };

    // Calculate Head Rotation for realistic tilt
    const leftJaw = toWorldPos(faceData[1]);
    const rightJaw = toWorldPos(faceData[15]);
    const nose = toWorldPos(faceData[30]);
    
    const up = new THREE.Vector3().subVectors(nose, new THREE.Vector3().addVectors(leftJaw, rightJaw).multiplyScalar(0.5)).normalize();
    const right = new THREE.Vector3().subVectors(rightJaw, leftJaw).normalize();
    const forward = new THREE.Vector3().crossVectors(right, up).normalize();
    matrix.makeBasis(right, up, forward);
    targetQuaternion.setFromRotationMatrix(matrix);

    // ✅ FIX: Create a frame-rate independent smoothing factor using delta time.
    const smoothAlpha = 1.0 - Math.exp(-15 * delta);

    // EARRING LOGIC
    if (selectedJewel === "earring" && leftEarRef.current && rightEarRef.current) {
      const leftEarAnchor = faceData[2];
      const rightEarAnchor = faceData[15];

      const leftPositionOffset = new THREE.Vector3(-0.1, 0.2, 0);
      const rightPositionOffset = new THREE.Vector3(0.1, 0.2, 0);

      const leftTargetPos = toWorldPos(leftEarAnchor).add(leftPositionOffset);
      const rightTargetPos = toWorldPos(rightEarAnchor).add(rightPositionOffset);
      
      leftEarRef.current.position.lerp(leftTargetPos, smoothAlpha);
      rightEarRef.current.position.lerp(rightTargetPos, smoothAlpha);
      
      leftEarRef.current.quaternion.slerp(targetQuaternion, smoothAlpha);
      rightEarRef.current.quaternion.slerp(targetQuaternion, smoothAlpha);
    }

    // NECKLACE LOGIC
    if (selectedJewel === "necklace" && necklaceRef.current) {
      const chin = toWorldPos(faceData[8]);
      const nosePoint = toWorldPos(faceData[30]);
      
      const neckAnchor = new THREE.Vector3().lerpVectors(nosePoint, chin, 2);

      necklaceRef.current.position.lerp(neckAnchor, smoothAlpha);
      necklaceRef.current.quaternion.slerp(targetQuaternion, smoothAlpha);
    }
  });

  if (selectedJewel === "none") return null;

  return (
    <>
      {/* Set scale and refs directly on the primitives */}
      <primitive object={clonedScene.clone()} ref={leftEarRef} scale={0.5} visible={false} />
      <primitive object={clonedScene.clone()} ref={rightEarRef} scale={0.5} visible={false} />
      <primitive object={clonedScene} ref={necklaceRef} scale={1.5} visible={false} />
    </>
  );
};
