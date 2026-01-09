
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
  const stemRef = useRef<THREE.Mesh>(null);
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

  const petalMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: species.primaryColor,
      emissive: species.glowColor,
      emissiveIntensity: 1.5,
      metalness: 0.5,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
  }, [species]);

  const leafMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: species.leafColor,
      emissive: species.leafColor,
      emissiveIntensity: 0.3,
      metalness: 0.2,
      roughness: 0.8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
  }, [species]);

  const renderLeaves = () => {
    if (progress < 0.3 || species.leafShape === LeafShape.NONE) return null;
    const leafCount = species.leafCount;
    const currentLeafCount = Math.floor(leafCount * ((progress - 0.3) / 0.7));
    
    return [...Array(currentLeafCount)].map((_, i) => {
      const yPos = (i / leafCount) * stemHeight;
      const angle = i * 2.4; 
      const scale = (1 - (i / leafCount)) * 0.4;
      
      let geometry;
      switch (species.leafShape) {
        case LeafShape.ROUNDED:
          geometry = <sphereGeometry args={[0.5, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.1]} />;
          break;
        case LeafShape.SERRATED:
          geometry = <coneGeometry args={[0.5, 1, 3]} />;
          break;
        case LeafShape.LONG:
          geometry = <boxGeometry args={[0.1, 1, 0.4]} />;
          break;
        default:
          geometry = <coneGeometry args={[0.4, 0.8, 4]} />;
      }
      
      return (
        <group key={i} position={[0, yPos, 0]} rotation={[0.6, angle, 0]} scale={[scale, scale, scale]}>
          <mesh material={leafMaterial} castShadow receiveShadow>
            {geometry}
          </mesh>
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
        const layers = species.petalLayers || 3;
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(layers)].map((_, layer) => (
              <group key={layer} rotation={[0, (layer * Math.PI) / 4, 0]} scale={1 - layer * 0.15}>
                {[...Array(species.petals)].map((__, i) => (
                  <mesh key={i} rotation={[0.5 + layer * 0.2, (i * Math.PI * 2) / species.petals, 0]} material={petalMaterial} castShadow>
                    <sphereGeometry args={[0.3, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      case PlantShape.BELL:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale} rotation={[Math.PI, 0, 0]}>
             <mesh material={petalMaterial} castShadow>
               <coneGeometry args={[0.3, 0.6, 16, 1, true]} />
             </mesh>
             <pointLight intensity={0.5} color={species.glowColor} distance={1} />
          </group>
        );
      case PlantShape.ROSE:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(species.petals)].map((_, i) => (
              <mesh key={i} rotation={[0.8, (i * Math.PI * 2) / species.petals, 0]} material={petalMaterial} castShadow>
                <latheGeometry args={[[new THREE.Vector2(0, 0), new THREE.Vector2(0.2, 0.3), new THREE.Vector2(0, 0.6)], 12]} />
              </mesh>
            ))}
          </group>
        );
      case PlantShape.LILY:
        return (
          <group position={[0, stemHeight, 0]} scale={headScale}>
            {[...Array(species.petals)].map((_, i) => (
              <mesh key={i} rotation={[0.2, (i * Math.PI * 2) / species.petals, 0.5]} material={petalMaterial} castShadow>
                <latheGeometry args={[[new THREE.Vector2(0, 0), new THREE.Vector2(0.3, 0.5), new THREE.Vector2(0.1, 1)], 12]} />
              </mesh>
            ))}
          </group>
        );
      default:
        return (
          <mesh position={[0, stemHeight, 0]} scale={headScale} material={petalMaterial} castShadow>
            <icosahedronGeometry args={[0.4, 1]} />
          </mesh>
        );
    }
  };

  return (
    <group ref={groupRef} position={instance.position} rotation={instance.rotation} scale={instance.scale}>
      {/* Seed State */}
      {isSeed && (
        <group scale={0.15}>
          <mesh material={petalMaterial}><octahedronGeometry args={[1]} /></mesh>
          <pointLight intensity={0.5} color={species.glowColor} distance={1} />
        </group>
      )}

      {/* Stem */}
      {!isSeed && (
        <mesh position={[0, stemHeight / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.02, 0.05, stemHeight, 8]} />
          <meshStandardMaterial color={species.leafColor} emissive={species.leafColor} emissiveIntensity={0.2} />
        </mesh>
      )}

      {/* Leaves */}
      {!isSeed && renderLeaves()}

      {/* Head */}
      {renderFlowerHead()}

      {/* Bloom Aura */}
      {isBloomed && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1, 0.3, 32]} />
          <meshBasicMaterial color={species.glowColor} transparent opacity={0.15} />
        </mesh>
      )}
    </group>
  );
};

export default Plant;
