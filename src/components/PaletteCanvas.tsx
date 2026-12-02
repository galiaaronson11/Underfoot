import React, {useCallback, useEffect, useImperativeHandle, useRef} from 'react';
import {CREATURE_MAP, NATURE_SCENES} from '../constants/creatures';
import {
  ActiveEffectsStatus,
  BlueParticle,
  CreatureType,
  NatureSceneId,
  PaintedStroke,
  PathInsect,
  QuakeCrack,
  ShoeStompState,
  StrokePoint,
  TrailDot,
  WindStreak,
} from '../types/studio';
import {studioAudio} from '../utils/audio';
import {
  renderFlashlightOverlay,
  renderGiantShoes,
  renderQuakeCracks,
  renderVortexEffect,
} from '../utils/renderEffects';
import {renderPathInsect} from '../utils/renderInsects';
import {renderNatureBackground} from '../utils/renderNatureBackground';

export interface PaletteCanvasHandle {
  clearCanvas: () => void;
  undoLastStroke: () => void;
  triggerShoes: () => void;
  triggerQuake: () => void;
  triggerWind: () => void;
  triggerVortex: () => void;
  exportPng: () => Promise<void>;
  hasContent: () => boolean;
}

interface PaletteCanvasProps {
  activeCreature: CreatureType;
  natureScene: NatureSceneId;
  brushLineWidth: number;
  insectSize: number;
  highlightMode: boolean;
  flashlightOn: boolean;
  onContentChange?: (hasStrokes: boolean) => void;
  onEffectsStatusChange?: (status: ActiveEffectsStatus) => void;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function sampleStrokeAt(
  stroke: PaintedStroke,
  dist: number,
  direction: 1 | -1,
): {x: number; y: number; angle: number} {
  const pts = stroke.points;
  if (pts.length === 0) return {x: 0, y: 0, angle: 0};
  if (pts.length === 1 || stroke.totalLength < 2) {
    return {x: pts[0].x, y: pts[0].y, angle: 0};
  }

  const clamped = Math.max(0, Math.min(stroke.totalLength, dist));

  let low = 0;
  let high = pts.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (pts[mid].dist <= clamped) low = mid;
    else high = mid;
  }

  const p0 = pts[low];
  const p1 = pts[high];
  const segLen = Math.max(0.0001, p1.dist - p0.dist);
  const t = (clamped - p0.dist) / segLen;

  const x = p0.x + (p1.x - p0.x) * t;
  const y = p0.y + (p1.y - p0.y) * t;
  let angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  if (direction === -1) angle += Math.PI;
  return {x, y, angle};
}

function rebuildStrokeDistances(pts: StrokePoint[]): {
  points: StrokePoint[];
  totalLength: number;
} {
  if (pts.length === 0) return {points: [], totalLength: 0};
  let total = 0;
  const rebuilt: StrokePoint[] = [{x: pts[0].x, y: pts[0].y, dist: 0}];
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    rebuilt.push({x: pts[i].x, y: pts[i].y, dist: total});
  }
  return {points: rebuilt, totalLength: total};
}

function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  stroke: PaintedStroke,
  dimmed: boolean,
  darkBg: boolean,
  now: number,
) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  // Natural drying/aging over ~10 seconds: fresh strokes have slight wet bleed & gloss, then settle into fibers
  const ageSec = Math.max(0, (now - stroke.createdAt) / 1000);
  const wetness = Math.max(0, 1 - ageSec / 10);
  const baseAlpha = dimmed ? 0.24 : 0.83 + wetness * 0.11;

  const strokeColor =
    darkBg && stroke.type === 'ant' ? '#27272A' : stroke.color;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft wet pigment bleed while fresh
  if (wetness > 0.05 && !dimmed) {
    ctx.save();
    ctx.globalAlpha = wetness * 0.16;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineWidth = stroke.lineWidth * (1 + wetness * 0.42);
    if (pts.length === 1 || stroke.totalLength < 2) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, stroke.lineWidth * 0.72, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineWidth = stroke.lineWidth;

  if (darkBg && stroke.type === 'ant') {
    ctx.shadowColor = 'rgba(226, 232, 240, 0.35)';
    ctx.shadowBlur = 3;
  }

  if (pts.length === 1 || stroke.totalLength < 2) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, stroke.lineWidth * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) * 0.5;
    const yc = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

function generateCracks(w: number, h: number): QuakeCrack[] {
  const count = 3 + Math.floor(Math.random() * 2);
  const cracks: QuakeCrack[] = [];

  for (let c = 0; c < count; c++) {
    const startX = w * (0.16 + ((c + 0.5) / count) * 0.68) + (Math.random() - 0.5) * 60;
    const startY = h * (0.2 + Math.random() * 0.6);
    const angle = (Math.random() - 0.5) * Math.PI * 0.8;
    const segs = 7 + Math.floor(Math.random() * 4);
    const segLen = 20 + Math.random() * 14;

    const points: {x: number; y: number}[] = [{x: startX, y: startY}];
    let cx = startX;
    let cy = startY;
    let sumX = startX;
    let sumY = startY;

    for (let s = 1; s <= segs; s++) {
      const jitterA = angle + (Math.random() - 0.5) * 1.15;
      cx = Math.max(24, Math.min(w - 24, cx + Math.cos(jitterA) * segLen));
      cy = Math.max(24, Math.min(h - 24, cy + Math.sin(jitterA) * segLen));
      points.push({x: cx, y: cy});
      sumX += cx;
      sumY += cy;
    }

    cracks.push({
      id: uid(),
      points,
      maxWidth: 10 + Math.random() * 6,
      centerX: sumX / points.length,
      centerY: sumY / points.length,
    });
  }

  return cracks;
}

export const PaletteCanvas = React.forwardRef<
  PaletteCanvasHandle,
  PaletteCanvasProps
