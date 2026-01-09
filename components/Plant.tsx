
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Instance, PlantShape, LeafShape } from '../types';
import { SPECIES } from '../constants';

interface PlantProps {
  instance: Instance;
  windSpeed: number;
  onDelete: () => void;
}

const Plant: React.FC<PlantProps> = ({ instance, windSpeed, onDelete }) => {
  const groupRef = useRef<THREE.Group>(null);
  const species = useMemo(() => SPECIES.find(s => s.id === instance.speciesId)!, [instance.speciesId]);
  
  const progress = instance.progress;
  const isSeed = progress < 0.2;
  const isBloomed = progress >= 0.8;
  const stemHeight = Math.max(0.01, species.maxHeight * Math.max(0, (progress - 0.15) / 0.85));

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const sway = Math.sin(t * windSpeed + instance.id.length) * 0.05 * windSpeed * (progress > 0.2 ? 1 : 0);
    groupRef.current.rotation.x = sway;
    groupRef.current.rotation.z = Math.cos(t * windSpeed * 0.7) * 0.04 * windSpeed * (progress > 0.2 ? 1 : 0);
  });

  const leafGeometries = useMemo(() => {
    const geometries: Record<string, THREE.BufferGeometry> = {};
    
    // Helper to create a shape-based leaf
    const createLeafGeo = (type: LeafShape) => {
      const shape = new THREE.Shape();
      switch (type) {
        case LeafShape.HEART:
          shape.moveTo(0, 0);
          shape.bezierCurveTo(0.5, 0.5, 1, 0, 0, -1);
          shape.bezierCurveTo(-1, 0, -0.5, 0.5, 0, 0);
          break;
        case LeafShape.PALMATE:
          shape.moveTo(0, 0);
          for (let i = 0; i < 5; i++) {
            const angle = (i / 4) * Math.PI - Math.PI/2;
            shape.lineTo(Math.cos(angle) * 0.8, Math.sin(angle) * 0.8);
            shape.lineTo(Math.cos(angle + 0.1) * 0.3, Math.sin(angle + 0.1) * 0.3);
          }
          shape.lineTo(0, 0);
          break;
        case LeafShape.LANCEOLATE:
          shape.moveTo(0, 0);
          shape.quadraticCurveTo(0.2, 0.5, 0, 1.2);
          shape.quadraticCurveTo(-0.2, 0.5, 0, 0);
          break;
        case LeafShape.ROUNDED:
          shape.absellipse(0, 0.4, 0.4, 0.6, 0, Math.PI * 2, false, 0);
          break;
        case LeafShape.NEEDLE:
          return new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4);
        default:
          shape.moveTo(0, 0);
          shape.quadraticCurveTo(0.4, 0.4, 0, 1);
          shape.quadraticCurveTo(-0.4, 0.4, 0, 0);
      }
      return new THREE.ShapeGeometry(shape);
    };

    return createLeafGeo(species.leafShape);
  }, [species.leafShape]);

  const petalMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: species.primaryColor,
      emissive: species.glowColor,
      emissiveIntensity: 1.2,
      metalness: 0.4,
      roughness: 0.3,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
  }, [species]);

  const leafMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: species.leafColor,
      emissive: species.leafColor,
      emissiveIntensity: 0.15,
      metalness: 0.1,
      roughness: 0.8,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide
    });
  }, [species]);

  const renderLeaves = () => {
    if (progress < 0.3 || species.leafShape === LeafShape.NONE) return null;
    
    if (species.leafShape === LeafShape.PINNATE) {
      // Specialized Pinnate (Fern-like) rendering
      const pairs = 12;
      return [...Array(pairs)].map((_, i) => {
        const y = (i / pairs) * stemHeight;
        const scale = (1 - i / pairs) * 0.5;
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh position={[0.1, 0, 0]} rotation={[0, 0, -0.4]} scale={[scale, scale, scale]} geometry={leafGeometries} material={leafMaterial} castShadow />
            <mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.4]} scale={[-scale, scale, scale]} geometry={leafGeometries} material={leafMaterial} castShadow />
          </group>
        );
      });
    }

    const leafCount = species.leafCount;
    const currentLeafCount = Math.floor(leafCount * ((progress - 0.3) / 0.7));
    
    return [...Array(currentLeafCount)].map((_, i) => {
      const yPos = (i / leafCount) * stemHeight;
      const angle = i * 2.399; // Golden angle for natural distribution
      const scale = (1 - (i / leafCount * 0.5)) * 0.4 * (0.8 + Math.random() * 0.4);
      const curl = 0.2 + Math.random() * 0.4;
      
      return (
        <group key={i} position={[0, yPos, 0]} rotation={[curl, angle, 0]} scale={[scale, scale, scale]}>
          <mesh geometry={leafGeometries} material={leafMaterial} castShadow receiveShadow />
        </group>
      );
    });
  };

  const renderFlowerHead = () => {
    if (progress < 0.7) return null;
    const bloomProgress = (progress - 0.7) / 0.3;
    const headScale = bloomProgress * 0.9;

    switch (species.shape) {
      case PlantShape.PEONY:
        const layers = species.petalLayers || 4;
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(layers)].map((_, layer) => (
              <group key={layer} rotation={[0, (layer * Math.PI) / 4, 0]} scale={1 - layer * 0.12}>
                {[...Array(species.petals)].map((__, i) => (
                  <mesh key={i} rotation={[0.4 + layer * 0.25, (i * Math.PI * 2) / species.petals, 0]} material={petalMaterial} castShadow>
                    <sphereGeometry args={[0.35, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
                  </mesh>
                ))}
              </group>
            ))}
            <pointLight intensity={1} color={species.glowColor} distance={2} />
          </group>
        );
      case PlantShape.BELL:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale} rotation={[Math.PI, 0, 0]}>
             <mesh material={petalMaterial} castShadow>
               <coneGeometry args={[0.3, 0.7, 12, 1, true]} />
             </mesh>
             <pointLight intensity={0.8} color={species.glowColor} distance={1.5} />
          </group>
        );
      case PlantShape.ROSE:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(3)].map((_, layer) => (
              <group key={layer} scale={1 - layer * 0.2} rotation={[0, layer * 0.5, 0]}>
                {[...Array(species.petals)].map((__, i) => (
                  <mesh key={i} rotation={[0.7 + layer * 0.2, (i * Math.PI * 2) / species.petals, 0]} material={petalMaterial} castShadow>
                    <latheGeometry args={[[new THREE.Vector2(0, 0), new THREE.Vector2(0.2, 0.4), new THREE.Vector2(0, 0.7)], 16]} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      case PlantShape.LILY:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(species.petals)].map((_, i) => (
              <mesh key={i} rotation={[0.3, (i * Math.PI * 2) / species.petals, 0.6]} material={petalMaterial} castShadow>
                <latheGeometry args={[[new THREE.Vector2(0, 0), new THREE.Vector2(0.35, 0.6), new THREE.Vector2(0.05, 1.2)], 16]} />
              </mesh>
            ))}
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8]} />
              <meshStandardMaterial color="yellow" emissive="yellow" />
            </mesh>
          </group>
        );
      default:
        return (
          <mesh position={[0, stemHeight, 0]} scale={headScale} material={petalMaterial} castShadow>
            <icosahedronGeometry args={[0.4, 2]} />
          </mesh>
        );
    }
  };

  return (
    <group ref={groupRef} position={instance.position} rotation={instance.rotation} scale={instance.scale}>
      {isSeed && (
        <group scale={0.15}>
          <mesh material={petalMaterial}><octahedronGeometry args={[1]} /></mesh>
          <pointLight intensity={0.5} color={species.glowColor} distance={1} />
        </group>
      )}

      {!isSeed && (
        <mesh position={[0, stemHeight / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.025, 0.055, stemHeight, 8]} />
          <meshStandardMaterial color={species.leafColor} emissive={species.leafColor} emissiveIntensity={0.1} />
        </mesh>
      )}

      {!isSeed && renderLeaves()}
      {renderFlowerHead()}

      {isBloomed && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.15, 0.4, 32]} />
          <meshBasicMaterial color={species.glowColor} transparent opacity={0.1} />
        </mesh>
      )}
    </group>
  );
};

export default Plant;
