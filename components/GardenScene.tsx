
import React, { useMemo } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Instance } from '../types';
import Plant from './Plant';

interface GardenSceneProps {
  plants: Instance[];
  windSpeed: number;
  onPlaneClick: (position: [number, number, number]) => void;
  onRemove: (id: string) => void;
}

const GardenScene: React.FC<GardenSceneProps> = ({ plants, windSpeed, onPlaneClick, onRemove }) => {
  const handlePlaneClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // In a real displaced terrain, we'd use e.point.y, 
    // but for stability in planting we'll keep the logic near y=0
    onPlaneClick([e.point.x, e.point.y, e.point.z]);
  };

  // Generate Karst-style rocky outcrops
  const rocks = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 15; i++) {
      const x = (Math.random() - 0.5) * 40;
      const z = (Math.random() - 0.5) * 40;
      const scale: [number, number, number] = [
        1 + Math.random() * 2,
        2 + Math.random() * 5,
        1 + Math.random() * 2
      ];
      temp.push({ id: i, position: [x, -0.5, z] as [number, number, number], scale, rotation: [0, Math.random() * Math.PI, 0] as [number, number, number] });
    }
    return temp;
  }, []);

  return (
    <group>
      {/* Yunnan-Guizhou Plateau Red Earth Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow onClick={handlePlaneClick}>
        <planeGeometry args={[60, 60, 128, 128]} />
        <meshStandardMaterial 
          color="#8B2500" // Traditional Red Earth color
          roughness={0.8} 
          metalness={0.2}
          onBeforeCompile={(shader) => {
            shader.uniforms.uTime = { value: 0 };
            shader.vertexShader = `
              varying vec2 vUv;
              ${shader.vertexShader}
            `.replace(
              `#include <begin_vertex>`,
              `
              vUv = uv;
              float elevation = sin(position.x * 0.2) * cos(position.y * 0.2) * 0.8;
              elevation += sin(position.x * 0.5) * 0.2;
              vec3 transformed = vec3(position.x, position.y, position.z + elevation);
              `
            );
            // Add "Digital Ley Lines" to the fragment shader
            shader.fragmentShader = `
              varying vec2 vUv;
              ${shader.fragmentShader}
            `.replace(
              `vec4 diffuseColor = vec4( diffuse, opacity );`,
              `
              float grid = step(0.98, fract(vUv.x * 50.0)) + step(0.98, fract(vUv.y * 50.0));
              vec3 finalColor = diffuse;
              if (grid > 0.1) {
                finalColor = mix(diffuse, vec3(0.0, 1.0, 1.0), 0.5);
              }
              vec4 diffuseColor = vec4( finalColor, opacity );
              `
            );
          }}
        />
      </mesh>
      
      {/* Karst Rocky Outcrops */}
      {rocks.map((rock) => (
        <mesh key={rock.id} position={rock.position} scale={rock.scale} rotation={rock.rotation} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial 
            color="#2a2a2a" 
            roughness={0.9} 
            metalness={0.1}
            emissive="#1a1a1a"
          />
        </mesh>
      ))}

      {/* Render Plants */}
      {plants.map((plant) => (
        <Plant 
          key={plant.id} 
          instance={plant} 
          windSpeed={windSpeed} 
          onDelete={() => onRemove(plant.id)}
        />
      ))}
    </group>
  );
};

export default GardenScene;
