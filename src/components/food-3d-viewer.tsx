'use client';

import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Stars } from '@react-three/drei';
import * as THREE from 'three';

interface FoodAnalysis {
  foodName?: string;
  carbs?: number;
  protein?: number;
  sugar?: number;
  fat?: number;
  calories?: number;
  benefits?: string;
  imageBase64: string;
}

interface Food3DViewerProps {
  foodAnalysis: FoodAnalysis;
}

// Food 3D Models
function FoodModel({ foodName }: { foodName?: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  // Different shapes based on food type
  const getGeometry = () => {
    const name = foodName?.toLowerCase() || '';
    if (name.includes('apple') || name.includes('fruit')) {
      return new THREE.SphereGeometry(1, 32, 32);
    } else if (name.includes('pizza') || name.includes('bread')) {
      return new THREE.CylinderGeometry(1.5, 1.5, 0.2, 32);
    } else if (name.includes('burger') || name.includes('meat')) {
      return new THREE.BoxGeometry(2, 0.8, 2);
    } else {
      return new THREE.SphereGeometry(1, 32, 32);
    }
  };

  const getColor = () => {
    const name = foodName?.toLowerCase() || '';
    if (name.includes('apple')) return 0xff4444;
    if (name.includes('banana')) return 0xffdd44;
    if (name.includes('orange')) return 0xff8800;
    if (name.includes('salad') || name.includes('vegetable')) return 0x44ff44;
    return 0x44aaff;
  };

  return (
    <mesh
      ref={meshRef}
      geometry={getGeometry()}
      scale={hovered ? 1.2 : 1}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <meshStandardMaterial
        color={getColor()}
        roughness={0.5}
        metalness={0.1}
        emissive={hovered ? 0x333333 : 0x000000}
      />
    </mesh>
  );
}

// Nutrient Labels
function NutrientLabels({ analysis }: { analysis: FoodAnalysis }) {
  const nutrients = [
    { label: 'Carbs', value: analysis.carbs || 0, color: '#3b82f6', position: [2, 1, 0] },
    { label: 'Protein', value: analysis.protein || 0, color: '#a855f7', position: [-2, 1, 0] },
    { label: 'Sugar', value: analysis.sugar || 0, color: '#f97316', position: [0, -2, 0] },
    { label: 'Fat', value: analysis.fat || 0, color: '#eab308', position: [2, -1, 0] },
  ];

  return (
    <>
      {nutrients.map((nutrient) => (
        <group key={nutrient.label} position={nutrient.position as [number, number, number]}>
          <Text
            color={nutrient.color}
            fontSize={0.3}
            font="/fonts/Inter-Bold.woff"
            anchorX="center"
            anchorY="middle"
          >
            {nutrient.label}
          </Text>
          <Text
            color={nutrient.color}
            fontSize={0.4}
            position={[0, -0.4, 0]}
            anchorX="center"
            anchorY="middle"
          >
            {nutrient.value}g
          </Text>
          <mesh position={[0, -0.8, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color={nutrient.color} emissive={nutrient.color} emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// Info Panel
function InfoPanel({ analysis, visible }: { analysis: FoodAnalysis; visible: boolean }) {
  if (!visible) return null;

  return (
    <group position={[0, 3, 0]}>
      <Text
        color="white"
        fontSize={0.5}
        font="/fonts/Inter-Bold.woff"
        anchorX="center"
        anchorY="middle"
      >
        {analysis.foodName || 'Food Item'}
      </Text>
      <Text
        color="#10b981"
        fontSize={0.3}
        position={[0, -0.6, 0]}
        anchorX="center"
        anchorY="middle"
      >
        {analysis.calories || 0} Calories
      </Text>
    </group>
  );
}

// Main Scene
function Scene({ analysis }: { analysis: FoodAnalysis }) {
  const { camera } = useThree();
  const [showInfo, setShowInfo] = useState(true);

  useEffect(() => {
    camera.position.set(0, 2, 6);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#10b981" />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <FoodModel foodName={analysis.foodName} />
      <NutrientLabels analysis={analysis} />
      <InfoPanel analysis={analysis} visible={showInfo} />

      <OrbitControls
        enableZoom={true}
        enablePan={false}
        minDistance={3}
        maxDistance={10}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

// Main Component
export default function Food3DViewer({ foodAnalysis }: Food3DViewerProps) {
  return (
    <div className="w-full h-80 rounded-lg overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
      <Canvas>
        <Scene analysis={foodAnalysis} />
      </Canvas>
      <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs p-2 rounded backdrop-blur-sm">
        🖱️ Drag to rotate • Scroll to zoom • Touch to interact
      </div>
    </div>
  );
}
