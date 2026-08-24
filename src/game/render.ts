import type { Difficulty, GameState } from "./engine";
import { BONUS_TTL, COLS, ROWS } from "./engine";

const TAU = Math.PI * 2;

interface Pt {
  x: number;
  y: number;
}

function strokePath(ctx: CanvasRenderingContext2D, pts: Pt[], offsetY: number) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y + offsetY);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + offsetY);
  ctx.stroke();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
  fill: string,
  stroke: string
) {
  let rot = -Math.PI / 2;
  const stepA = Math.PI / spikes;
  ctx.beginPath();
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    rot += stepA;
    ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
    rot += stepA;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.5, outer * 0.16);
  ctx.lineJoin = "round";
  ctx.stroke();
}

export function draw(
  ctx: CanvasRenderingContext2D,
  s: GameState,
  size: number,
  now: number,
  diff: Difficulty
) {
  const cell = size / COLS;

  /* ---- plateau clair ---- */
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#f3f7ea";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#eaf1da";
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const vg = ctx.createRadialGradient(size / 2, size / 2, size * 0.32, size / 2, size / 2, size * 0.78);
  vg.addColorStop(0, "rgba(190,205,160,0)");
  vg.addColorStop(1, "rgba(158,178,122,0.25)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, size, size);

  /* ---- pomme ---- */
  {
    const fx = (s.food.x + 0.5) * cell;
    const fy = (s.food.y + 0.5) * cell;
    const pulse = 1 + Math.sin(now / 210) * 0.07;
    const r = cell * 0.34 * pulse;
    ctx.fillStyle = "rgba(120,140,90,0.32)";
    ctx.beginPath();
    ctx.ellipse(fx, fy + r * 0.95, r * 0.82, r * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#e4572e";
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(fx - r * 0.32, fy - r * 0.35, r * 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#7a5230";
    ctx.lineWidth = Math.max(1.5, cell * 0.07);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(fx, fy - r * 0.85);
    ctx.quadraticCurveTo(fx + r * 0.1, fy - r * 1.3, fx + r * 0.34, fy - r * 1.35);
    ctx.stroke();
    ctx.fillStyle = "#4c9a2a";
    ctx.beginPath();
    ctx.ellipse(fx + r * 0.42, fy - r * 1.12, r * 0.34, r * 0.16, -0.65, 0, TAU);
    ctx.fill();
  }

  /* ---- étoile bonus ---- */
  if (s.bonus) {
    const age = now - s.bonus.born;
    const remain = Math.max(0, 1 - age / BONUS_TTL);
    const bx = (s.bonus.x + 0.5) * cell;
    const by = (s.bonus.y + 0.5) * cell;
    const wob = 1 + Math.sin(now / 130) * 0.09;
    const blink = remain < 0.25 && Math.sin(now / 75) < 0 ? 0.3 : 1;
    ctx.save();
    ctx.globalAlpha = blink;
    drawStar(ctx, bx, by, 5, cell * 0.44 * wob, cell * 0.21 * wob, "#f5a800", "#ffd35c");
    ctx.restore();
    ctx.strokeStyle = "rgba(190,150,20,0.85)";
    ctx.lineWidth = Math.max(2, cell * 0.08);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(bx, by, cell * 0.64, -Math.PI / 2, -Math.PI / 2 + TAU * remain);
    ctx.stroke();
  }

  /* ---- serpent (interpolé) ---- */
  const t = s.status === "playing" ? Math.min(1, Math.max(0, s.acc / diff.interval)) : 1;
  const pts: Pt[] = s.snake.map((p, i) => {
    const q = s.prev[i] ?? p;
    return {
      x: (q.x + (p.x - q.x) * t + 0.5) * cell,
      y: (q.y + (p.y - q.y) * t + 0.5) * cell,
    };
  });

  const dying = s.status === "over";
  const flash = dying && now - s.diedAt < 750 && Math.floor((now - s.diedAt) / 110) % 2 === 0;
  const bodyMain = flash ? "#e0563f" : "#5cb85c";
  const bodyEdge = flash ? "#b93a26" : "#3f9142";
  const w = cell * 0.82;

  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(96,120,70,0.25)";
  ctx.lineWidth = w;
  strokePath(ctx, pts, cell * 0.1);
  ctx.strokeStyle = bodyEdge;
  ctx.lineWidth = w;
  strokePath(ctx, pts, 0);
  ctx.strokeStyle = bodyMain;
  ctx.lineWidth = w * 0.72;
  strokePath(ctx, pts, 0);

  ctx.fillStyle = flash ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.22)";
  for (let i = 2; i < pts.length; i += 2) {
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, w * 0.12, 0, TAU);
    ctx.fill();
  }

  if (pts.length) {
    const hp = pts[0];
    const d = s.dir;
    ctx.fillStyle = flash ? "#b93a26" : "#2f8f46";
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, w * 0.62, 0, TAU);
    ctx.fill();

    if (!dying && now % 2200 < 260) {
      const tx = hp.x + d.x * w * 0.6;
      const ty = hp.y + d.y * w * 0.6;
      const mx = tx + d.x * cell * 0.3;
      const my = ty + d.y * cell * 0.3;
      ctx.strokeStyle = "#e4572e";
      ctx.lineWidth = Math.max(1.5, cell * 0.06);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(mx, my);
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + (d.x * 0.5 - d.y * 0.5) * cell * 0.15, my + (d.y * 0.5 + d.x * 0.5) * cell * 0.15);
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + (d.x * 0.5 + d.y * 0.5) * cell * 0.15, my + (d.y * 0.5 - d.x * 0.5) * cell * 0.15);
      ctx.stroke();
    }

    const exo = w * 0.28;
    const efo = w * 0.2;
    const er = w * 0.17;
    const px = -d.y;
    const py = d.x;
    for (const sgn of [1, -1]) {
      const ex = hp.x + d.x * efo + px * exo * sgn;
      const ey = hp.y + d.y * efo + py * exo * sgn;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#1e2b1a";
      ctx.beginPath();
      ctx.arc(ex + d.x * er * 0.38, ey + d.y * er * 0.38, er * 0.55, 0, TAU);
      ctx.fill();
    }
  }

  /* ---- particules ---- */
  for (const p of s.particles) {
    const a = Math.max(0, 1 - p.life / p.ttl);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * cell, p.y * cell, p.size * cell * (0.5 + a * 0.7), 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  /* ---- textes flottants ---- */
  if (s.floaters.length) {
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.round(cell * 0.62)}px "Space Grotesk", sans-serif`;
    for (const f of s.floaters) {
      const a = Math.max(0, 1 - f.life / f.ttl);
      ctx.globalAlpha = a;
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x * cell, f.y * cell);
    }
    ctx.globalAlpha = 1;
  }

  /* ---- voile de mort ---- */
  if (dying) {
    const k = Math.min(1, (now - s.diedAt) / 500);
    ctx.fillStyle = `rgba(226,72,47,${0.12 * (1 - k)})`;
    ctx.fillRect(0, 0, size, size);
  }
}
