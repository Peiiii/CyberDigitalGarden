
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Sky } from '@react-three/drei';
import { Instance, GardenState } from './types';
import { SPECIES } from './constants';
import GardenScene from './components/GardenScene';
import Sidebar from './components/Sidebar';
import NavigationHUD from './components/NavigationHUD';

const App: React.FC = () => {
  // Genesis Function for initial sparse garden
  const generateInitialPlants = () => {
    const initial: Instance[] = [];
    const count = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const spec = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      const now = Date.now();
      // Randomize past planting time so they start at different growth stages
      const plantedAt = now - (Math.random() * spec.growthRate * 1000);
      initial.push({
        id: Math.random().toString(36).substr(2, 9),
        speciesId: spec.id,
        position: [(Math.random() - 0.5) * 35, 0, (Math.random() - 0.5) * 35],
        plantedAt,
        progress: Math.min(1, (now - plantedAt) / (spec.growthRate * 1000)),
        rotation: [0, Math.random() * Math.PI * 2, 0],
        scale: 0.7 + Math.random() * 0.5
      });
    }
    return initial;
  };

  const [state, setState] = useState<GardenState>({
    plants: generateInitialPlants(),
    selectedSpecies: SPECIES[0].id,
    windSpeed: 0.5,
    dayCycle: 0.35,
    sunIntensity: 1.5,
    isAutoGrowing: true
  });

  const plantSeed = useCallback((position: [number, number, number]) => {
    const newInstance: Instance = {
      id: Math.random().toString(36).substr(2, 9),
      speciesId: state.selectedSpecies,
      position,
      plantedAt: Date.now(),
      progress: 0,
      rotation: [0, Math.random() * Math.PI * 2, 0],
      scale: 0.8 + Math.random() * 0.4
    };

    setState(prev => ({
      ...prev,
      plants: [...prev.plants, newInstance]
    }));
  }, [state.selectedSpecies]);

  const magicSowing = () => {
    const count = 5 + Math.floor(Math.random() * 8);
    const newPlants: Instance[] = [];
    for (let i = 0; i < count; i++) {
      const randomSpecies = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      newPlants.push({
        id: Math.random().toString(36).substr(2, 9),
        speciesId: randomSpecies.id,
        position: [(Math.random() - 0.5) * 45, 0, (Math.random() - 0.5) * 45],
        plantedAt: Date.now(),
        progress: 0,
        rotation: [0, Math.random() * Math.PI * 2, 0],
        scale: 0.6 + Math.random() * 0.6
      });
    }
    setState(prev => ({ ...prev, plants: [...prev.plants, ...newPlants] }));
  };

  useEffect(() => {
    if (!state.isAutoGrowing) return;

    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        plants: prev.plants.map(p => {
          const spec = SPECIES.find(s => s.id === p.speciesId);
          if (!spec || p.progress >= 1) return p;
          const elapsed = (Date.now() - p.plantedAt) / 1000;
          const newProgress = Math.min(1, elapsed / spec.growthRate);
          return { ...p, progress: newProgress };
        })
      }));
    }, 50);

    return () => clearInterval(interval);
  }, [state.isAutoGrowing]);

  const removePlant = (id: string) => {
    setState(prev => ({
      ...prev,
      plants: prev.plants.filter(p => p.id !== id)
    }));
  };

  const sunPosition = useMemo<[number, number, number]>(() => {
    const angle = state.dayCycle * Math.PI;
    const radius = 30;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle) * 10];
  }, [state.dayCycle]);

  return (
    <div className="relative w-full h-screen bg-[#050100] overflow-hidden flex flex-col md:flex-row font-['Space_Grotesk']">
      <Sidebar 
        state={state} 
        setState={setState} 
        onClear={() => setState(prev => ({ ...prev, plants: [] }))} 
        onRemoveLast={() => removePlant(state.plants[state.plants.length-1]?.id)}
        onMagicSowing={magicSowing}
      />

      <div className="flex-1 relative cursor-crosshair">
        <Canvas 
          shadows 
          camera={{ position: [18, 14, 18], fov: 40 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        >
          <color attach="background" args={['#050100']} />
          <fog attach="fog" args={['#050100', 20, 70]} />
          
          {/* Increased ambient light to compensate for removal of Environment preset reflections */}
          <ambientLight intensity={0.6} />
          
          <directionalLight 
            position={sunPosition} 
            intensity={state.sunIntensity * 2.5} 
            color="#ffddaa" 
            castShadow 
            shadow-mapSize={[2048, 2048]}
          >
            <orthographicCamera attach="shadow-camera" args={[-30, 30, 30, -30, 1, 100]} />
          </directionalLight>

          <pointLight position={[0, 15, 0]} intensity={0.5} color="#00ffff" />
          
          <GardenScene 
            plants={state.plants} 
            windSpeed={state.windSpeed} 
            onPlaneClick={plantSeed}
            onRemove={removePlant}
          />

          <Sky sunPosition={sunPosition} turbidity={1.5} rayleigh={3} mieCoefficient={0.01} mieDirectionalG={0.8} />
          <Stars radius={250} depth={50} count={12000} factor={4} saturation={1} fade speed={1.5} />
          
          <OrbitControls 
            makeDefault 
            maxPolarAngle={Math.PI / 2.2} 
            minDistance={8} 
            maxDistance={60}
          />
        </Canvas>

        {/* HUD Elements */}
        <NavigationHUD plants={state.plants} />

        <div className="absolute top-6 right-6 pointer-events-none text-right">
          <h1 className="cyber-font text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-white to-cyan-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.4)] uppercase tracking-tighter">
            Red Earth <span className="text-white/20">Zen</span>
          </h1>
          <p className="text-[10px] text-orange-400/80 font-mono mt-1 tracking-[0.3em] uppercase">
            Platform: Yunnan-Guizhou Plateau | Genesis: Initialized
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
