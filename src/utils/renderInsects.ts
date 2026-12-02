import {PathInsect} from '../types/studio';

export function renderPathInsect(
  ctx: CanvasRenderingContext2D,
  insect: PathInsect,
  darkBg = false,
) {
  if (insect.hideOpacity <= 0.03) return;

  const r = insect.size * 0.5;
  ctx.save();
  ctx.globalAlpha *= insect.hideOpacity;
  ctx.translate(insect.x, insect.y);
  ctx.rotate(insect.angle);

  // When tucking into a crack, subtly scale down as they descend
  const tuckScale = 0.65 + 0.35 * insect.hideOpacity;
  ctx.scale(tuckScale, tuckScale);

  const isAerial =
    insect.type === 'bee' ||
    insect.type === 'fly' ||
    insect.type === 'butterfly' ||
    insect.type === 'dragonfly' ||
    insect.type === 'firefly';

  // Soft two-layer naturalistic ambient + contact shadow
  ctx.save();
  ctx.translate(isAerial ? 4.5 : 1.6, isAerial ? 6.5 : 2.3);
  ctx.fillStyle = darkBg
    ? 'rgba(0, 0, 0, 0.42)'
    : isAerial
      ? 'rgba(32, 26, 18, 0.14)'
      : 'rgba(32, 26, 18, 0.22)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    0,
    r * (isAerial ? 0.72 : 0.85),
    r * (isAerial ? 0.44 : 0.52),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  if (!isAerial) {
    ctx.translate(-0.7, -0.9);
    ctx.fillStyle = darkBg ? 'rgba(0, 0, 0, 0.35)' : 'rgba(20, 16, 10, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.62, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  switch (insect.type) {
    case 'ant':
      drawAnt(ctx, r, insect.phase, darkBg);
      break;
    case 'ladybug':
      drawLadybug(ctx, r, insect.phase);
      break;
    case 'bee':
      drawBee(ctx, r, insect.wingPhase);
      break;
    case 'dung_beetle':
      drawDungBeetle(
        ctx,
        r,
        insect.phase,
        darkBg,
        insect.collectedBlueSpecks,
      );
      break;
    case 'fly':
      drawFly(ctx, r, insect.phase, insect.wingPhase);
      break;
    case 'butterfly':
      drawButterfly(ctx, r, insect.wingPhase);
      break;
    case 'dragonfly':
      drawDragonfly(ctx, r, insect.wingPhase);
      break;
    case 'cricket':
      drawCricket(ctx, r, insect.phase, darkBg);
      break;
    case 'mantis':
      drawMantis(ctx, r, insect.phase, darkBg);
      break;
    case 'firefly':
      drawFirefly(ctx, r, insect.phase, insect.wingPhase);
      break;
  }

  ctx.restore();
}