>(
  (
    {
      activeCreature,
      natureScene,
      brushLineWidth,
      insectSize,
      highlightMode,
      flashlightOn,
      onContentChange,
      onEffectsStatusChange,
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const bgCacheRef = useRef<HTMLCanvasElement | null>(null);

    const strokesRef = useRef<PaintedStroke[]>([]);
    const insectsRef = useRef<PathInsect[]>([]);
    const activeStrokeRef = useRef<PaintedStroke | null>(null);
    const lastSpawnDistRef = useRef<number>(0);

    const blueParticlesRef = useRef<BlueParticle[]>([]);
    const trailDotsRef = useRef<TrailDot[]>([]);
    const windStreaksRef = useRef<WindStreak[]>([]);
    const windClearedRef = useRef<boolean>(false);

    const shoesRef = useRef<ShoeStompState>({
      active: false,
      startTime: 0,
      duration: 2150,
      clearedLineIndices: [],
    });

    const quakeRef = useRef<{
      active: boolean;
      startTime: number;
      duration: number;
      cracks: QuakeCrack[];
    }>({
      active: false,
      startTime: 0,
      duration: 4000,
      cracks: [],
    });

    const vortexRef = useRef<{
      active: boolean;
      startTime: number;
      duration: number;
      x: number;
      y: number;
    }>({
      active: false,
      startTime: 0,
      duration: 2800,
      x: 400,
      y: 300,
    });

    const pointerRef = useRef<{
      x: number;
      y: number;
      inside: boolean;
      down: boolean;
    }>({
      x: 400,
      y: 300,
      inside: false,
      down: false,
    });

    const sizeRef = useRef<{w: number; h: number; dpr: number}>({
      w: 800,
      h: 600,
      dpr: 1,
    });

    const lastStatusRef = useRef<ActiveEffectsStatus>({
      shoes: false,
      quake: false,
      windCleared: false,
      flashlight: flashlightOn,
      vortex: false,
    });

    const latestPropsRef = useRef({
      activeCreature,
      natureScene,
      highlightMode,
      flashlightOn,
      insectSize,
    });
    useEffect(() => {
      latestPropsRef.current = {
        activeCreature,
        natureScene,
        highlightMode,
        flashlightOn,
        insectSize,
      };
    });

    const syncEffectsStatus = useCallback(() => {
      const next: ActiveEffectsStatus = {
        shoes: shoesRef.current.active,
        quake: quakeRef.current.active,
        windCleared: windClearedRef.current,
        flashlight: latestPropsRef.current.flashlightOn,
        vortex: vortexRef.current.active,
      };
      const prev = lastStatusRef.current;
      if (
        prev.shoes !== next.shoes ||
        prev.quake !== next.quake ||
        prev.windCleared !== next.windCleared ||
        prev.flashlight !== next.flashlight ||
        prev.vortex !== next.vortex
      ) {
        lastStatusRef.current = next;
        onEffectsStatusChange?.(next);
      }
    }, [onEffectsStatusChange]);

    useEffect(() => {
      syncEffectsStatus();
    }, [flashlightOn, syncEffectsStatus]);

    const rebuildNatureCache = useCallback(() => {
      const {w, h, dpr} = sizeRef.current;
      const offscreen = document.createElement('canvas');
      offscreen.width = Math.floor(w * dpr);
      offscreen.height = Math.floor(h * dpr);
      const octx = offscreen.getContext('2d');
      if (octx) {
        octx.scale(dpr, dpr);
        renderNatureBackground(octx, w, h, natureScene);
      }
      bgCacheRef.current = offscreen;
    }, [natureScene]);

    const createInsectOnStroke = useCallback(
      (
        stroke: PaintedStroke,
        pathDist: number,
        size: number,
        direction: 1 | -1 = 1,
      ): PathInsect => {
        const meta = CREATURE_MAP[stroke.type];
        const sample = sampleStrokeAt(stroke, pathDist, direction);
        const speedJitter =
          stroke.type === 'ant' ? 1 : 0.85 + Math.random() * 0.3;

        return {
          id: uid(),
          strokeId: stroke.id,
          type: stroke.type,
          pathDist,
          direction,
          x: sample.x,
          y: sample.y,
          angle: sample.angle,
          speed: meta.baseSpeed * speedJitter,
          size,
          phase: Math.random() * Math.PI * 2,
          wingPhase: Math.random() * Math.PI * 2,
          lateralOffset:
            stroke.type === 'ladybug' ? (Math.random() - 0.5) * 8 : 0,
          wobbleSeed: Math.random() * 100,
          hopTargetX: sample.x,
          hopTargetY: sample.y,
          hopTimer: 0.1 + Math.random() * 0.25,
          hopPauseTimer: 0,
          windVx: 0,
          windVy: 0,
          blownAway: false,
          panicVx: 0,
          panicVy: 0,
          gravityDrop: 0,
          collectedBlueSpecks: 0,
          hidingCrackId: null,
          hideOpacity: 1,
          trailTimer: Math.random() * 0.12,
        };
      },
      [],
    );

    const populateInsectsForStroke = useCallback(
      (stroke: PaintedStroke, size: number) => {
        const spacing =
          stroke.type === 'ant'
            ? size * 1.35
            : stroke.type === 'dung_beetle'
              ? size * 2.4
              : size * 1.85;
        const count = Math.max(1, Math.floor(stroke.totalLength / spacing) + 1);
        for (let i = 0; i < count; i++) {
          const dist = Math.min(stroke.totalLength, i * spacing);
          const dir: 1 | -1 =
            stroke.type === 'ant' ? 1 : Math.random() < 0.5 ? 1 : -1;
          insectsRef.current.push(
            createInsectOnStroke(stroke, dist, size, dir),
          );
        }
        if (insectsRef.current.length > 420) {
          insectsRef.current.splice(0, insectsRef.current.length - 420);
        }
      },
      [createInsectOnStroke],
    );

    const spawnBlueParticlesNear = useCallback((x: number, y: number, count = 2) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 4 + Math.random() * 16;
        blueParticlesRef.current.push({
          id: uid(),
          x: x + Math.cos(a) * r,
          y: y + Math.sin(a) * r,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 14,
          radius: 1.9 + Math.random() * 1.4,
          collected: false,
        });
      }
      if (blueParticlesRef.current.length > 85) {
        blueParticlesRef.current.splice(0, blueParticlesRef.current.length - 85);
      }
    }, []);

    const resizeCanvas = useCallback(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      sizeRef.current = {w, h, dpr};
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      rebuildNatureCache();
    }, [rebuildNatureCache]);

    useEffect(() => {
      rebuildNatureCache();
    }, [rebuildNatureCache]);

    useEffect(() => {
      resizeCanvas();
      const observer = new ResizeObserver(resizeCanvas);
      if (containerRef.current) observer.observe(containerRef.current);
      window.addEventListener('resize', resizeCanvas);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', resizeCanvas);
      };
    }, [resizeCanvas]);

    useImperativeHandle(
      ref,
      () => ({
        clearCanvas: () => {
          strokesRef.current = [];
          insectsRef.current = [];
          activeStrokeRef.current = null;
          blueParticlesRef.current = [];
          trailDotsRef.current = [];
          windClearedRef.current = false;
          quakeRef.current.active = false;
          shoesRef.current.active = false;
          vortexRef.current.active = false;
          syncEffectsStatus();
          onContentChange?.(false);
        },
        undoLastStroke: () => {
          const popped = strokesRef.current.pop();
          if (popped) {
            insectsRef.current = insectsRef.current.filter(
              (b) => b.strokeId !== popped.id,
            );
            onContentChange?.(strokesRef.current.length > 0);
          }
        },
        triggerShoes: () => {
          if (shoesRef.current.active) return;
          shoesRef.current = {
            active: true,
            startTime: performance.now(),
            duration: 2150,
            clearedLineIndices: [],
          };
          studioAudio.playStomp();
          syncEffectsStatus();
        },
        triggerQuake: () => {
          const {w, h} = sizeRef.current;
          quakeRef.current = {
            active: true,
            startTime: performance.now(),
            duration: 4000,
            cracks: generateCracks(w, h),
          };
          for (const bug of insectsRef.current) {
            bug.hidingCrackId = null;
          }
          studioAudio.playQuake();
          syncEffectsStatus();
        },
        triggerWind: () => {
          const {w, h} = sizeRef.current;
          studioAudio.playWind();

          // Always launch visible wind streaks
          for (let i = 0; i < 24; i++) {
            windStreaksRef.current.push({
              x: -Math.random() * w * 0.5,
              y: Math.random() * h,
              length: 45 + Math.random() * 95,
              speed: 780 + Math.random() * 520,
              alpha: 0.28 + Math.random() * 0.35,
            });
          }

          if (!windClearedRef.current) {
            // Blow all living insects off-screen leaving only painted lines
            windClearedRef.current = true;
            for (const bug of insectsRef.current) {
              bug.blownAway = true;
              bug.windVx = 620 + Math.random() * 480;
              bug.windVy = -140 + (Math.random() - 0.5) * 240;
            }
          } else {
            // Triggering wind again restores insects to the painted paths
            windClearedRef.current = false;
            insectsRef.current = [];
            for (const s of strokesRef.current) {
              populateInsectsForStroke(s, latestPropsRef.current.insectSize);
            }
          }
          syncEffectsStatus();
        },
        triggerVortex: () => {
          const {w, h} = sizeRef.current;
          const ptr = pointerRef.current;
          vortexRef.current = {
            active: true,
            startTime: performance.now(),
            duration: 2800,
            x: ptr.inside ? ptr.x : w * 0.5,
            y: ptr.inside ? ptr.y : h * 0.5,
          };
          syncEffectsStatus();
        },
        hasContent: () => strokesRef.current.length > 0,
        exportPng: async () => {
          const {w, h, dpr} = sizeRef.current;
          const out = document.createElement('canvas');
          out.width = Math.floor(w * dpr);
          out.height = Math.floor(h * dpr);
          const ctx = out.getContext('2d');
          if (!ctx) return;

          if (bgCacheRef.current) {
            ctx.drawImage(bgCacheRef.current, 0, 0);
          } else {
            ctx.save();
            ctx.scale(dpr, dpr);
            renderNatureBackground(ctx, w, h, latestPropsRef.current.natureScene);
            ctx.restore();
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          const sceneMeta = NATURE_SCENES.find(
            (s) => s.id === latestPropsRef.current.natureScene,
          );
          const darkBg = Boolean(sceneMeta?.darkSurface);
          const now = performance.now();

          if (quakeRef.current.active) {
            const elapsed = now - quakeRef.current.startTime;
            const openness =
              elapsed < 320
                ? elapsed / 320
                : elapsed > 2800
                  ? Math.max(0, 1 - (elapsed - 2800) / 1200)
                  : 1;
            renderQuakeCracks(ctx, quakeRef.current.cracks, openness);
          }

          for (const dot of trailDotsRef.current) {
            ctx.save();
            ctx.globalAlpha = dot.alpha;
            ctx.fillStyle = dot.color;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          for (const s of strokesRef.current) {
            drawSmoothStroke(ctx, s, false, darkBg, now);
          }

          for (const p of blueParticlesRef.current) {
            if (p.collected) continue;
            ctx.fillStyle = 'rgba(30, 111, 217, 0.72)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }

          for (const bug of insectsRef.current) {
            renderPathInsect(ctx, bug, darkBg);
          }

          if (latestPropsRef.current.flashlightOn) {
            const ptr = pointerRef.current;
            renderFlashlightOverlay(
              ctx,
              w,
              h,
              ptr.inside ? ptr.x : w * 0.5,
              ptr.inside ? ptr.y : h * 0.5,
            );
          }
          ctx.restore();

          const filename = `insect-palette-${Date.now()}.png`;

          await new Promise<void>((resolve) => {
            out.toBlob(
              (blob) => {
                if (blob) {
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = filename;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  setTimeout(() => URL.revokeObjectURL(url), 1500);
                  resolve();
                  return;
                }
                const dataUrl = out.toDataURL('image/png');
                const a = document.createElement('a');
                a.href = dataUrl;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                resolve();
              },
              'image/png',
            );
          });
        },
      }),
      [onContentChange, populateInsectsForStroke, syncEffectsStatus],
    );

    // 60fps Continuous World Simulation & Rendering Loop
    useEffect(() => {
      let rafId = 0;
      let lastTime = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const canvas = canvasRef.current;
        if (!canvas) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        const {w, h, dpr} = sizeRef.current;
        const {
          activeCreature: activeType,
          natureScene: sceneId,
          highlightMode: isHighlighting,
          flashlightOn: isFlashlightOn,
          insectSize: currentInsectSize,
        } = latestPropsRef.current;

        const sceneMeta = NATURE_SCENES.find((s) => s.id === sceneId);
        const darkBg = Boolean(sceneMeta?.darkSurface);

        // 1. Update Giant Shoes sweep & erasure
        let shoeProgress = 0;
        let shoeSweepY = -100;
        if (shoesRef.current.active) {
          const elapsed = now - shoesRef.current.startTime;
          shoeProgress = Math.min(1, elapsed / shoesRef.current.duration);

          if (shoeProgress >= 0.18 && shoeProgress <= 0.82) {
            const t = (shoeProgress - 0.18) / 0.64;
            shoeSweepY = h * 0.14 + t * (h * 0.74);
            const wipeCutoffY = shoeSweepY + 36;

            // Erase stroke segments above the sweeping shoes
            const survivingStrokes: PaintedStroke[] = [];
            for (const s of strokesRef.current) {
              const keptPts = s.points.filter((pt) => pt.y > wipeCutoffY);
              if (keptPts.length >= 2 || (keptPts.length === 1 && s.points.length === 1)) {
                if (keptPts.length !== s.points.length) {
                  const rebuilt = rebuildStrokeDistances(keptPts);
                  s.points = rebuilt.points;
                  s.totalLength = rebuilt.totalLength;
                }
                survivingStrokes.push(s);
              }
            }
            strokesRef.current = survivingStrokes;
            trailDotsRef.current = trailDotsRef.current.filter(
              (d) => d.y > wipeCutoffY,
            );
            blueParticlesRef.current = blueParticlesRef.current.filter(
              (p) => p.y > wipeCutoffY,
            );
          } else if (shoeProgress < 0.18) {
            shoeSweepY = h * 0.14;
          }

          if (shoeProgress >= 1) {
            // Shoes lifted back up -> leave completely clean page
            shoesRef.current.active = false;
            strokesRef.current = [];
            insectsRef.current = [];
            activeStrokeRef.current = null;
            blueParticlesRef.current = [];
            trailDotsRef.current = [];
            windClearedRef.current = false;
            onContentChange?.(false);
          }
        }

        // 2. Update Earthquake & Cracks
        let shakeX = 0;
        let shakeY = 0;
        let crackOpenness = 0;
        let quakeHidingPhase = false;
        if (quakeRef.current.active) {
          const elapsed = now - quakeRef.current.startTime;
          if (elapsed >= quakeRef.current.duration) {
            quakeRef.current.active = false;
            for (const bug of insectsRef.current) {
              bug.hidingCrackId = null;
            }
          } else {
            if (elapsed < 1200) {
              const decay = 1 - elapsed / 1200;
              shakeX = Math.sin(elapsed * 0.085) * 9 * decay;
              shakeY = Math.cos(elapsed * 0.115) * 7 * decay;
            }
            if (elapsed < 320) {
              crackOpenness = elapsed / 320;
            } else if (elapsed < 2800) {
              crackOpenness = 1;
            } else {
              crackOpenness = Math.max(0, 1 - (elapsed - 2800) / 1200);
            }
            quakeHidingPhase = elapsed < 2800;
          }
        }

        // 3. Update Vortex timer
        let vortexRemaining = 0;
        if (vortexRef.current.active) {
          const elapsed = now - vortexRef.current.startTime;
          if (elapsed >= vortexRef.current.duration) {
            vortexRef.current.active = false;
          } else {
            vortexRemaining = 1 - elapsed / vortexRef.current.duration;
          }
        }

        // 4. Update Wind Streaks
        for (let i = windStreaksRef.current.length - 1; i >= 0; i--) {
          const st = windStreaksRef.current[i];
          st.x += st.speed * dt;
          st.y -= 28 * dt;
          if (st.x > w + 120) {
            windStreaksRef.current.splice(i, 1);
          }
        }

        // 5. Update Blue Particles (damp drift)
        for (const p of blueParticlesRef.current) {
          if (p.collected) continue;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.92;
          p.vy *= 0.92;
        }

        // 6. Fade Movement Trail Dots
        for (let i = trailDotsRef.current.length - 1; i >= 0; i--) {
          const dot = trailDotsRef.current[i];
          dot.alpha -= dt * 0.5;
          if (dot.alpha <= 0.01) {
            trailDotsRef.current.splice(i, 1);
          }
        }

        const strokeMap = new Map<string, PaintedStroke>();
        const ladybugStrokes: PaintedStroke[] = [];
        for (const s of strokesRef.current) {
          strokeMap.set(s.id, s);
          if (s.type === 'ladybug') ladybugStrokes.push(s);
        }
        if (activeStrokeRef.current) {
          strokeMap.set(activeStrokeRef.current.id, activeStrokeRef.current);
          if (activeStrokeRef.current.type === 'ladybug') {
            ladybugStrokes.push(activeStrokeRef.current);
          }
        }

        // 7. Update Living Insects
        for (let idx = insectsRef.current.length - 1; idx >= 0; idx--) {
          const bug = insectsRef.current[idx];
          bug.wingPhase += dt * 28;

          // Wind Blow-Away physics
          if (bug.blownAway) {
            bug.x += bug.windVx * dt;
            bug.y += bug.windVy * dt;
            bug.windVy += Math.sin(now * 0.015 + bug.wobbleSeed) * 280 * dt;
            bug.angle = Math.atan2(bug.windVy, bug.windVx);
            bug.phase += dt * 18;
            if (bug.x > w + 90 || bug.y < -90 || bug.y > h + 90) {
              insectsRef.current.splice(idx, 1);
            }
            continue;
          }

          // Giant Shoes panic flee
          if (shoesRef.current.active && shoeProgress < 0.88) {
            const leftShoeX = w * 0.34;
            const rightShoeX = w * 0.66;
            const dL = Math.hypot(bug.x - leftShoeX, bug.y - shoeSweepY);
            const dR = Math.hypot(bug.x - rightShoeX, bug.y - shoeSweepY);
            const nearX = dL < dR ? leftShoeX : rightShoeX;
            const nearDist = Math.min(dL, dR);

            if (nearDist < 280) {
              const fleeAngle = Math.atan2(
                bug.y - shoeSweepY + (Math.random() - 0.5) * 18,
                bug.x - nearX + (Math.random() - 0.5) * 18,
              );
              const fleeSpeed = 240 + (280 - nearDist) * 1.1;
              bug.panicVx = Math.cos(fleeAngle) * fleeSpeed;
              bug.panicVy = Math.sin(fleeAngle) * fleeSpeed;
            }
            bug.x += bug.panicVx * dt;
            bug.y += bug.panicVy * dt;
            bug.angle = Math.atan2(bug.panicVy || 0.01, bug.panicVx || 1);
            bug.phase += dt * 28;
            continue;
          }

          // Earthquake hide-in-cracks behavior
          if (quakeRef.current.active && quakeRef.current.cracks.length > 0) {
            if (quakeHidingPhase) {
              if (!bug.hidingCrackId) {
                let bestCrack = quakeRef.current.cracks[0];
                let bestD = Infinity;
                for (const cr of quakeRef.current.cracks) {
                  const d = Math.hypot(cr.centerX - bug.x, cr.centerY - bug.y);
                  if (d < bestD) {
                    bestD = d;
                    bestCrack = cr;
                  }
                }
                bug.hidingCrackId = bestCrack.id;
              }
              const targetCrack = quakeRef.current.cracks.find(
                (c) => c.id === bug.hidingCrackId,
              );
              if (targetCrack) {
                const dx = targetCrack.centerX - bug.x;
                const dy = targetCrack.centerY - bug.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 14) {
                  const fleeSpeed = Math.max(165, bug.speed * 2.4);
                  bug.angle = Math.atan2(dy, dx);
                  bug.x += (dx / dist) * fleeSpeed * dt;
                  bug.y += (dy / dist) * fleeSpeed * dt;
                  bug.phase += dt * 26;
                } else {
                  bug.hideOpacity = Math.max(0.05, bug.hideOpacity - dt * 2.8);
                }
              }
              continue;
            } else {
              // Gradually re-emerge as cracks close
              bug.hideOpacity = Math.min(1, bug.hideOpacity + dt * 1.4);
            }
          } else if (bug.hideOpacity < 1) {
            bug.hideOpacity = Math.min(1, bug.hideOpacity + dt * 2.2);
          }

          // Vortex / Local Gathering spiral pull
          if (vortexRef.current.active) {
            const vx = vortexRef.current.x;
            const vy = vortexRef.current.y;
            const dx = vx - bug.x;
            const dy = vy - bug.y;
            const dist = Math.hypot(dx, dy);
            const radialAngle = Math.atan2(dy, dx);
            const swirlAngle = radialAngle + Math.PI * 0.46;
            const pullStrength = vortexRemaining > 0.16 ? 210 : 60;

            if (dist > 18) {
              const mx =
                (Math.cos(swirlAngle) * 0.72 + Math.cos(radialAngle) * 0.55) *
                pullStrength *
                dt;
              const my =
                (Math.sin(swirlAngle) * 0.72 + Math.sin(radialAngle) * 0.55) *
                pullStrength *
                dt;
              bug.x += mx;
              bug.y += my;
              bug.angle = Math.atan2(my, mx);
            } else {
              const orbitA = now * 0.008 + bug.wobbleSeed;
              bug.x = vx + Math.cos(orbitA) * 16;
              bug.y = vy + Math.sin(orbitA) * 16;
              bug.angle = orbitA + Math.PI / 2;
            }
            bug.phase += dt * 22;
            continue;
          }

          const stroke = strokeMap.get(bug.strokeId);
          if (!stroke) {
            // If its stroke was partially wiped by shoes, remove orphan insect
            insectsRef.current.splice(idx, 1);
            continue;
          }

          const len = stroke.totalLength;

          // Single-dot / short-tap behavior
          if (len < 6) {
            const center = stroke.points[0];
            if (bug.type === 'fly' || bug.type === 'dragonfly') {
              bug.hopTimer -= dt;
              if (bug.hopTimer <= 0) {
                const a = Math.random() * Math.PI * 2;
                const rad = 10 + Math.random() * 32;
                bug.hopTargetX = center.x + Math.cos(a) * rad;
                bug.hopTargetY = center.y + Math.sin(a) * rad;
                bug.hopTimer =
                  bug.type === 'fly'
                    ? 0.14 + Math.random() * 0.24
                    : 0.32 + Math.random() * 0.38;
              }
              const dx = bug.hopTargetX - bug.x;
              const dy = bug.hopTargetY - bug.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 1.5) {
                bug.angle = Math.atan2(dy, dx);
                const step = Math.min(dist, bug.speed * dt);
                bug.x += Math.cos(bug.angle) * step;
                bug.y += Math.sin(bug.angle) * step;
              }
            } else {
              const orbitR =
                bug.type === 'bee' || bug.type === 'butterfly'
                  ? 21
                  : bug.type === 'firefly'
                    ? 16
                    : 11;
              const angSpeed = (bug.speed / orbitR) * bug.direction;
              bug.wobbleSeed += angSpeed * dt;
              bug.x = center.x + Math.cos(bug.wobbleSeed) * orbitR;
              bug.y = center.y + Math.sin(bug.wobbleSeed) * orbitR;
              bug.angle =
                bug.wobbleSeed + (bug.direction > 0 ? Math.PI / 2 : -Math.PI / 2);
              bug.phase += dt * (8 + bug.speed * 0.14);
            }
            continue;
          }

          // Multi-point stroke behaviors + cross-species interactions
          if (bug.type === 'fly') {
            if (bug.hopPauseTimer > 0) {
              bug.hopPauseTimer -= dt;
              bug.phase += dt * 6;
            } else {
              bug.hopTimer -= dt;
              const dx = bug.hopTargetX - bug.x;
              const dy = bug.hopTargetY - bug.y;
              const dist = Math.hypot(dx, dy);

              if (bug.hopTimer <= 0 || dist < 4) {
                const allStrokes = strokesRef.current;
                const targetStroke =
                  allStrokes.length > 1 && Math.random() < 0.28
                    ? allStrokes[Math.floor(Math.random() * allStrokes.length)]
                    : stroke;
                const pt =
                  targetStroke.points[
                    Math.floor(Math.random() * targetStroke.points.length)
                  ];
                const jitterR = 12 + Math.random() * 44;
                const jitterA = Math.random() * Math.PI * 2;
                bug.hopTargetX = Math.max(
                  14,
                  Math.min(w - 14, pt.x + Math.cos(jitterA) * jitterR),
                );
                bug.hopTargetY = Math.max(
                  14,
                  Math.min(h - 14, pt.y + Math.sin(jitterA) * jitterR),
                );
                bug.hopTimer = 0.15 + Math.random() * 0.3;
                if (Math.random() < 0.3) {
                  bug.hopPauseTimer = 0.06 + Math.random() * 0.12;
                }
              } else {
                bug.angle = Math.atan2(dy, dx);
                const step = Math.min(dist, bug.speed * dt);
                bug.x += Math.cos(bug.angle) * step;
                bug.y += Math.sin(bug.angle) * step;
                bug.phase += dt * 16;
              }
            }
          } else if (bug.type === 'dragonfly') {
            if (bug.hopPauseTimer > 0) {
              bug.hopPauseTimer -= dt;
              bug.y += Math.sin(now * 0.01 + bug.wobbleSeed) * 8 * dt;
            } else {
              bug.pathDist += bug.speed * bug.direction * dt;
              if (bug.pathDist >= len) {
                bug.pathDist = len;
                bug.direction = -1;
              } else if (bug.pathDist <= 0) {
                bug.pathDist = 0;
                bug.direction = 1;
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);
              const perp = pos.angle + Math.PI / 2;
              const drift = Math.sin(now * 0.003 + bug.wobbleSeed) * 14;
              bug.x = pos.x + Math.cos(perp) * drift;
              bug.y = pos.y + Math.sin(perp) * drift;
              bug.angle = pos.angle;

              bug.hopTimer -= dt;
              if (bug.hopTimer <= 0) {
                bug.hopPauseTimer = 0.25 + Math.random() * 0.45;
                bug.hopTimer = 0.55 + Math.random() * 0.85;
              }
            }
          } else if (bug.type === 'cricket') {
            if (bug.hopPauseTimer > 0) {
              bug.hopPauseTimer -= dt;
              bug.phase += dt * 3;
            } else {
              bug.pathDist += bug.speed * 1.45 * bug.direction * dt;
              if (bug.pathDist >= len) {
                bug.pathDist = len;
                bug.direction = -1;
              } else if (bug.pathDist <= 0) {
                bug.pathDist = 0;
                bug.direction = 1;
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);
              const hopArc = Math.abs(Math.sin(now * 0.014 + bug.wobbleSeed)) * 8;
              const perp = pos.angle + Math.PI / 2;
              bug.x = pos.x + Math.cos(perp) * hopArc * 0.35;
              bug.y = pos.y - hopArc * 0.65;
              bug.angle = pos.angle;
              bug.phase += dt * 18;

              bug.hopTimer -= dt;
              if (bug.hopTimer <= 0) {
                bug.hopPauseTimer = 0.22 + Math.random() * 0.35;
                bug.hopTimer = 0.28 + Math.random() * 0.3;
              }
            }
          } else {
            bug.pathDist += bug.speed * bug.direction * dt;

            if (bug.type === 'ant') {
              const first = stroke.points[0];
              const last = stroke.points[stroke.points.length - 1];
              const isClosed = Math.hypot(last.x - first.x, last.y - first.y) < 32;
              if (isClosed) {
                if (bug.pathDist > len) bug.pathDist -= len;
                if (bug.pathDist < 0) bug.pathDist += len;
              } else {
                if (bug.pathDist >= len) {
                  bug.pathDist = len;
                  bug.direction = -1;
                } else if (bug.pathDist <= 0) {
                  bug.pathDist = 0;
                  bug.direction = 1;
                }
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);

              // Ants react subtly to other strokes / obstacles by steering slightly aside
              let dodgeX = 0;
              let dodgeY = 0;
              for (const other of strokesRef.current) {
                if (other.id === stroke.id || other.points.length === 0) continue;
                const stepCheck = Math.max(1, Math.floor(other.points.length / 8));
                for (let k = 0; k < other.points.length; k += stepCheck) {
                  const op = other.points[k];
                  const d = Math.hypot(pos.x - op.x, pos.y - op.y);
                  if (d < 18 && d > 0.1) {
                    const push = (18 - d) * 0.48;
                    dodgeX += ((pos.x - op.x) / d) * push;
                    dodgeY += ((pos.y - op.y) / d) * push;
                    break;
                  }
                }
              }

              bug.x = pos.x + dodgeX;
              bug.y = pos.y + dodgeY;
              bug.angle = pos.angle + (dodgeX !== 0 || dodgeY !== 0 ? 0.25 : 0);
              bug.phase += dt * 19;
            } else if (bug.type === 'ladybug' || bug.type === 'mantis') {
              if (bug.pathDist >= len) {
                bug.pathDist = len;
                bug.direction = -1;
              } else if (bug.pathDist <= 0) {
                bug.pathDist = 0;
                bug.direction = 1;
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);
              const perp = pos.angle + Math.PI / 2;
              const sway =
                bug.type === 'mantis'
                  ? Math.sin(now * 0.004 + bug.wobbleSeed) * 4
                  : bug.lateralOffset;
              bug.x = pos.x + Math.cos(perp) * sway;
              bug.y = pos.y + Math.sin(perp) * sway;
              bug.angle = pos.angle;
              bug.phase += dt * (bug.type === 'mantis' ? 8.5 : 10);
            } else if (bug.type === 'dung_beetle') {
              if (bug.pathDist >= len) {
                bug.pathDist = len;
                bug.direction = -1;
              } else if (bug.pathDist <= 0) {
                bug.pathDist = 0;
                bug.direction = 1;
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);
              const heavyWobble = Math.sin(now * 0.005 + bug.wobbleSeed) * 0.07;

              // Slight downward gravity pull + collect blue specks from fly strokes
              bug.gravityDrop = Math.min(18, bug.gravityDrop + dt * 2.2);
              let targetX = pos.x;
              let targetY = Math.min(h - 14, pos.y + bug.gravityDrop);

              let nearestParticle: BlueParticle | null = null;
              let nearestDist = 92;
              for (const p of blueParticlesRef.current) {
                if (p.collected) continue;
                const d = Math.hypot(p.x - bug.x, p.y - bug.y);
                if (d < nearestDist) {
                  nearestDist = d;
                  nearestParticle = p;
                }
              }

              if (nearestParticle) {
                targetX += (nearestParticle.x - targetX) * 0.35;
                targetY += (nearestParticle.y - targetY) * 0.35;
                if (nearestDist < 17) {
                  nearestParticle.collected = true;
                  bug.collectedBlueSpecks = Math.min(
                    6,
                    bug.collectedBlueSpecks + 1,
                  );
                }
              }

              bug.x = bug.x + (targetX - bug.x) * Math.min(1, dt * 6);
              bug.y = bug.y + (targetY - bug.y) * Math.min(1, dt * 6);
              bug.angle = pos.angle + heavyWobble;
              bug.phase += dt * 7.5;
            } else if (
              bug.type === 'bee' ||
              bug.type === 'butterfly' ||
              bug.type === 'firefly'
            ) {
              if (bug.pathDist >= len) {
                bug.pathDist = len;
                bug.direction = -1;
              } else if (bug.pathDist <= 0) {
                bug.pathDist = 0;
                bug.direction = 1;
              }
              const pos = sampleStrokeAt(stroke, bug.pathDist, bug.direction);
              const perp = pos.angle + Math.PI / 2;
              const waveFreq =
                bug.type === 'bee' ? 5.4 : bug.type === 'butterfly' ? 2.5 : 2.1;
              const waveAmp =
                bug.type === 'bee'
                  ? 14 + bug.size * 0.35
                  : bug.type === 'butterfly'
                    ? 19 + bug.size * 0.35
                    : 15 + bug.size * 0.25;
              const t = now * 0.001 * waveFreq + bug.wobbleSeed;
              const offset = Math.sin(t) * waveAmp;
              const forwardLoop = Math.cos(t) * 6;

              let nextX =
                pos.x + Math.cos(perp) * offset + Math.cos(pos.angle) * forwardLoop;
              let nextY =
                pos.y + Math.sin(perp) * offset + Math.sin(pos.angle) * forwardLoop;

              // Bees gradually gravitate toward red Ladybug lines and hover around them
              if (bug.type === 'bee' && ladybugStrokes.length > 0) {
                let bestX = nextX;
                let bestY = nextY;
                let bestD = 230;
                for (const redStroke of ladybugStrokes) {
                  const step = Math.max(1, Math.floor(redStroke.points.length / 8));
                  for (let k = 0; k < redStroke.points.length; k += step) {
                    const pt = redStroke.points[k];
                    const d = Math.hypot(pt.x - bug.x, pt.y - bug.y);
                    if (d < bestD) {
                      bestD = d;
                      bestX = pt.x;
                      bestY = pt.y;
                    }
                  }
                }
                if (bestD < 230) {
                  const pull = Math.min(0.65, (230 - bestD) / 230);
                  nextX = nextX * (1 - pull * 0.65) + (bestX + Math.cos(t) * 18) * (pull * 0.65);
                  nextY = nextY * (1 - pull * 0.65) + (bestY + Math.sin(t * 1.2) * 18) * (pull * 0.65);
                }
              }

              const vx = nextX - bug.x;
              const vy = nextY - bug.y;
              if (Math.hypot(vx, vy) > 0.2) {
                bug.angle = Math.atan2(vy, vx);
              } else {
                bug.angle = pos.angle;
              }
              bug.x = nextX;
              bug.y = nextY;
              bug.phase += dt * (bug.type === 'firefly' ? 4.8 : 14);
            }
          }

          // Emit subtle fading movement trails behind crawling ground insects
          if (
            (bug.type === 'ant' ||
              bug.type === 'ladybug' ||
              bug.type === 'dung_beetle' ||
              bug.type === 'cricket' ||
              bug.type === 'mantis') &&
            bug.hideOpacity > 0.5
          ) {
            bug.trailTimer -= dt;
            if (bug.trailTimer <= 0) {
              bug.trailTimer = 0.16;
              trailDotsRef.current.push({
                x: bug.x + (Math.random() - 0.5) * 2,
                y: bug.y + (Math.random() - 0.5) * 2,
                color: CREATURE_MAP[bug.type].hex,
                alpha: darkBg ? 0.22 : 0.16,
                radius: Math.max(0.9, bug.size * 0.042),
              });
              if (trailDotsRef.current.length > 240) {
                trailDotsRef.current.shift();
              }
            }
          }
        }

        // Sync active status flags with React UI if changed
        syncEffectsStatus();

        // 8. Render Scene Frame
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(shakeX * dpr, shakeY * dpr);
        if (bgCacheRef.current) {
          ctx.drawImage(bgCacheRef.current, 0, 0);
        }

        ctx.scale(dpr, dpr);

        // Cracks open on the textured surface during earthquake
        if (quakeRef.current.active) {
          renderQuakeCracks(ctx, quakeRef.current.cracks, crackOpenness);
        }

        // Subtle movement trail specks
        for (const dot of trailDotsRef.current) {
          ctx.save();
          ctx.globalAlpha = dot.alpha;
          ctx.fillStyle = dot.color;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Painted strokes (with natural drying over time)
        for (const s of strokesRef.current) {
          const dimmed = isHighlighting && s.type !== activeType;
          drawSmoothStroke(ctx, s, dimmed, darkBg, now);
        }
        if (activeStrokeRef.current) {
          drawSmoothStroke(ctx, activeStrokeRef.current, false, darkBg, now);
        }

        // Loose blue specks from Fly lines waiting for Dung Beetles
        for (const p of blueParticlesRef.current) {
          if (p.collected) continue;
          ctx.fillStyle = darkBg
            ? 'rgba(96, 165, 250, 0.8)'
            : 'rgba(30, 111, 217, 0.72)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vortex air currents
        if (vortexRef.current.active) {
          renderVortexEffect(
            ctx,
            vortexRef.current.x,
            vortexRef.current.y,
            vortexRemaining,
            now,
          );
        }

        // All living insects
        for (const bug of insectsRef.current) {
          if (isHighlighting && bug.type !== activeType) {
            ctx.save();
            ctx.globalAlpha = 0.22;
            renderPathInsect(ctx, bug, darkBg);
            ctx.restore();
          } else {
            renderPathInsect(ctx, bug, darkBg);
          }
        }

        // Wind gusts across screen
        for (const st of windStreaksRef.current) {
          ctx.save();
          ctx.strokeStyle = darkBg
            ? `rgba(220, 235, 245, ${st.alpha})`
            : `rgba(110, 102, 86, ${st.alpha})`;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.quadraticCurveTo(
            st.x + st.length * 0.5,
            st.y - 6,
            st.x + st.length,
            st.y - 2,
          );
          ctx.stroke();
          ctx.restore();
        }

        // Giant Shoes sweeping across page
        if (shoesRef.current.active) {
          renderGiantShoes(ctx, w, h, shoeProgress);
        }

        // Flashlight beam focused around pointer/center
        if (isFlashlightOn) {
          const ptr = pointerRef.current;
          renderFlashlightOverlay(
            ctx,
            w,
            h,
            ptr.inside ? ptr.x : w * 0.5,
            ptr.inside ? ptr.y : h * 0.5,
          );
        }

        // Cursor companion: active insect gently hovers beside the brush pointer
        if (pointerRef.current.inside && !shoesRef.current.active) {
          const ptr = pointerRef.current;
          const companion: PathInsect = {
            id: 'cursor-companion',
            strokeId: '',
            type: activeType,
            pathDist: 0,
            direction: 1,
            x: ptr.x + 18,
            y: ptr.y + 18,
            angle: -Math.PI / 4 + Math.sin(now * 0.005) * 0.14,
            speed: 0,
            size: Math.max(24, currentInsectSize * 0.9),
            phase: now * 0.008,
            wingPhase: now * 0.025,
            lateralOffset: 0,
            wobbleSeed: 0,
            hopTargetX: 0,
            hopTargetY: 0,
            hopTimer: 0,
            hopPauseTimer: 0,
            windVx: 0,
            windVy: 0,
            blownAway: false,
            panicVx: 0,
            panicVy: 0,
            gravityDrop: 0,
            collectedBlueSpecks: 2,
            hidingCrackId: null,
            hideOpacity: 0.92,
            trailTimer: 0,
          };
          renderPathInsect(ctx, companion, darkBg);
        }

        ctx.restore();
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [onContentChange, syncEffectsStatus]);

    const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return {x: 0, y: 0};
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (shoesRef.current.active) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const {x, y} = getPointerCoords(e);
      pointerRef.current = {x, y, inside: true, down: true};

      // Drawing a new stroke after Wind restores ecosystem activity
      if (windClearedRef.current) {
        windClearedRef.current = false;
        for (const s of strokesRef.current) {
          populateInsectsForStroke(s, insectSize);
        }
        syncEffectsStatus();
      }

      const meta = CREATURE_MAP[activeCreature];
      const stroke: PaintedStroke = {
        id: uid(),
        type: activeCreature,
        color: meta.hex,
        lineWidth: Math.max(2.5, brushLineWidth * meta.strokeWidthFactor),
        points: [{x, y, dist: 0}],
        totalLength: 0,
        createdAt: performance.now(),
      };

      activeStrokeRef.current = stroke;
      lastSpawnDistRef.current = 0;

      insectsRef.current.push(createInsectOnStroke(stroke, 0, insectSize, 1));
      if (activeCreature === 'fly') {
        spawnBlueParticlesNear(x, y, 2);
      }
      studioAudio.playSpawn(activeCreature);
      onContentChange?.(true);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const {x, y} = getPointerCoords(e);
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.inside = true;

      const stroke = activeStrokeRef.current;
      if (!stroke) return;

      const lastPt = stroke.points[stroke.points.length - 1];
      const segDist = Math.hypot(x - lastPt.x, y - lastPt.y);

      if (segDist < 3) return;

      const nextTotal = stroke.totalLength + segDist;
      const newPt: StrokePoint = {x, y, dist: nextTotal};
      stroke.points.push(newPt);
      stroke.totalLength = nextTotal;

      const spacing =
        stroke.type === 'ant'
          ? insectSize * 1.35
          : stroke.type === 'dung_beetle'
            ? insectSize * 2.4
            : insectSize * 1.85;

      if (nextTotal - lastSpawnDistRef.current >= spacing) {
        const dir: 1 | -1 =
          stroke.type === 'ant' ? 1 : Math.random() < 0.5 ? 1 : -1;
        insectsRef.current.push(
          createInsectOnStroke(stroke, nextTotal - 4, insectSize, dir),
        );
        if (stroke.type === 'fly') {
          spawnBlueParticlesNear(x, y, 2);
        }
        lastSpawnDistRef.current = nextTotal;
        studioAudio.playSpawn(stroke.type);

        if (insectsRef.current.length > 420) {
          insectsRef.current.shift();
        }
      }
    };

    const handlePointerUp = () => {
      pointerRef.current.down = false;
      const stroke = activeStrokeRef.current;
      if (!stroke) return;
      strokesRef.current.push(stroke);
      activeStrokeRef.current = null;
      onContentChange?.(true);
    };

    return (
      <div
        ref={containerRef}
        className="flex-1 w-full h-full relative rounded-2xl border-2 border-[#38332B] shadow-[0_18px_50px_rgba(0,0,0,0.48)] overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            pointerRef.current.inside = false;
          }}
          style={{touchAction: 'none'}}
          className="block w-full h-full cursor-crosshair"
        />
      </div>
    );
  },
);

PaletteCanvas.displayName = 'PaletteCanvas';
