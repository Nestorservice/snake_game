import type { ReactNode, SVGProps } from "react";
import type { Status } from "../game/engine";
import { DIFFICULTIES } from "../game/engine";

type IconProps = SVGProps<SVGSVGElement>;

const svgBase: IconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const IconPlay = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M7 4.6v14.8L19.5 12Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPause = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none" />
  </svg>
);

export const IconRestart = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M3.5 8.5A9 9 0 1 1 3 13" />
    <path d="M3 4v4.5h4.5" />
  </svg>
);

export const IconHome = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M3.5 11 12 3.5 20.5 11" />
    <path d="M6 10v10h12V10" />
  </svg>
);

export const IconSoundOn = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z" fill="currentColor" stroke="none" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18 6a9 9 0 0 1 0 12" />
  </svg>
);

export const IconSoundOff = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z" fill="currentColor" stroke="none" />
    <path d="m15.5 9.5 5 5M20.5 9.5l-5 5" />
  </svg>
);

export const IconTrophy = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M7 4h10v5a5 5 0 0 1-10 0Z" />
    <path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10" />
    <path d="M12 14v3.5M8.5 20.5h7M9.5 17.5h5v3h-5Z" />
  </svg>
);

export const IconZap = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconStar = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path
      d="m12 2.8 2.8 5.9 6.2.8-4.6 4.4 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.5l6.2-.8Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

export const IconHand = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M8.5 11.5V5a1.5 1.5 0 0 1 3 0v5.5" />
    <path d="M11.5 10V4a1.5 1.5 0 0 1 3 0v6.5" />
    <path d="M14.5 10.5V5.5a1.5 1.5 0 0 1 3 0v7.5a7 7 0 0 1-7 7h-.6a7 7 0 0 1-5.9-3.2l-2-3a1.6 1.6 0 0 1 2.5-2l1.5 1.7" />
  </svg>
);

export const IconArrow = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <path d="M12 19V5" />
    <path d="m5.5 11.5 6.5-6.5 6.5 6.5" />
  </svg>
);

export const IconKeyboard = (p: IconProps) => (
  <svg {...svgBase} {...p}>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <path d="M6.5 10h.01M10.5 10h.01M14.5 10h.01M18 10h.01M6.5 14h.01M18 14h.01M9 14h6" />
  </svg>
);

export function SnakeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#b6ef4b" />
      <path
        d="M12 27c0-4.5 16-3.5 16-8.5 0-3.6-4-5.5-8-5.5s-8 1.9-8 5.5"
        fill="none"
        stroke="#0e241e"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="27.2" cy="12.4" r="2" fill="#0e241e" />
    </svg>
  );
}

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="kbd">{children}</kbd>
);

/* ---------- boutons ---------- */

export function BtnPrimary({
  children,
  onClick,
  className = "",
  autoFocus,
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  autoFocus?: boolean;
}) {
  return (
    <button
      type="button"
      autoFocus={autoFocus}
      onClick={onClick}
      className={`font-disp inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border-b-4 border-[#7fb32a] bg-lime-flash px-6 py-3 text-sm tracking-wide text-pine-950 shadow-[0_12px_30px_-14px_rgba(182,239,75,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:border-b-2 ${className}`}
    >
      {children}
    </button>
  );
}