function drawAnt(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  darkBg: boolean,
) {
  const chitinDark = '#111111';
  const chitinMid = darkBg ? '#3F3F46' : '#27272A';
  const chitinRim = darkBg ? 'rgba(214, 211, 209, 0.45)' : 'rgba(255, 252, 245, 0.38)';
  const legStroke = darkBg ? '#D6D3D1' : '#18181B';

  ctx.strokeStyle = legStroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const legBases = [-0.12, 0.06, 0.24];
  const legSpans = [
    [-0.28, -0.58],
    [-0.02, -0.05],
    [0.24, 0.46],
  ];

  for (let i = 0; i < 3; i++) {
    const xb = legBases[i] * r;
    const [fOff, tOff] = legSpans[i];
    for (const side of [-1, 1]) {
      const gait = Math.sin(
        phase + (i % 2 === 0 ? 0 : Math.PI) + (side === 1 ? Math.PI : 0),
      );
      const kneeX = xb + fOff * r + gait * r * 0.12;
      const kneeY = side * r * 0.44;
      const ankleX = xb + tOff * r + gait * r * 0.18;
      const ankleY = side * r * 0.78;
      const clawX = ankleX + (i === 0 ? -0.08 : 0.08) * r;
      const clawY = side * r * 0.87;

      ctx.lineWidth = Math.max(1.2, r * 0.085);
      ctx.beginPath();
      ctx.moveTo(xb, side * r * 0.08);
      ctx.lineTo(kneeX, kneeY);
      ctx.stroke();

      ctx.lineWidth = Math.max(0.9, r * 0.058);
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.lineTo(clawX, clawY);
      ctx.stroke();
    }
  }

  const antWave = Math.sin(phase * 1.45) * 0.07;
  ctx.strokeStyle = legStroke;
  ctx.lineWidth = Math.max(0.95, r * 0.062);
  for (const side of [-1, 1]) {
    const elbowX = r * 0.78;
    const elbowY = side * (r * 0.25 + antWave * r);
    ctx.beginPath();
    ctx.moveTo(r * 0.56, side * r * 0.07);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(r * 1.04, side * (r * 0.16 + antWave * r * 1.2));
    ctx.stroke();

    ctx.lineWidth = Math.max(0.9, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(r * 0.62, side * r * 0.06);
    ctx.quadraticCurveTo(r * 0.74, side * r * 0.04, r * 0.76, side * r * 0.01);
    ctx.stroke();
  }

  const gasterGrad = ctx.createRadialGradient(
    -r * 0.52,
    -r * 0.1,
    r * 0.03,
    -r * 0.48,
    0,
    r * 0.4,
  );
  gasterGrad.addColorStop(0, chitinMid);
  gasterGrad.addColorStop(0.45, chitinDark);
  gasterGrad.addColorStop(1, '#050505');

  ctx.fillStyle = gasterGrad;
  ctx.strokeStyle = chitinRim;
  ctx.lineWidth = Math.max(0.65, r * 0.04);
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, 0);
  ctx.bezierCurveTo(-r * 0.26, -r * 0.3, -r * 0.74, -r * 0.32, -r * 0.88, 0);
  ctx.bezierCurveTo(-r * 0.74, r * 0.32, -r * 0.26, r * 0.3, -r * 0.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = Math.max(0.6, r * 0.035);
  for (const gx of [-0.42, -0.58]) {
    ctx.beginPath();
    ctx.arc(gx * r + r * 0.12, 0, r * 0.21, Math.PI * 0.72, Math.PI * 1.28);
    ctx.stroke();
  }

  ctx.fillStyle = chitinDark;
  ctx.beginPath();
  ctx.ellipse(-r * 0.14, 0, r * 0.07, r * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  const thoraxGrad = ctx.createRadialGradient(r * 0.04, -r * 0.06, r * 0.02, r * 0.08, 0, r * 0.24);
  thoraxGrad.addColorStop(0, chitinMid);
  thoraxGrad.addColorStop(1, chitinDark);
  ctx.fillStyle = thoraxGrad;
  ctx.strokeStyle = chitinRim;
  ctx.lineWidth = Math.max(0.6, r * 0.035);
  ctx.beginPath();
  ctx.ellipse(r * 0.09, 0, r * 0.22, r * 0.135, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const headGrad = ctx.createRadialGradient(r * 0.42, -r * 0.06, r * 0.02, r * 0.45, 0, r * 0.23);
  headGrad.addColorStop(0, chitinMid);
  headGrad.addColorStop(1, chitinDark);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(r * 0.45, 0, r * 0.2, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.47, side * r * 0.13, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.52, -r * 0.1, r * 0.17, r * 0.055, -0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawLadybug(ctx: CanvasRenderingContext2D, r: number, phase: number) {
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = Math.max(1.0, r * 0.072);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const x = (-0.26 + i * 0.24) * r;
    for (const side of [-1, 1]) {
      const swing = Math.sin(phase + i * 2 + (side > 0 ? Math.PI : 0)) * r * 0.11;
      ctx.beginPath();
      ctx.moveTo(x, side * r * 0.34);
      ctx.lineTo(x + r * 0.04, side * r * 0.56);
      ctx.lineTo(x + swing + (i - 1) * r * 0.08, side * r * 0.72);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#18181B';
  ctx.beginPath();
  ctx.ellipse(r * 0.38, 0, r * 0.24, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EDE8D8';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(r * 0.38, side * r * 0.2, r * 0.085, r * 0.055, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.arc(r * 0.56, 0, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = Math.max(0.8, r * 0.05);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.62, side * r * 0.07);
    ctx.quadraticCurveTo(r * 0.72, side * r * 0.15, r * 0.78, side * r * 0.19);
    ctx.stroke();
  }

  const shellGrad = ctx.createRadialGradient(
    -r * 0.05,
    -r * 0.2,
    r * 0.06,
    -r * 0.1,
    0,
    r * 0.65,
  );
  shellGrad.addColorStop(0, '#F05252');
  shellGrad.addColorStop(0.35, '#D92626');
  shellGrad.addColorStop(0.82, '#991B1B');
  shellGrad.addColorStop(1, '#5B0F0F');

  ctx.fillStyle = shellGrad;
  ctx.strokeStyle = '#3F0A0A';
  ctx.lineWidth = Math.max(0.75, r * 0.045);
  ctx.beginPath();
  ctx.ellipse(-r * 0.08, 0, r * 0.56, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(24, 24, 27, 0.85)';
  ctx.lineWidth = Math.max(0.85, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(-r * 0.63, 0);
  ctx.lineTo(r * 0.3, 0);
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.moveTo(r * 0.31, -r * 0.07);
  ctx.lineTo(r * 0.2, 0);
  ctx.lineTo(r * 0.31, r * 0.07);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#141414';
  const spots: [number, number, number, number][] = [
    [0.17, 0, 0.085, 0.075],
    [0.01, -0.24, 0.095, 0.085],
    [0.01, 0.24, 0.095, 0.085],
    [-0.27, -0.27, 0.09, 0.08],
    [-0.27, 0.27, 0.09, 0.08],
    [-0.44, -0.13, 0.075, 0.068],
    [-0.44, 0.13, 0.075, 0.068],
  ];
  for (const [sx, sy, rx, ry] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx * r, sy * r, rx * r, ry * r, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 248, 240, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.05, -r * 0.24, r * 0.24, r * 0.065, -0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawBee(ctx: CanvasRenderingContext2D, r: number, wingPhase: number) {
  ctx.strokeStyle = '#271E16';
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.lineWidth = Math.max(1.2, r * 0.085);
    ctx.beginPath();
    ctx.moveTo(0, side * r * 0.18);
    ctx.lineTo(-r * 0.26, side * r * 0.44);
    ctx.stroke();

    ctx.lineWidth = Math.max(0.85, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, side * r * 0.44);
    ctx.lineTo(-r * 0.48, side * r * 0.38);
    ctx.stroke();
  }

  ctx.fillStyle = '#1C140D';
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, -r * 0.035);
  ctx.lineTo(-r * 0.88, 0);
  ctx.lineTo(-r * 0.72, r * 0.035);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-r * 0.05, -r * 0.34, -r * 0.56, -r * 0.32, -r * 0.75, 0);
  ctx.bezierCurveTo(-r * 0.56, r * 0.32, -r * 0.05, r * 0.34, 0, 0);
  ctx.closePath();

  const abdGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.1, r * 0.04, -r * 0.32, 0, r * 0.45);
  abdGrad.addColorStop(0, '#FDE047');
  abdGrad.addColorStop(0.5, '#F2C400');
  abdGrad.addColorStop(1, '#A16207');
  ctx.fillStyle = abdGrad;
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = '#1E160E';
  for (const [bx, bw] of [
    [-0.64, 0.13],
    [-0.43, 0.11],
    [-0.22, 0.1],
    [-0.04, 0.07],
  ]) {
    ctx.fillRect(bx * r, -r * 0.4, bw * r, r * 0.8);
  }

  const shade = ctx.createLinearGradient(0, -r * 0.3, 0, r * 0.3);
  shade.addColorStop(0, 'rgba(255,255,255,0.12)');
  shade.addColorStop(0.6, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = shade;
  ctx.fillRect(-r * 0.8, -r * 0.4, r * 0.9, r * 0.8);
  ctx.restore();

  ctx.strokeStyle = '#3F2B14';
  ctx.lineWidth = Math.max(0.7, r * 0.042);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-r * 0.05, -r * 0.34, -r * 0.56, -r * 0.32, -r * 0.75, 0);
  ctx.bezierCurveTo(-r * 0.56, r * 0.32, -r * 0.05, r * 0.34, 0, 0);
  ctx.stroke();

  const thoraxGrad = ctx.createRadialGradient(r * 0.16, -r * 0.07, r * 0.03, r * 0.18, 0, r * 0.27);
  thoraxGrad.addColorStop(0, '#D99B38');
  thoraxGrad.addColorStop(0.55, '#784818');
  thoraxGrad.addColorStop(1, '#2B1B0D');
  ctx.fillStyle = thoraxGrad;
  ctx.beginPath();
  ctx.ellipse(r * 0.18, 0, r * 0.24, r * 0.23, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(245, 200, 100, 0.45)';
  ctx.lineWidth = Math.max(0.6, r * 0.038);
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
    ctx.beginPath();
    ctx.moveTo(r * 0.18 + Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18);
    ctx.lineTo(r * 0.18 + Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.26);
    ctx.stroke();
  }

  ctx.fillStyle = '#1A140F';
  ctx.beginPath();
  ctx.ellipse(r * 0.44, 0, r * 0.14, r * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2E231B';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(r * 0.45, side * r * 0.13, r * 0.09, r * 0.06, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#1A140F';
  ctx.lineWidth = Math.max(0.85, r * 0.05);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.54, side * r * 0.07);
    ctx.lineTo(r * 0.68, side * r * 0.2);
    ctx.lineTo(r * 0.82, side * r * 0.15);
    ctx.stroke();
  }

  const beat = Math.sin(wingPhase * 2.5) * 0.32;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(r * 0.1, side * r * 0.1);
    ctx.rotate(side * (0.95 + beat * 0.9));
    ctx.fillStyle = 'rgba(248, 250, 252, 0.48)';
    ctx.strokeStyle = 'rgba(100, 90, 75, 0.55)';
    ctx.lineWidth = Math.max(0.7, r * 0.036);
    ctx.beginPath();
    ctx.ellipse(-r * 0.14, side * r * 0.22, r * 0.34, r * 0.13, side * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(r * 0.2, side * r * 0.11);
    ctx.rotate(side * (0.64 + beat));
    ctx.fillStyle = 'rgba(255, 253, 245, 0.58)';
    ctx.strokeStyle = 'rgba(82, 72, 58, 0.68)';
    ctx.lineWidth = Math.max(0.8, r * 0.042);
    ctx.beginPath();
    ctx.ellipse(-r * 0.16, side * r * 0.34, r * 0.48, r * 0.175, side * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(92, 78, 60, 0.48)';
    ctx.lineWidth = Math.max(0.6, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(0, side * r * 0.04);
    ctx.lineTo(-r * 0.36, side * r * 0.44);
    ctx.moveTo(-r * 0.1, side * r * 0.18);
    ctx.lineTo(-r * 0.04, side * r * 0.46);
    ctx.moveTo(-r * 0.2, side * r * 0.28);
    ctx.lineTo(-r * 0.46, side * r * 0.34);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDungBeetle(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  darkBg: boolean,
  collectedBlueSpecks = 0,
) {
  const extraSize = Math.min(0.22, collectedBlueSpecks * 0.035);
  const ballR = r * (0.37 + extraSize);
  const ballX = r * (0.94 + extraSize * 0.5);

  ctx.save();
  ctx.translate(ballX, 0);
  const ballGrad = ctx.createRadialGradient(-ballR * 0.28, -ballR * 0.28, ballR * 0.08, 0, 0, ballR);
  ballGrad.addColorStop(0, '#A68863');
  ballGrad.addColorStop(0.55, '#6F5539');
  ballGrad.addColorStop(1, '#3E2D1C');
  ctx.fillStyle = ballGrad;
  ctx.strokeStyle = '#2A1D12';
  ctx.lineWidth = Math.max(0.8, r * 0.045);
  ctx.beginPath();
  ctx.arc(0, 0, ballR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.rotate(phase * 0.72);
  ctx.fillStyle = 'rgba(42, 28, 16, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-ballR * 0.22, -ballR * 0.14, ballR * 0.32, ballR * 0.16, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ballR * 0.26, ballR * 0.28, ballR * 0.18, 0, Math.PI * 2);
  ctx.fill();

  const speckCount = Math.min(6, collectedBlueSpecks);
  for (let s = 0; s < speckCount; s++) {
    const sa = (Math.PI * 2 * s) / Math.max(1, speckCount) + 0.4;
    const sr = ballR * 0.48;
    ctx.fillStyle = s % 2 === 0 ? '#1E6FD9' : '#60A5FA';
    ctx.beginPath();
    ctx.arc(Math.cos(sa) * sr, Math.sin(sa) * sr, Math.max(1.4, ballR * 0.18), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = darkBg ? '#86EFAC' : '#123A1C';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const x = (-0.28 + i * 0.26) * r;
    for (const side of [-1, 1]) {
      const swing = Math.sin(phase + i * 1.8 + (side > 0 ? Math.PI : 0)) * r * 0.14;
      ctx.lineWidth = Math.max(1.4, r * 0.11);
      ctx.beginPath();
      ctx.moveTo(x, side * r * 0.36);
      ctx.lineTo(x + r * 0.08, side * r * 0.64);
      ctx.stroke();

      ctx.lineWidth = Math.max(1.0, r * 0.075);
      ctx.beginPath();
      ctx.moveTo(x + r * 0.08, side * r * 0.64);
      ctx.lineTo(x + r * 0.22 + swing, side * r * 0.82);
      ctx.stroke();

      if (i === 2) {
        ctx.beginPath();
        ctx.moveTo(x + r * 0.14 + swing * 0.5, side * r * 0.72);
        ctx.lineTo(x + r * 0.24 + swing * 0.5, side * r * 0.69);
        ctx.stroke();
      }
    }
  }

  const headGrad = ctx.createRadialGradient(r * 0.36, -r * 0.08, r * 0.03, r * 0.38, 0, r * 0.34);
  headGrad.addColorStop(0, '#4CAF50');
  headGrad.addColorStop(0.55, '#1B5E20');
  headGrad.addColorStop(1, '#0D3312');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#09240C';
  ctx.lineWidth = Math.max(0.85, r * 0.05);
  ctx.beginPath();
  ctx.ellipse(r * 0.34, 0, r * 0.24, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#14451B';
  ctx.beginPath();
  ctx.arc(r * 0.56, 0, r * 0.16, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.58, -r * 0.06);
  ctx.lineTo(r * 0.76, 0);
  ctx.lineTo(r * 0.58, r * 0.06);
  ctx.closePath();
  ctx.fill();

  const shellGrad = ctx.createRadialGradient(-r * 0.14, -r * 0.22, r * 0.05, -r * 0.12, 0, r * 0.62);
  shellGrad.addColorStop(0, '#A7F3D0');
  shellGrad.addColorStop(0.24, '#43A047');
  shellGrad.addColorStop(0.58, '#2E7D32');
  shellGrad.addColorStop(1, '#103D16');

  ctx.fillStyle = shellGrad;
  ctx.strokeStyle = '#0A290E';
  ctx.lineWidth = Math.max(0.9, r * 0.055);
  ctx.beginPath();
  ctx.ellipse(-r * 0.12, 0, r * 0.52, r * 0.51, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(10, 41, 14, 0.8)';
  ctx.lineWidth = Math.max(0.8, r * 0.048);
  ctx.beginPath();
  ctx.moveTo(-r * 0.63, 0);
  ctx.lineTo(r * 0.22, 0);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(10, 41, 14, 0.28)';
  ctx.lineWidth = Math.max(0.6, r * 0.03);
  for (const side of [-1, 1]) {
    for (const frac of [0.22, 0.44]) {
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, side * r * frac * 0.35, r * 0.38, r * frac * 0.55, 0, side > 0 ? 0.15 : Math.PI + 0.15, side > 0 ? Math.PI - 0.15 : Math.PI * 2 - 0.15);
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.08, -r * 0.24, r * 0.22, r * 0.075, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

function drawFly(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  wingPhase: number,
) {
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = Math.max(0.85, r * 0.06);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const x = (-0.16 + i * 0.18) * r;
    for (const side of [-1, 1]) {
      const jitter = Math.sin(phase * 1.5 + i) * r * 0.055;
      ctx.beginPath();
      ctx.moveTo(x, side * r * 0.16);
      ctx.lineTo(x + r * 0.05, side * r * 0.42);
      ctx.lineTo(x + jitter + (i - 1) * r * 0.12, side * r * 0.64);
      ctx.stroke();
    }
  }

  const abdGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.1, r * 0.04, -r * 0.34, 0, r * 0.4);
  abdGrad.addColorStop(0, '#60A5FA');
  abdGrad.addColorStop(0.45, '#1E6FD9');
  abdGrad.addColorStop(1, '#123A78');

  ctx.fillStyle = abdGrad;
  ctx.strokeStyle = '#0B244D';
  ctx.lineWidth = Math.max(0.8, r * 0.05);
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, 0, r * 0.38, r * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(11, 36, 77, 0.45)';
  ctx.lineWidth = Math.max(0.65, r * 0.035);
  for (const ax of [-0.24, -0.42, -0.56]) {
    ctx.beginPath();
    ctx.moveTo(ax * r, -r * 0.22);
    ctx.quadraticCurveTo((ax - 0.04) * r, 0, ax * r, r * 0.22);
    ctx.stroke();
  }

  const thoraxGrad = ctx.createRadialGradient(r * 0.08, -r * 0.07, r * 0.03, r * 0.08, 0, r * 0.28);
  thoraxGrad.addColorStop(0, '#3B82F6');
  thoraxGrad.addColorStop(0.6, '#1854A8');
  thoraxGrad.addColorStop(1, '#0F336B');
  ctx.fillStyle = thoraxGrad;
  ctx.strokeStyle = '#0B244D';
  ctx.lineWidth = Math.max(0.75, r * 0.045);
  ctx.beginPath();
  ctx.ellipse(r * 0.08, 0, r * 0.25, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.lineWidth = Math.max(0.6, r * 0.035);
  for (const sy of [-0.07, 0.07]) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, sy * r);
    ctx.lineTo(r * 0.24, sy * r);
    ctx.stroke();
  }

  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(r * 0.39, 0, r * 0.17, 0, Math.PI * 2);
  ctx.fill();

  for (const side of [-1, 1]) {
    const eyeGrad = ctx.createRadialGradient(
      r * 0.45,
      side * r * 0.12,
      r * 0.02,
      r * 0.43,
      side * r * 0.15,
      r * 0.18,
    );
    eyeGrad.addColorStop(0, '#FB7185');
    eyeGrad.addColorStop(0.45, '#BE123C');
    eyeGrad.addColorStop(1, '#4C0519');
    ctx.fillStyle = eyeGrad;
    ctx.strokeStyle = '#27030D';
    ctx.lineWidth = Math.max(0.6, r * 0.035);
    ctx.beginPath();
    ctx.ellipse(r * 0.43, side * r * 0.15, r * 0.155, r * 0.135, side * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const beat = Math.sin(wingPhase * 2.8) * 0.3;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(r * 0.06, side * r * 0.1);
    ctx.rotate(side * (0.62 + beat));
    ctx.fillStyle = 'rgba(241, 248, 255, 0.56)';
    ctx.strokeStyle = 'rgba(30, 84, 160, 0.65)';
    ctx.lineWidth = Math.max(0.85, r * 0.045);
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, side * r * 0.27, r * 0.52, r * 0.195, side * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    ctx.lineWidth = Math.max(0.55, r * 0.03);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.55, side * r * 0.34);
    ctx.moveTo(-r * 0.1, side * r * 0.12);
    ctx.lineTo(-r * 0.34, side * r * 0.4);
    ctx.stroke();
    ctx.restore();
  }
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  r: number,
  wingPhase: number,
) {
  const flap = 0.64 + Math.sin(wingPhase * 0.45) * 0.34;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side * flap);

    // Hindwing
    const hwGrad = ctx.createRadialGradient(-r * 0.25, r * 0.36, r * 0.06, -r * 0.24, r * 0.42, r * 0.56);
    hwGrad.addColorStop(0, '#FDBA74');
    hwGrad.addColorStop(0.55, '#EA580C');
    hwGrad.addColorStop(0.88, '#9A3412');
    hwGrad.addColorStop(1, '#1C1917');
    ctx.fillStyle = hwGrad;
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = Math.max(0.8, r * 0.048);
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, r * 0.08);
    ctx.bezierCurveTo(-r * 0.58, r * 0.22, -r * 0.72, r * 0.68, -r * 0.24, r * 0.76);
    ctx.bezierCurveTo(r * 0.08, r * 0.78, r * 0.14, r * 0.4, -r * 0.08, r * 0.08);
    ctx.fill();
    ctx.stroke();

    // Forewing
    const fwGrad = ctx.createRadialGradient(r * 0.08, r * 0.46, r * 0.08, r * 0.04, r * 0.55, r * 0.78);
    fwGrad.addColorStop(0, '#FDBA74');
    fwGrad.addColorStop(0.45, '#EA580C');
    fwGrad.addColorStop(0.85, '#9A3412');
    fwGrad.addColorStop(1, '#1C1917');
    ctx.fillStyle = fwGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.16, r * 0.08);
    ctx.bezierCurveTo(r * 0.62, r * 0.42, r * 0.46, r * 1.02, -r * 0.08, r * 0.96);
    ctx.bezierCurveTo(-r * 0.36, r * 0.92, -r * 0.26, r * 0.36, r * 0.16, r * 0.08);
    ctx.fill();
    ctx.stroke();

    // Wing veins
    ctx.strokeStyle = 'rgba(24, 18, 14, 0.72)';
    ctx.lineWidth = Math.max(0.65, r * 0.036);
    ctx.beginPath();
    ctx.moveTo(r * 0.12, r * 0.14);
    ctx.lineTo(r * 0.28, r * 0.72);
    ctx.moveTo(r * 0.06, r * 0.22);
    ctx.lineTo(r * 0.02, r * 0.88);
    ctx.moveTo(-r * 0.02, r * 0.22);
    ctx.lineTo(-r * 0.18, r * 0.74);
    ctx.stroke();

    // Delicate white margin dots along outer edge
    ctx.fillStyle = 'rgba(255, 248, 235, 0.85)';
    for (const [dx, dy] of [
      [0.34, 0.72],
      [0.16, 0.88],
      [-0.06, 0.9],
    ]) {
      ctx.beginPath();
      ctx.arc(dx * r, dy * r, Math.max(0.8, r * 0.036), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Slender dark body + head
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, 0, r * 0.42, r * 0.095, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.2, 0, r * 0.18, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.4, 0, r * 0.105, 0, Math.PI * 2);
  ctx.fill();

  // Clubbed antennae
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = Math.max(0.7, r * 0.04);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.46, side * r * 0.04);
    ctx.quadraticCurveTo(r * 0.66, side * r * 0.14, r * 0.82, side * r * 0.26);
    ctx.stroke();
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(r * 0.83, side * r * 0.26, Math.max(1.0, r * 0.048), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDragonfly(
  ctx: CanvasRenderingContext2D,
  r: number,
  wingPhase: number,
) {
  // Long segmented iridescent purple abdomen
  const tailGrad = ctx.createLinearGradient(-r * 1.12, 0, r * 0.05, 0);
  tailGrad.addColorStop(0, '#581C87');
  tailGrad.addColorStop(0.5, '#7E22CE');
  tailGrad.addColorStop(1, '#A855F7');
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = '#2E1065';
  ctx.lineWidth = Math.max(0.7, r * 0.04);
  ctx.beginPath();
  ctx.ellipse(-r * 0.56, 0, r * 0.58, r * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Segment rings along tail
  ctx.strokeStyle = 'rgba(243, 232, 255, 0.38)';
  ctx.lineWidth = Math.max(0.55, r * 0.03);
  for (let i = 0; i < 5; i++) {
    const sx = (-0.92 + i * 0.18) * r;
    ctx.beginPath();
    ctx.moveTo(sx, -r * 0.075);
    ctx.lineTo(sx, r * 0.075);
    ctx.stroke();
  }

  // Sculpted metallic thorax
  const thGrad = ctx.createRadialGradient(r * 0.14, -r * 0.05, r * 0.02, r * 0.14, 0, r * 0.22);
  thGrad.addColorStop(0, '#C084FC');
  thGrad.addColorStop(0.6, '#6B21A8');
  thGrad.addColorStop(1, '#3B0764');
  ctx.fillStyle = thGrad;
  ctx.beginPath();
  ctx.ellipse(r * 0.14, 0, r * 0.21, r * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Compound wrap-around eyes
  ctx.fillStyle = '#3B0764';
  ctx.beginPath();
  ctx.arc(r * 0.4, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#9333EA';
    ctx.beginPath();
    ctx.ellipse(r * 0.42, side * r * 0.11, r * 0.11, r * 0.095, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double pair of slender iridescent wings
  const beat = Math.sin(wingPhase * 2.4) * 0.22;
  for (const side of [-1, 1]) {
    for (const [wx, rotBase, lenScale] of [
      [0.06, 1.18, 0.72],
      [0.18, 0.96, 0.82],
    ]) {
      ctx.save();
      ctx.translate(r * wx, side * r * 0.08);
      ctx.rotate(side * (rotBase + beat * (wx > 0.1 ? 1 : -0.8)));
      ctx.fillStyle = 'rgba(245, 240, 255, 0.46)';
      ctx.strokeStyle = 'rgba(107, 33, 168, 0.55)';
      ctx.lineWidth = Math.max(0.65, r * 0.036);
      ctx.beginPath();
      ctx.ellipse(-r * 0.05, side * r * lenScale * 0.55, r * 0.135, r * lenScale * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Delicate central vein + dark pterostigma spot near tip
      ctx.strokeStyle = 'rgba(88, 28, 135, 0.42)';
      ctx.lineWidth = Math.max(0.5, r * 0.025);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.06, side * r * lenScale * 1.12);
      ctx.stroke();

      ctx.fillStyle = 'rgba(88, 28, 135, 0.7)';
      ctx.fillRect(-r * 0.06, side * r * lenScale * 0.92, r * 0.05, side * r * 0.08);
      ctx.restore();
    }
  }
}

function drawCricket(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  darkBg: boolean,
) {
  const legColor = darkBg ? '#FDE68A' : '#451A03';
  ctx.strokeStyle = legColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Fore & mid walking legs
  for (let i = 0; i < 2; i++) {
    const xb = (0.14 - i * 0.22) * r;
    for (const side of [-1, 1]) {
      const swing = Math.sin(phase + i * Math.PI + (side > 0 ? Math.PI : 0)) * r * 0.1;
      ctx.lineWidth = Math.max(1.0, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(xb, side * r * 0.18);
      ctx.lineTo(xb + r * 0.08, side * r * 0.44);
      ctx.lineTo(xb + r * 0.16 + swing, side * r * 0.6);
      ctx.stroke();
    }
  }

  // Long powerful jumping hind legs
  for (const side of [-1, 1]) {
    const kick = Math.sin(phase * 0.7) * r * 0.08;
    ctx.lineWidth = Math.max(1.8, r * 0.13);
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, side * r * 0.2);
    ctx.lineTo(-r * 0.56, side * r * 0.62);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.0, r * 0.065);
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, side * r * 0.62);
    ctx.lineTo(-r * 0.84 + kick, side * r * 0.28);
    ctx.stroke();
  }

  // Cerci (rear sensory filaments)
  ctx.lineWidth = Math.max(0.7, r * 0.04);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.68, side * r * 0.07);
    ctx.lineTo(-r * 0.94, side * r * 0.2);
    ctx.stroke();
  }

  // Brown folded tegmina wings / abdomen
  const bodyGrad = ctx.createRadialGradient(-r * 0.18, -r * 0.12, r * 0.05, -r * 0.18, 0, r * 0.55);
  bodyGrad.addColorStop(0, '#B45309');
  bodyGrad.addColorStop(0.55, '#854D0E');
  bodyGrad.addColorStop(1, '#451A03');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#291002';
  ctx.lineWidth = Math.max(0.8, r * 0.048);
  ctx.beginPath();
  ctx.ellipse(-r * 0.22, 0, r * 0.48, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wing texture cross-vein
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.22)';
  ctx.lineWidth = Math.max(0.6, r * 0.032);
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, 0);
  ctx.lineTo(r * 0.16, 0);
  ctx.stroke();

  // Pronotum shield
  ctx.fillStyle = '#713F12';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, 0, r * 0.18, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + long sweeping antennae
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.ellipse(r * 0.42, 0, r * 0.15, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = legColor;
  ctx.lineWidth = Math.max(0.75, r * 0.042);
  const antSway = Math.sin(phase * 0.8) * 0.08;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.5, side * r * 0.08);
    ctx.quadraticCurveTo(
      r * 0.82,
      side * (r * 0.28 + antSway * r),
      r * 1.12,
      side * (r * 0.48 + antSway * r),
    );
    ctx.stroke();
  }
}

function drawMantis(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  darkBg: boolean,
) {
  const legStroke = darkBg ? '#F9A8D4' : '#831843';
  ctx.strokeStyle = legStroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Mid & hind slender walking legs
  for (let i = 0; i < 2; i++) {
    const xb = (-0.06 - i * 0.24) * r;
    for (const side of [-1, 1]) {
      const step = Math.sin(phase + i * 2.1 + (side > 0 ? Math.PI : 0)) * r * 0.1;
      ctx.lineWidth = Math.max(0.95, r * 0.065);
      ctx.beginPath();
      ctx.moveTo(xb, side * r * 0.12);
      ctx.lineTo(xb - r * 0.12, side * r * 0.48);
      ctx.lineTo(xb - r * 0.24 + step, side * r * 0.74);
      ctx.stroke();
    }
  }

  // Folded raptorial forelegs poised ahead
  for (const side of [-1, 1]) {
    const reach = Math.sin(phase * 0.6) * r * 0.05;
    ctx.lineWidth = Math.max(1.3, r * 0.095);
    ctx.beginPath();
    ctx.moveTo(r * 0.36, side * r * 0.08);
    ctx.lineTo(r * 0.62, side * r * 0.3);
    ctx.lineTo(r * 0.84 + reach, side * r * 0.14);
    ctx.stroke();
  }

  // Orchid-pink petal wing covers / abdomen
  const wingGrad = ctx.createRadialGradient(-r * 0.24, -r * 0.1, r * 0.05, -r * 0.26, 0, r * 0.56);
  wingGrad.addColorStop(0, '#F9A8D4');
  wingGrad.addColorStop(0.5, '#DB2777');
  wingGrad.addColorStop(1, '#831843');
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = '#500724';
  ctx.lineWidth = Math.max(0.8, r * 0.045);
  ctx.beginPath();
  ctx.ellipse(-r * 0.26, 0, r * 0.5, r * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Elongated prothorax neck
  ctx.fillStyle = '#BE185D';
  ctx.beginPath();
  ctx.ellipse(r * 0.28, 0, r * 0.28, r * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Characteristic triangular mantis head + side eyes
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.moveTo(r * 0.64, 0);
  ctx.lineTo(r * 0.48, -r * 0.19);
  ctx.lineTo(r * 0.48, r * 0.19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#500724';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.5, side * r * 0.18, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine antennae
  ctx.strokeStyle = legStroke;
  ctx.lineWidth = Math.max(0.65, r * 0.036);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.6, side * r * 0.05);
    ctx.lineTo(r * 0.88, side * r * 0.2);
    ctx.stroke();
  }
}

function drawFirefly(
  ctx: CanvasRenderingContext2D,
  r: number,
  phase: number,
  wingPhase: number,
) {
  const glowPulse = 0.55 + Math.sin(phase * 1.45) * 0.45;

  // Soft bioluminescent lantern aura at tail tip
  const lanternGlow = ctx.createRadialGradient(-r * 0.62, 0, r * 0.06, -r * 0.62, 0, r * 0.72);
  lanternGlow.addColorStop(0, `rgba(217, 249, 157, ${0.72 * glowPulse})`);
  lanternGlow.addColorStop(0.45, `rgba(163, 230, 53, ${0.32 * glowPulse})`);
  lanternGlow.addColorStop(1, 'rgba(163, 230, 53, 0)');
  ctx.fillStyle = lanternGlow;
  ctx.beginPath();
  ctx.arc(-r * 0.62, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // Translucent fluttering inner wings
  const beat = Math.sin(wingPhase * 2.2) * 0.25;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(r * 0.12, side * r * 0.1);
    ctx.rotate(side * (0.52 + beat));
    ctx.fillStyle = 'rgba(204, 251, 241, 0.44)';
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.6)';
    ctx.lineWidth = Math.max(0.7, r * 0.04);
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, side * r * 0.18, r * 0.44, r * 0.14, side * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Glowing lantern tip on abdomen
  ctx.fillStyle = glowPulse > 0.5 ? '#D9F99D' : '#A3E635';
  ctx.beginPath();
  ctx.ellipse(-r * 0.56, 0, r * 0.22, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep teal-slate elytra wing covers
  const shellGrad = ctx.createRadialGradient(-r * 0.12, -r * 0.1, r * 0.04, -r * 0.12, 0, r * 0.52);
  shellGrad.addColorStop(0, '#2DD4BF');
  shellGrad.addColorStop(0.45, '#0D9488');
  shellGrad.addColorStop(1, '#115E59');
  ctx.fillStyle = shellGrad;
  ctx.strokeStyle = '#042F2E';
  ctx.lineWidth = Math.max(0.8, r * 0.048);
  ctx.beginPath();
  ctx.ellipse(-r * 0.14, 0, r * 0.44, r * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center wing seam
  ctx.strokeStyle = 'rgba(4, 47, 46, 0.7)';
  ctx.lineWidth = Math.max(0.7, r * 0.038);
  ctx.beginPath();
  ctx.moveTo(-r * 0.56, 0);
  ctx.lineTo(r * 0.28, 0);
  ctx.stroke();

  // Pronotum shield with warm amber-rose accent
  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.ellipse(r * 0.34, 0, r * 0.18, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(r * 0.36, 0, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Delicate antennae
  ctx.strokeStyle = '#042F2E';
  ctx.lineWidth = Math.max(0.75, r * 0.042);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.48, side * r * 0.07);
    ctx.quadraticCurveTo(r * 0.65, side * r * 0.16, r * 0.78, side * r * 0.2);
    ctx.stroke();
  }
}
