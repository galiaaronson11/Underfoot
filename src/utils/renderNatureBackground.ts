import {NatureSceneId} from '../types/studio';

function seededRand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface SurfacePalette {
  light: string;
  mid: string;
  edge: string;
  grainStrength: number;
  fiberColor: string;
  speckColor: string;
  vignetteAlpha: number;
}

const SURFACE_PALETTES: Record<NatureSceneId, SurfacePalette> = {
  cotton_paper: {
    light: '#F5F0E4',
    mid: '#EBE3D2',
    edge: '#DDD2BC',
    grainStrength: 9,
    fiberColor: 'rgba(130, 114, 92, 0.065)',
    speckColor: 'rgba(110, 92, 68, 0.09)',
    vignetteAlpha: 0.16,
  },
  sandstone: {
    light: '#EFE4CE',
    mid: '#E2D2B4',
    edge: '#CDB996',
    grainStrength: 12,
    fiberColor: 'rgba(138, 108, 72, 0.08)',
    speckColor: 'rgba(104, 78, 48, 0.13)',
    vignetteAlpha: 0.18,
  },
  moss_slate: {
    light: '#E7EDD9',
    mid: '#D7E2C3',
    edge: '#BFD0A6',
    grainStrength: 10,
    fiberColor: 'rgba(72, 102, 58, 0.075)',
    speckColor: 'rgba(62, 88, 52, 0.11)',
    vignetteAlpha: 0.17,
  },
  night_field: {
    light: '#28332E',
    mid: '#1E2723',
    edge: '#131A17',
    grainStrength: 8,
    fiberColor: 'rgba(195, 212, 200, 0.045)',
    speckColor: 'rgba(160, 185, 170, 0.06)',
    vignetteAlpha: 0.28,
  },
};

function createFineGrainPattern(
  ctx: CanvasRenderingContext2D,
  palette: SurfacePalette,
): CanvasPattern | null {
  const tile = document.createElement('canvas');
  const size = 128;
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const img = tctx.createImageData(size, size);
  const data = img.data;
  const s = palette.grainStrength;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n = seededRand(x * 37 + y * 193 + 11) - 0.5;
      const weave = Math.sin(x * 0.65) * 0.25 + Math.cos(y * 0.65) * 0.25;
      const delta = (n + weave * 0.3) * s;

      if (delta >= 0) {
        data[idx] = 255;
        data[idx + 1] = 252;
        data[idx + 2] = 244;
        data[idx + 3] = Math.min(28, Math.round(delta * 2.2));
      } else {
        data[idx] = 28;
        data[idx + 1] = 24;
        data[idx + 2] = 18;
        data[idx + 3] = Math.min(28, Math.round(-delta * 2.2));
      }
    }
  }
  tctx.putImageData(img, 0, 0);

  tctx.strokeStyle = palette.fiberColor;
  tctx.lineWidth = 0.8;
  tctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const fx = seededRand(i * 13 + 3) * size;
    const fy = seededRand(i * 13 + 7) * size;
    const ang = seededRand(i * 19) * Math.PI * 2;
    const len = 4 + seededRand(i * 23) * 9;
    tctx.beginPath();
    tctx.moveTo(fx, fy);
    tctx.quadraticCurveTo(
      fx + Math.cos(ang + 0.3) * len * 0.5,
      fy + Math.sin(ang + 0.3) * len * 0.5,
      fx + Math.cos(ang) * len,
      fy + Math.sin(ang) * len,
    );
    tctx.stroke();
  }

  return ctx.createPattern(tile, 'repeat');
}

export function renderNatureBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sceneId: NatureSceneId,
) {
  const palette = SURFACE_PALETTES[sceneId];
  ctx.save();

  const baseGrad = ctx.createRadialGradient(
    width * 0.3,
    height * 0.24,
    20,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.92,
  );
  baseGrad.addColorStop(0, palette.light);
  baseGrad.addColorStop(0.58, palette.mid);
  baseGrad.addColorStop(1, palette.edge);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 10; i++) {
    const px = seededRand(i * 17 + 5) * width;
    const py = seededRand(i * 17 + 11) * height;
    const pr = 90 + seededRand(i * 29) * 180;
    const patch = ctx.createRadialGradient(px, py, 5, px, py, pr);
    patch.addColorStop(
      0,
      i % 2 === 0
        ? 'rgba(255, 250, 238, 0.14)'
        : 'rgba(110, 96, 72, 0.065)',
    );
    patch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = patch;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  const pattern = createFineGrainPattern(ctx, palette);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }

  for (let i = 0; i < 130; i++) {
    const sx = seededRand(i * 31 + 2) * width;
    const sy = seededRand(i * 31 + 9) * height;
    const sr = 0.5 + seededRand(i * 7) * 1.1;
    ctx.fillStyle = palette.speckColor;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.35,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, `rgba(28, 22, 16, ${palette.vignetteAlpha})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}
