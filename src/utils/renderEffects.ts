import {QuakeCrack} from '../types/studio';

/**
 * Draws realistic jagged crevices/cracks opened during the earthquake effect
 */
export function renderQuakeCracks(
  ctx: CanvasRenderingContext2D,
  cracks: QuakeCrack[],
  openness: number, // 0..1
) {
  if (openness <= 0.02 || cracks.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const crack of cracks) {
    if (crack.points.length < 2) continue;

    // Outer torn paper/soil shadow lip
    ctx.strokeStyle = `rgba(92, 76, 56, ${0.42 * openness})`;
    ctx.lineWidth = (crack.maxWidth + 4) * openness;
    ctx.beginPath();
    ctx.moveTo(crack.points[0].x, crack.points[0].y);
    for (let i = 1; i < crack.points.length; i++) {
      ctx.lineTo(crack.points[i].x, crack.points[i].y);
    }
    ctx.stroke();

    // Deep dark crevice interior where insects hide
    ctx.strokeStyle = `rgba(18, 14, 10, ${0.92 * openness})`;
    ctx.lineWidth = crack.maxWidth * openness;
    ctx.beginPath();
    ctx.moveTo(crack.points[0].x, crack.points[0].y);
    for (let i = 1; i < crack.points.length; i++) {
      ctx.lineTo(crack.points[i].x, crack.points[i].y);
    }
    ctx.stroke();

    // Subtle sunlit inner rim on the lower edge
    ctx.strokeStyle = `rgba(235, 224, 202, ${0.35 * openness})`;
    ctx.lineWidth = 1.2 * openness;
    ctx.beginPath();
    ctx.moveTo(crack.points[0].x + 1.5, crack.points[0].y + 1.5);
    for (let i = 1; i < crack.points.length; i++) {
      ctx.lineTo(crack.points[i].x + 1.5, crack.points[i].y + 1.5);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a pair of large realistic hiking/walking shoes stomping and sweeping across the canvas
 * to chase insects away and erase lines.
 */
export function renderGiantShoes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number, // 0..1 across full stomp+wipe animation
) {
  // Phase 1 (0..0.18): Shoes descend toward canvas
  // Phase 2 (0.18..0.82): Shoes stomp/sweep across the page from top to bottom wiping everything
  // Phase 3 (0.82..1.0): Shoes lift back up off the clean canvas
  let scale = 1;
  let elevation = 0;
  let sweepY = height * 0.5;
  let alpha = 1;

  if (progress < 0.18) {
    const t = progress / 0.18;
    const ease = 1 - Math.pow(1 - t, 3);
    scale = 1.55 - ease * 0.55;
    elevation = (1 - ease) * 38;
    sweepY = height * 0.14;
    alpha = Math.min(1, t * 2);
  } else if (progress <= 0.82) {
    const t = (progress - 0.18) / 0.64;
    sweepY = height * 0.14 + t * (height * 0.74);
    // Alternating left/right heavy step bounce
    elevation = Math.abs(Math.sin(t * Math.PI * 4)) * 5;
  } else {
    const t = (progress - 0.82) / 0.18;
    const ease = t * t;
    scale = 1 + ease * 0.6;
    elevation = ease * 48;
    sweepY = height * 0.88 - ease * 40;
    alpha = 1 - ease;
  }

  const shoeLen = Math.min(260, Math.max(150, width * 0.22)) * scale;
  const shoeWid = shoeLen * 0.44;
  const leftOffset = Math.sin(progress * Math.PI * 5) * 18;
  const rightOffset = -leftOffset;

  ctx.save();
  ctx.globalAlpha = alpha;

  const drawSingleShoe = (
    cx: number,
    cy: number,
    rot: number,
    isLeft: boolean,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    if (!isLeft) ctx.scale(-1, 1);

    // Cast shadow onto paper (shrinks & darkens as shoe touches down)
    ctx.save();
    ctx.translate(10 + elevation * 0.7, 14 + elevation * 0.9);
    ctx.fillStyle = `rgba(18, 14, 10, ${Math.max(0.12, 0.36 - elevation * 0.005)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, shoeWid * 0.58, shoeLen * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rubber sole silhouette (realistic boot/sneaker footprint)
    const hw = shoeWid * 0.5;
    const hl = shoeLen * 0.5;

    ctx.beginPath();
    ctx.moveTo(0, -hl); // Toe tip
    ctx.bezierCurveTo(hw * 0.95, -hl * 0.96, hw * 1.05, -hl * 0.35, hw * 0.85, 0); // Outer forefoot
    ctx.bezierCurveTo(hw * 0.62, hl * 0.28, hw * 0.78, hl * 0.65, hw * 0.7, hl * 0.88); // Arch to outer heel
    ctx.bezierCurveTo(hw * 0.5, hl * 1.04, -hw * 0.5, hl * 1.04, -hw * 0.7, hl * 0.88); // Heel curve
    ctx.bezierCurveTo(-hw * 0.75, hl * 0.62, -hw * 0.5, hl * 0.25, -hw * 0.72, -hl * 0.05); // Inner arch
    ctx.bezierCurveTo(-hw * 0.95, -hl * 0.45, -hw * 0.85, -hl * 0.95, 0, -hl); // Inner forefoot
    ctx.closePath();

    // Dark textured rubber sole gradient
    const soleGrad = ctx.createLinearGradient(-hw, -hl, hw, hl);
    soleGrad.addColorStop(0, '#36302A');
    soleGrad.addColorStop(0.5, '#25211D');
    soleGrad.addColorStop(1, '#171411');
    ctx.fillStyle = soleGrad;
    ctx.fill();

    // Leather/rubber stitched welt border
    ctx.strokeStyle = '#52493F';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Deep tread lugs on forefoot & heel
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#14110F';
    for (let y = -hl * 0.85; y < hl * 0.92; y += hl * 0.14) {
      if (y > hl * 0.15 && y < hl * 0.42) continue; // Arch gap
      ctx.fillRect(-hw * 1.1, y, hw * 2.2, hl * 0.065);
    }
    // Top leather toe-cap rim highlight
    ctx.strokeStyle = 'rgba(190, 165, 130, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -hl * 0.62, hw * 0.6, hl * 0.26, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  };

  drawSingleShoe(
    width * 0.34,
    sweepY + leftOffset,
    -0.14,
    true,
  );
  drawSingleShoe(
    width * 0.66,
    sweepY + rightOffset,
    0.14,
    false,
  );

  ctx.restore();
}

/**
 * Draws soft swirling air currents for the Vortex / Local Gathering effect
 */
export function renderVortexEffect(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  remainingRatio: number, // 1..0
  now: number,
) {
  if (remainingRatio <= 0) return;

  ctx.save();
  ctx.translate(vx, vy);
  ctx.globalAlpha = Math.min(1, remainingRatio * 1.4) * 0.45;

  const spin = now * 0.005;
  for (let arm = 0; arm < 3; arm++) {
    ctx.save();
    ctx.rotate(spin + (arm * Math.PI * 2) / 3);
    ctx.strokeStyle = 'rgba(120, 108, 86, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.08) {
      const a = t * Math.PI * 2.1;
      const rad = 10 + t * 95;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Soft center glow
  const centerGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
  centerGlow.addColorStop(0, 'rgba(255, 248, 220, 0.38)');
  centerGlow.addColorStop(1, 'rgba(255, 248, 220, 0)');
  ctx.fillStyle = centerGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the Flashlight / Spotlight beam dimming the outside canvas while illuminating the focal area
 */
export function renderFlashlightOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lx: number,
  ly: number,
) {
  const innerR = Math.min(width, height) * 0.18;
  const outerR = Math.min(width, height) * 0.38;

  ctx.save();
  const mask = ctx.createRadialGradient(lx, ly, innerR, lx, ly, outerR);
  mask.addColorStop(0, 'rgba(255, 248, 225, 0.08)');
  mask.addColorStop(0.55, 'rgba(18, 16, 12, 0.22)');
  mask.addColorStop(1, 'rgba(14, 12, 9, 0.62)');

  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, width, height);

  // Subtle warm rim glow inside the beam
  const warm = ctx.createRadialGradient(lx, ly, 4, lx, ly, innerR * 1.15);
  warm.addColorStop(0, 'rgba(255, 246, 205, 0.14)');
  warm.addColorStop(1, 'rgba(255, 246, 205, 0)');
  ctx.fillStyle = warm;
  ctx.beginPath();
  ctx.arc(lx, ly, innerR * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