export function BtnGhost({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`font-disp inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-pine-600 bg-pine-800/60 px-5 py-[0.7rem] text-sm tracking-wide text-mint-100 transition-all duration-150 hover:-translate-y-0.5 hover:border-lime-flash hover:text-lime-flash active:translate-y-0 ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------- overlays ---------- */

export function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="animate-fade absolute inset-0 z-20 flex overflow-y-auto bg-[rgba(8,20,16,0.84)] p-4 backdrop-blur-[3px]">
      {children}
    </div>
  );
}

export function DiffPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 text-left">
      {DIFFICULTIES.map((d, i) => {
        const active = d.id === value;
        return (
          <button
            key={d.id}
            type="button"
            onClick={() => onChange(d.id)}
            aria-pressed={active}
            className={`cursor-pointer rounded-md border-2 px-3 py-2 transition-all duration-150 ${
              active
                ? "border-lime-flash bg-lime-flash/10 shadow-[0_0_0_1px_rgba(182,239,75,0.35)]"
                : "border-pine-600 bg-pine-800/50 hover:border-pine-500 hover:bg-pine-800"
            }`}
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className={`font-disp text-[13px] ${active ? "text-lime-flash" : "text-mint-100"}`}>
                {d.label}
              </span>
              <span className="text-[10px] font-bold text-gold">×{d.mult}</span>
            </span>
            <span className="mt-1.5 flex items-center gap-1">
              {[0, 1, 2, 3].map((k) => (
                <span
                  key={k}
                  className={`h-1.5 w-1.5 rounded-full ${
                    k <= i ? (active ? "bg-lime-flash" : "bg-mint-300") : "bg-pine-600"
                  }`}
                />
              ))}
              <span className="ml-1 truncate text-[10px] text-mint-300/80">{d.blurb}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ReadyOverlay({
  selectedDiff,
  onDiff,
  onStart,
}: {
  selectedDiff: string;
  onDiff: (id: string) => void;
  onStart: () => void;
}) {
  return (
    <Overlay>
      <div className="animate-rise m-auto w-full max-w-sm text-center">
        <SnakeLogo className="mx-auto h-14 w-14 shadow-[0_10px_30px_-10px_rgba(182,239,75,0.7)]" />
        <h2 className="title-arcade font-disp mt-3 text-4xl leading-none text-mint-50 sm:text-5xl">
          SERPENT
        </h2>
        <p className="mt-3 text-sm text-mint-300">
          Le classique de 1976, en plus vif. Choisissez votre cadence&nbsp;:
        </p>
        <div className="mt-4">
          <DiffPicker value={selectedDiff} onChange={onDiff} />
        </div>
        <BtnPrimary autoFocus onClick={onStart} className="mt-5 w-full py-3.5 text-base">
          <IconPlay className="h-4 w-4" /> JOUER
        </BtnPrimary>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-xs text-mint-300/90">
          <Kbd>ZQSD</Kbd>
          <span className="text-pine-500">ou</span>
          <Kbd>←↑↓→</Kbd>
          <span>piloter</span>
          <span className="text-pine-500">·</span>
          <Kbd>Espace</Kbd>
          <span>pause</span>
          <span className="text-pine-500">·</span>
          <Kbd>R</Kbd>
          <span>rejouer</span>
        </p>
      </div>
    </Overlay>
  );
}

export function PauseOverlay({
  score,
  onResume,
  onRestart,
}: {
  score: number;
  onResume: () => void;
  onRestart: () => void;
}) {
  return (
    <Overlay>
      <div className="animate-rise m-auto w-full max-w-xs text-center">
        <h2 className="title-arcade-sm font-disp text-3xl text-mint-50">PAUSE</h2>
        <p className="mt-2 text-sm text-mint-300">
          Score actuel&nbsp;: <span className="font-disp text-lime-flash">{score}</span>
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <BtnPrimary autoFocus onClick={onResume}>
            <IconPlay className="h-4 w-4" /> REPRENDRE
          </BtnPrimary>
          <BtnGhost onClick={onRestart}>
            <IconRestart className="h-4 w-4" /> RECOMMENCER
          </BtnGhost>
        </div>
        <p className="mt-4 text-xs text-mint-300/80">
          <Kbd>Espace</Kbd> pour reprendre la partie
        </p>
      </div>
    </Overlay>
  );
}

export function OverOverlay({
  score,
  best,
  diffLabel,
  cause,
  newRecord,
  onRestart,
  onMenu,
}: {
  score: number;
  best: number;
  diffLabel: string;
  cause: "mur" | "soi" | null;
  newRecord: boolean;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <Overlay>
      <div className="animate-rise m-auto w-full max-w-sm text-center">
        <h2
          className="font-disp text-4xl leading-none text-apple"
          style={{ textShadow: "3px 3px 0 rgba(6,17,13,0.7)" }}
        >
          MORDU&nbsp;!
        </h2>
        <p className="mt-2 text-sm text-mint-300">
          {cause === "mur"
            ? "Le mur a gagné cette manche. Il a toujours faim."
            : "Un tête-à-queue fatal. Ça arrive aux meilleurs."}
        </p>

        {newRecord && (
          <div className="animate-wobble mx-auto mt-4 inline-flex items-center gap-1.5 rounded-md border-2 border-gold bg-gold/15 px-3 py-1.5 text-xs font-bold tracking-wide text-gold">
            <IconTrophy className="h-4 w-4" /> NOUVEAU RECORD
          </div>
        )}

        <div className="mt-4 rounded-lg border-2 border-pine-600 bg-pine-950/50 px-6 py-4">
          <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-mint-300/80">
            Score final
          </span>
          <span className="font-disp mt-1 block text-5xl leading-none text-lime-flash">{score}</span>
          <span className="mt-2 block text-xs text-mint-300">
            Record {diffLabel}&nbsp;: <span className="font-bold text-gold">{best}</span>
          </span>
        </div>

        <div className="mt-5 flex gap-2.5">
          <BtnPrimary autoFocus onClick={onRestart} className="flex-1">
            <IconRestart className="h-4 w-4" /> REJOUER
          </BtnPrimary>
          <BtnGhost onClick={onMenu}>
            <IconHome className="h-4 w-4" /> MENU
          </BtnGhost>
        </div>
        <p className="mt-3.5 text-xs text-mint-300/80">
          <Kbd>Entrée</Kbd> pour repartir aussitôt
        </p>
      </div>
    </Overlay>
  );
}

/* ---------- croix directionnelle ---------- */

export function DPad({
  status,
  onDir,
  onPause,
}: {
  status: Status;
  onDir: (d: { x: number; y: number }) => void;
  onPause: () => void;
}) {
  const btn =
    "flex h-14 w-14 cursor-pointer touch-none select-none items-center justify-center rounded-lg border-2 border-pine-600 bg-pine-800/80 text-mint-100 shadow-[0_4px_0_rgba(6,17,13,0.7)] transition-all duration-100 active:translate-y-0.5 active:border-lime-flash active:text-lime-flash active:shadow-none";
  const press = (fn: () => void) => (e: React.PointerEvent) => {
    e.preventDefault();
    fn();
  };
  return (
    <div className="mx-auto grid w-fit grid-cols-3 gap-2">
      <span />
      <button type="button" aria-label="Haut" className={btn} onPointerDown={press(() => onDir({ x: 0, y: -1 }))}>
        <IconArrow className="h-6 w-6" />
      </button>
      <span />
      <button type="button" aria-label="Gauche" className={btn} onPointerDown={press(() => onDir({ x: -1, y: 0 }))}>
        <IconArrow className="h-6 w-6 -rotate-90" />
      </button>
      <button
        type="button"
        aria-label={status === "playing" ? "Pause" : "Reprendre"}
        className={`${btn} ${status === "playing" ? "text-gold" : "text-lime-flash"}`}
        onPointerDown={press(onPause)}
      >
        {status === "playing" ? <IconPause className="h-5 w-5" /> : <IconPlay className="h-5 w-5" />}
      </button>
      <button type="button" aria-label="Droite" className={btn} onPointerDown={press(() => onDir({ x: 1, y: 0 }))}>
        <IconArrow className="h-6 w-6 rotate-90" />
      </button>
      <span />
      <button type="button" aria-label="Bas" className={btn} onPointerDown={press(() => onDir({ x: 0, y: 1 }))}>
        <IconArrow className="h-6 w-6 rotate-180" />
      </button>
      <span />
    </div>
  );
}
