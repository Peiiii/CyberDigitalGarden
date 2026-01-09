
export type ColorRange = [string, string];

export enum PlantShape {
  TULIP = 'TULIP',
  LILY = 'LILY',
  FERN = 'FERN',
  ORCHID = 'ORCHID',
  GEOMETRIC = 'GEOMETRIC',
  VINE = 'VINE',
  ROSE = 'ROSE',
  SPHERE = 'SPHERE',
  CRYSTAL = 'CRYSTAL',
  PEONY = 'PEONY', // New: Multi-layered petals
  BELL = 'BELL',  // New: Hanging flowers
  FAN = 'FAN'     // New: Fan-like structure
}

export enum LeafShape {
  POINTED = 'POINTED',
  ROUNDED = 'ROUNDED',
  SERRATED = 'SERRATED',
  LONG = 'LONG',
  NONE = 'NONE'
}

export interface PlantSpecies {
  id: string;
  name: string;
  description: string;
  shape: PlantShape;
  leafShape: LeafShape;
  primaryColor: string;
  glowColor: string;
  leafColor: string; // New: Specific leaf color
  maxHeight: number;
  leafCount: number;
  growthRate: number;
  petals: number;
  petalLayers?: number; // New: For complex flowers
  bioluminescence: boolean;
}

export interface Instance {
  id: string;
  speciesId: string;
  position: [number, number, number];
  plantedAt: number;
  progress: number;
  rotation: [number, number, number];
  scale: number;
}

export interface GardenState {
  plants: Instance[];
  selectedSpecies: string;
  windSpeed: number;
  dayCycle: number;
  sunIntensity: number;
  isAutoGrowing: boolean;
}
