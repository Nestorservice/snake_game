export type Vec = { x: number; y: number };
export type Status = "ready" | "playing" | "paused" | "over";
export type Cause = "mur" | "soi" | null;

export interface Difficulty {
  id: string;
  label: string;
  interval: number;
  mult: number;
  blurb: string;
}

export const DIFFICULTIES: Difficulty[] = [
  { id: "facile", label: "Facile", interval: 168, mult: 1, blurb: "Balade de santé" },
  { id: "normal", label: "Normal", interval: 118, mult: 2, blurb: "Le rythme classique" },
  { id: "difficile", label: "Difficile", interval: 84, mult: 3, blurb: "Ça commence à piquer" },
  { id: "expert", label: "Expert", interval: 58, mult: 4, blurb: "Réflexes d'acier exigés" },
];

export const COLS = 21;
export const ROWS = 21;
export const START_LENGTH = 3;
export const BONUS_EVERY = 5;
export const BONUS_TTL = 6500;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
  size: number;
  color: string;
}

export interface Floater {
  x: number;
  y: number;
  text: string;
  life: number;
  ttl: number;
  color: string;
}

export interface Bonus {
  x: number;
  y: number;
  born: number;
}

export interface GameState {
  snake: Vec[];
  prev: Vec[];
  dir: Vec;
  queue: Vec[];
  food: Vec;
  bonus: Bonus | null;
  eaten: number;
  score: number;
  status: Status;
  cause: Cause;
  diedAt: number;
  acc: number;
  particles: Particle[];
  floaters: Floater[];
}

export function createGame(): GameState {
  const cx = Math.floor(COLS / 2);
  const cy = Math.floor(ROWS / 2);
  const snake: Vec[] = [
    { x: cx, y: cy },
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy },
  ];
  const s: GameState = {
    snake,
    prev: snake.map((p) => ({ ...p })),
    dir: { x: 1, y: 0 },
    queue: [],
    food: { x: cx + 5, y: cy },
    bonus: null,
    eaten: 0,
    score: 0,
    status: "ready",
    cause: null,
    diedAt: 0,
    acc: 0,
    particles: [],
    floaters: [],
  };
  s.food = randomFreeCell(s);
  return s;
}

export function randomFreeCell(s: GameState): Vec {
  const occ = new Set<string>();
  for (const p of s.snake) occ.add(`${p.x},${p.y}`);
  if (s.food) occ.add(`${s.food.x},${s.food.y}`);
  if (s.bonus) occ.add(`${s.bonus.x},${s.bonus.y}`);
  let x = 0;
  let y = 0;
  let guard = 0;
  do {
    x = Math.floor(Math.random() * COLS);
    y = Math.floor(Math.random() * ROWS);
    guard += 1;
  } while (occ.has(`${x},${y}`) && guard < 1500);
  return { x, y };
}

export function burst(s: GameState, gx: number, gy: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.5 + Math.random() * 4.5;
    s.particles.push({
      x: gx + 0.5,
      y: gy + 0.5,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.2,
      life: 0,
      ttl: 450 + Math.random() * 420,
      size: 0.08 + Math.random() * 0.14,
      color,
    });
  }
}

export function floater(s: GameState, gx: number, gy: number, text: string, color: string) {
  s.floaters.push({ x: gx + 0.5, y: gy + 0.32, text, life: 0, ttl: 900, color });
}

export function updateFx(s: GameState, dt: number) {
  const dts = dt / 1000;
  s.particles = s.particles.filter((p) => {
    p.life += dt;
    p.x += p.vx * dts;
    p.y += p.vy * dts;
    p.vy += 6.5 * dts;
    return p.life < p.ttl;
  });
  s.floaters = s.floaters.filter((f) => {
    f.life += dt;
    f.y -= 1.1 * dts;
    return f.life < f.ttl;
  });
}

export interface StepEvents {
  ate: boolean;
  bonus: boolean;
  died: boolean;
}

export function step(s: GameState, diff: Difficulty, now: number): StepEvents {
  const ev: StepEvents = { ate: false, bonus: false, died: false };

  while (s.queue.length) {
    const d = s.queue.shift()!;
    const opposite = d.x === -s.dir.x && d.y === -s.dir.y;
    const same = d.x === s.dir.x && d.y === s.dir.y;
    if (!opposite && !same) {
      s.dir = d;
      break;
    }
  }

  const head = s.snake[0];
  const nx = head.x + s.dir.x;
  const ny = head.y + s.dir.y;
  s.prev = s.snake.map((p) => ({ ...p }));

  const ateFood = nx === s.food.x && ny === s.food.y;
  const grow = ateFood;
  const hitsWall = nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS;
  const body = grow ? s.snake : s.snake.slice(0, -1);
  const hitsSelf = body.some((p) => p.x === nx && p.y === ny);

  if (hitsWall || hitsSelf) {
    s.status = "over";
    s.cause = hitsWall ? "mur" : "soi";
    s.diedAt = now;
    ev.died = true;
    const bx = Math.min(Math.max(nx, 0), COLS - 1);
    const by = Math.min(Math.max(ny, 0), ROWS - 1);
    burst(s, bx, by, "#ff6b4a", 24);
    burst(s, head.x, head.y, "#2f8f46", 12);
    return ev;
  }

  s.snake.unshift({ x: nx, y: ny });
  if (!grow) s.snake.pop();

  if (ateFood) {
    const pts = 10 * diff.mult;
    s.score += pts;
    s.eaten += 1;
    ev.ate = true;
    burst(s, nx, ny, "#e4572e", 14);
    floater(s, nx, ny, `+${pts}`, "#2e7d32");
    s.food = randomFreeCell(s);
    if (s.eaten % BONUS_EVERY === 0 && !s.bonus) {
      const p = randomFreeCell(s);
      s.bonus = { x: p.x, y: p.y, born: now };
    }
  }

  if (s.bonus && nx === s.bonus.x && ny === s.bonus.y) {
    const pts = 50 * diff.mult;
    s.score += pts;
    ev.bonus = true;
    burst(s, nx, ny, "#f0a500", 22);
    burst(s, nx, ny, "#ffd35c", 10);
    floater(s, nx, ny, `+${pts}`, "#a16a00");
    s.bonus = null;
  }

  if (s.bonus && now - s.bonus.born > BONUS_TTL) {
    burst(s, s.bonus.x, s.bonus.y, "#c9a227", 8);
    s.bonus = null;
  }

  return ev;
}

/* ---------------- persistance ---------------- */

const BEST_KEY = "serpent:records:v1";
const HIST_KEY = "serpent:historique:v1";

export type Bests = Record<string, number>;

export interface HistoryEntry {
  score: number;
  diff: string;
  length: number;
  at: number;
  record: boolean;
}

export function loadBests(): Bests {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === "object" ? (v as Bests) : {};
  } catch {
    return {};
  }
}

export function saveBests(b: Bests) {
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(b));
  } catch {
    /* stockage indisponible */
  }
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HIST_KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? (v as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(h: HistoryEntry[]) {
  try {
    localStorage.setItem(HIST_KEY, JSON.stringify(h));
  } catch {
    /* stockage indisponible */
  }
}
