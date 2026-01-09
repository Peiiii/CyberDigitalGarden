
import React from 'react';
import { Instance } from '../types';
import { SPECIES } from '../constants';

interface NavigationHUDProps {
  plants: Instance[];
}

const NavigationHUD: React.FC<NavigationHUDProps> = ({ plants }) => {
  // Map world coords (-30 to 30) to map percentage (0 to 100)
  const mapCoord = (val: number) => ((val + 30) / 60) * 100;

  return (
    <div className="absolute bottom-6 right-6 p-1.5 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl overflow-hidden group">
      {/* HUD Header */}
      <div className="absolute top-2 left-2 flex items-center gap-1.5 opacity-60 pointer-events-none">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
        <span className="text-[8px] font-mono text-cyan-400 tracking-widest uppercase">Topo-Scan v2.1</span>
      </div>

      {/* Mini Map Container */}
      <div className="relative w-40 h-40 bg-[#1a0a05]/80 rounded-lg overflow-hidden border border-white/5">
        {/* Terrain Reference Grid */}
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-10 pointer-events-none">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="border-[0.5px] border-cyan-500"></div>
          ))}
        </div>

        {/* Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-10"></div>

        {/* Plant Indicators */}
        {plants.map((plant) => {
          const species = SPECIES.find(s => s.id === plant.speciesId);
          return (
            <div 
              key={plant.id}
              className="absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
              style={{
                left: `${mapCoord(plant.position[0])}%`,
                top: `${mapCoord(plant.position[2])}%`,
                backgroundColor: species?.glowColor || '#fff',
                boxShadow: `0 0 6px ${species?.glowColor || '#fff'}`,
                opacity: 0.4 + (plant.progress * 0.6)
              }}
            />
          );
        })}

        {/* Center Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 border border-white/20 rounded-full"></div>
      </div>

      {/* HUD Footer */}
      <div className="mt-1.5 px-1 flex justify-between items-center opacity-40">
        <span className="text-[7px] font-mono text-white/50 uppercase">Active Nodes: {plants.length}</span>
        <span className="text-[7px] font-mono text-white/50 uppercase">Range: 60m</span>
      </div>
    </div>
  );
};

export default NavigationHUD;
