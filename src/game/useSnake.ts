import { useCallback, useEffect, useRef, useState } from "react";
import type { Bests, Difficulty, GameState, HistoryEntry, Status, Vec } from "./engine";
import {
  DIFFICULTIES,
  createGame,
  loadBests,
  loadHistory,
  saveBests,
  saveHistory,
  step,
  updateFx,
} from "./engine";
import { draw } from "./render";
import { sound } from "./audio";

const KEY_DIRS: Record<string, Vec> = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

export function useSnake() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<GameState>(createGame());
  const selectedRef = useRef<string>("normal");
  const gameDiffRef = useRef<Difficulty>(DIFFICULTIES[1]);
  const bestsRef = useRef<Bests>(loadBests());
  const sizeRef = useRef({ css: 300, dpr: 1 });
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [status, setStatus] = useState<Status>("ready");
  const statusRef = useRef<Status>("ready");
  const [score, setScore] = useState(0);
  const [snakeLength, setSnakeLength] = useState(3);
  const [selectedDiff, setSelectedDiff] = useState("normal");
  const [gameDiffId, setGameDiffId] = useState("normal");
  const [bests, setBests] = useState<Bests>(bestsRef.current);
  const [newRecord, setNewRecord] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cause, setCause] = useState<"mur" | "soi" | null>(null);

  const setStatusAll = useCallback((st: Status) => {
    statusRef.current = st;
    stateRef.current.status = st;
    setStatus(st);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2300);
  }, []);

  const begin = useCallback(
    (initialDir?: Vec) => {
      const diff = DIFFICULTIES.find((d) => d.id === selectedRef.current) ?? DIFFICULTIES[1];
      gameDiffRef.current = diff;
      setGameDiffId(diff.id);
      const s = createGame();
      if (initialDir) {
        const opposite = initialDir.x === -s.dir.x && initialDir.y === -s.dir.y;
        if (!opposite) s.dir = initialDir;
      }
      s.status = "playing";
      stateRef.current = s;
      statusRef.current = "playing";
      setStatus("playing");
      setScore(0);
      setSnakeLength(s.snake.length);
      setNewRecord(false);
      setCause(null);
      sound.start();
    },
    []
  );

  const queueDir = useCallback(
    (d: Vec) => {
      const st = statusRef.current;
      if (st === "ready") {
        const cur = stateRef.current.dir;
        if (!(d.x === -cur.x && d.y === -cur.y)) begin(d);
        return;
      }
      if (st !== "playing") return;
      const s = stateRef.current;
      const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
      if ((d.x === -last.x && d.y === -last.y) || (d.x === last.x && d.y === last.y)) return;
      if (s.queue.length < 3) s.queue.push(d);
    },
    [begin]
  );

  const togglePause = useCallback(() => {
    const st = statusRef.current;
    if (st === "playing" || st === "paused") {
      setStatusAll(st === "playing" ? "paused" : "playing");
      sound.click();
    }
  }, [setStatusAll]);

  const toMenu = useCallback(() => {
    stateRef.current = createGame();
    setStatusAll("ready");
    setScore(0);
    setSnakeLength(3);
    setNewRecord(false);
    sound.click();
  }, [setStatusAll]);

  const finish = useCallback(() => {
    const s = stateRef.current;
    const diff = gameDiffRef.current;
    const prevBest = bestsRef.current[diff.id] ?? 0;
    const isRecord = s.score > prevBest && s.score > 0;
    setCause(s.cause);
    if (isRecord) {
      const nb = { ...bestsRef.current, [diff.id]: s.score };
      bestsRef.current = nb;
      saveBests(nb);
      setBests(nb);
      setNewRecord(true);
      sound.record();
    }
    const entry: HistoryEntry = {
      score: s.score,
      diff: diff.id,
      length: s.snake.length,
      at: Date.now(),
      record: isRecord,
    };
    const h = [entry, ...loadHistory()].slice(0, 6);
    saveHistory(h);
    setHistory(h);
  }, []);

  const setDifficulty = useCallback(
    (id: string) => {
      if (selectedRef.current === id) return;
      selectedRef.current = id;
      setSelectedDiff(id);
      const st = statusRef.current;
      if (st === "playing" || st === "paused") {
        showToast("Difficulté appliquée à la prochaine partie");
      } else {
        const diff = DIFFICULTIES.find((d) => d.id === id);
        if (diff) gameDiffRef.current = diff;
        setGameDiffId(id);
      }
      sound.click();
    },
    [showToast]
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      sound.muted = !m;
      return !m;
    });
  }, []);

  /* ---- boucle + entrées + redimensionnement ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const css = Math.max(120, wrap.clientWidth);
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(css * dpr);
      canvas.height = Math.round(css * dpr);
      sizeRef.current = { css, dpr };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const s = stateRef.current;
      const diff = gameDiffRef.current;

      if (s.status === "playing") {
        s.acc += dt;
        let guard = 0;
        while (s.acc >= diff.interval && guard < 8) {
          s.acc -= diff.interval;
          guard += 1;
          const ev = step(s, diff, now);
          if (ev.ate) {
            sound.eat();
            setScore(s.score);
            setSnakeLength(s.snake.length);
          }
          if (ev.bonus) {
            sound.bonus();
            setScore(s.score);
          }
          if (ev.died) {
            sound.die();
            setScore(s.score);
            finish();
            break;
          }
        }
      }

      updateFx(s, dt);
      const { css, dpr } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, s, css, now, diff);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      const d = KEY_DIRS[e.code];
      if (d) {
        e.preventDefault();
        if (!e.repeat) queueDir(d);
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        const st = statusRef.current;
        if (st === "ready" || st === "over") begin();
        else togglePause();
        return;
      }
      if (e.code === "KeyP" || e.code === "Escape") {
        if (statusRef.current === "playing" || statusRef.current === "paused") togglePause();
        return;
      }
      if (e.code === "KeyR") {
        e.preventDefault();
        begin();
      }
    };
    window.addEventListener("keydown", onKey);

    const onVis = () => {
      if (document.hidden && statusRef.current === "playing") {
        statusRef.current = "paused";
        stateRef.current.status = "paused";
        setStatus("paused");
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVis);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [begin, togglePause, queueDir, finish]);

  /* ---- balayage tactile ---- */
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const start = touchRef.current;
      touchRef.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (Math.max(ax, ay) < 22) return;
      queueDir(ax > ay ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
    },
    [queueDir]
  );

  return {
    canvasRef,
    wrapRef,
    ui: {
      status,
      score,
      snakeLength,
      selectedDiff,
      gameDiffId,
      bests,
      newRecord,
      history,
      muted,
      toast,
      cause,
    },
    actions: {
      begin,
      queueDir,
      togglePause,
      toMenu,
      setDifficulty,
      toggleMute,
    },
    touch: { onTouchStart, onTouchEnd },
  };
}

export type SnakeApi = ReturnType<typeof useSnake>;
