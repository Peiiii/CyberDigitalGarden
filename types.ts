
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
  PEONY = 'PEONY',
  BELL = 'BELL',
  FAN = 'FAN'
}

export enum LeafShape {
  OVAL = 'OVAL',           // 椭圆
  HEART = 'HEART',         // 心形
  LANCEOLATE = 'LANCE',    // 披针形 (长尖)
  PALMATE = 'PALMATE',     // 掌状 (如枫叶)
  PINNATE = 'PINNATE',     // 羽状 (如蕨类)
  NEEDLE = 'NEEDLE',       // 针状 (如松针)
  ROUNDED = 'ROUNDED',     // 圆形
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
  leafColor: string;
  maxHeight: number;
  leafCount: number;
  growthRate: number;
  petals: number;
  petalLayers?: number;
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
