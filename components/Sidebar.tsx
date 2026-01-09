
import React from 'react';
import { GardenState } from '../types';
import { SPECIES } from '../constants';

interface SidebarProps {
  state: GardenState;
  setState: React.Dispatch<React.SetStateAction<GardenState>>;
  onClear: () => void;
  onRemoveLast: () => void;
  onMagicSowing: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ state, setState, onClear, onRemoveLast, onMagicSowing }) => {
  const currentSpecies = SPECIES.find(s => s.id === state.selectedSpecies);

  return (
    <div className="w-full md:w-80 h-2/5 md:h-full bg-[#080302]/95 backdrop-blur-3xl border-b md:border-b-0 md:border-r border-orange-900/40 z-20 flex flex-col overflow-y-auto scrollbar-hide">
      {/* Modular Header */}
      <div className="p-5 border-b border-white/5 bg-gradient-to-br from-orange-500/10 to-transparent">
        <div className="flex items-center justify-between mb-1">
          <h2 className="cyber-font text-lg font-black text-white tracking-widest uppercase">
            Terminal <span className="text-orange-500">V6</span>
          </h2>
          <div className="px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/30 text-[8px] font-mono text-orange-400 animate-pulse">
            SYNCED
          </div>
        </div>
        <p className="text-white/30 text-[8px] font-mono uppercase tracking-[0.3em]">Red Earth Topography Engine</p>
      </div>

      {/* Deployment Hub */}
      <div className="p-5 space-y-4">
        <button 
          onClick={onMagicSowing}
          className="w-full group relative overflow-hidden py-3 bg-gradient-to-r from-orange-600/20 to-cyan-600/20 hover:from-orange-600/40 hover:to-cyan-600/40 border border-orange-500/30 rounded-lg transition-all duration-300 shadow-xl"
        >
          <div className="relative z-10 flex items-center justify-center gap-2">
            <span className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Quantum Sowing</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </button>

        <div className="space-y-2">
          <label className="text-white/40 text-[9px] font-bold uppercase tracking-widest block pl-1">Species Library</label>
          <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pr-1">
            {SPECIES.map((spec) => (
              <button
                key={spec.id}
                onClick={() => setState(prev => ({ ...prev, selectedSpecies: spec.id }))}
                className={`h-10 rounded border transition-all duration-200 flex flex-col items-center justify-center relative overflow-hidden ${
                  state.selectedSpecies === spec.id 
                  ? 'border-orange-500 bg-orange-500/10' 
                  : 'border-white/5 hover:border-white/20 bg-white/5'
                }`}
                title={spec.name}
              >
                <div className="w-1 h-1 rounded-full mb-1" style={{ backgroundColor: spec.primaryColor }}></div>
                <div className={`text-[7px] font-bold uppercase truncate px-1 w-full text-center ${state.selectedSpecies === spec.id ? 'text-orange-400' : 'text-white/40'}`}>
                  {spec.name.split(' ')[0]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {currentSpecies && (
          <div className="p-3 bg-black/40 rounded-lg border border-white/5 border-l-orange-500 border-l-2">
            <div className="flex justify-between items-start mb-1">
               <h3 className="text-orange-400 text-[10px] font-black uppercase tracking-wider">{currentSpecies.name}</h3>
               <span className="text-[8px] font-mono text-white/30 italic">ID: {currentSpecies.id.split('-')[0]}</span>
            </div>
            <p className="text-white/50 text-[9px] leading-relaxed line-clamp-2">{currentSpecies.description}</p>
          </div>
        )}
      </div>

      {/* Environmental Parameters */}
      <div className="px-5 py-4 bg-white/[0.02] border-y border-white/5 space-y-6">
        <ParameterSlider 
          label="Solar Flux" 
          value={state.sunIntensity} 
          min={0} max={4} 
          step={0.1}
          displayValue={`${Math.round(state.sunIntensity * 25)}%`}
          onChange={(v) => setState(prev => ({ ...prev, sunIntensity: v }))} 
        />
        <ParameterSlider 
          label="Day Cycle" 
          value={state.dayCycle} 
          min={0} max={1} 
          step={0.01}
          displayValue={`${Math.round(state.dayCycle * 24)}:00`}
          onChange={(v) => setState(prev => ({ ...prev, dayCycle: v }))} 
        />
        <ParameterSlider 
          label="Kinetic Wind" 
          value={state.windSpeed} 
          min={0} max={2} 
          step={0.05}
          displayValue={`${Math.round(state.windSpeed * 100)}%`}
          onChange={(v) => setState(prev => ({ ...prev, windSpeed: v }))} 
        />

        <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-white/5">
          <span className="text-white/60 text-[9px] font-bold uppercase tracking-wider">Bio-Engine Auto-Update</span>
          <button 
            onClick={() => setState(prev => ({ ...prev, isAutoGrowing: !prev.isAutoGrowing }))}
            className={`w-10 h-5 rounded-full relative transition-all duration-300 ${state.isAutoGrowing ? 'bg-orange-500/30 shadow-[0_0_8px_rgba(249,115,22,0.2)]' : 'bg-white/10'}`}
          >
            <div className={`absolute top-1 w-3 h-3 rounded-full transition-all duration-300 ${state.isAutoGrowing ? 'left-6 bg-orange-400' : 'left-1 bg-white/30'}`}></div>
          </button>
        </div>
      </div>

      {/* Maintenance Actions */}
      <div className="mt-auto p-5 pb-8 grid grid-cols-2 gap-2 bg-black/40">
        <button 
          onClick={onRemoveLast}
          className="py-2.5 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/80 text-[9px] font-bold uppercase tracking-widest rounded transition-all border border-white/5"
        >
          Prune Last
        </button>
        <button 
          onClick={onClear}
          className="py-2.5 bg-red-950/20 hover:bg-red-500/20 text-red-500/60 hover:text-red-400 text-[9px] font-black uppercase tracking-widest rounded border border-red-900/20 transition-all"
        >
          Flush All
        </button>
      </div>
    </div>
  );
};

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (v: number) => void;
}

const ParameterSlider: React.FC<SliderProps> = ({ label, value, min, max, step, displayValue, onChange }) => (
  <div>
    <div className="flex justify-between mb-2">
      <label className="text-white/40 text-[9px] font-bold uppercase tracking-widest">{label}</label>
      <span className="text-orange-400 font-mono text-[9px]">{displayValue}</span>
    </div>
    <input 
      type="range" min={min} max={max} step={step} value={value} 
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-[2px] bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-500"
    />
  </div>
);

export default Sidebar;
