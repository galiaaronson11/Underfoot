export type CreatureType =
  | 'ant'
  | 'ladybug'
  | 'bee'
  | 'dung_beetle'
  | 'fly'
  | 'butterfly'
  | 'dragonfly'
  | 'cricket'
  | 'mantis'
  | 'firefly';

export type NatureSceneId =
  | 'cotton_paper'
  | 'sandstone'
  | 'moss_slate'
  | 'night_field';

export interface NatureSceneMeta {
  id: NatureSceneId;
  name: string;
  previewStart: string;
  previewEnd: string;
  darkSurface: boolean;
}

export interface CreatureMeta {
  id: CreatureType;
  shortcut: string;
  hebrewName: string;
  colorName: string;
  hex: string;
  strokeWidthFactor: number;
  baseSpeed: number;
  behaviorLabel: string;
}

export interface StrokePoint {
  x: number;
  y: number;
  dist: number;
}

export interface PaintedStroke {
  id: string;
  type: CreatureType;
  color: string;
  lineWidth: number;
  points: StrokePoint[];
  totalLength: number;
  createdAt: number;
}

export interface BlueParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  collected: boolean;
}

export interface WindStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
}

export interface QuakeCrack {
  id: string;
  points: {x: number; y: number}[];
  maxWidth: number;
  centerX: number;
  centerY: number;
}

export interface ShoeStompState {
  active: boolean;
  startTime: number;
  duration: number;
  clearedLineIndices: boolean[];
}

export interface TrailDot {
  x: number;
  y: number;
  color: string;
  alpha: number;
  radius: number;
}

export interface PathInsect {
  id: string;
  strokeId: string;
  type: CreatureType;
  pathDist: number;
  direction: 1 | -1;
  x: number;
  y: number;
  angle: number;
  speed: number;
  size: number;
  phase: number;
  wingPhase: number;
  lateralOffset: number;
  wobbleSeed: number;
  hopTargetX: number;
  hopTargetY: number;
  hopTimer: number;
  hopPauseTimer: number;
  // Interactions & environmental forces
  windVx: number;
  windVy: number;
  blownAway: boolean;
  panicVx: number;
  panicVy: number;
  gravityDrop: number;
  collectedBlueSpecks: number;
  hidingCrackId: string | null;
  hideOpacity: number;
  trailTimer: number;
}

export interface ActiveEffectsStatus {
  shoes: boolean;
  quake: boolean;
  windCleared: boolean;
  flashlight: boolean;
  vortex: boolean;
}
