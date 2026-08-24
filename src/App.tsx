import { useEffect, useState } from "react";
import { DIFFICULTIES } from "./game/engine";
import { useSnake } from "./game/useSnake";
import { ControlsPanel, DifficultyPanel, RecordsPanel } from "./components/panels";
import {
  DPad,
  IconPause,
  IconPlay,
  IconSoundOff,
  IconSoundOn,
  IconZap,
  OverOverlay,
  PauseOverlay,
  ReadyOverlay,
  SnakeLogo,
} from "./components/ui";

const TIPS = [
  "La file d'entrées retient vos ordres : enchaînez deux virages sans attendre.",
  "Une étoile dorée apparaît tous les 5 fruits — elle ne reste que 6,5 secondes.",
  "Sur mobile, glissez simplement sur le plateau pour piloter le serpent.",
  "Les murs sont mortels. Votre queue aussi. Choisissez bien vos ennemis.",
  "Le mode Expert rapporte 4× plus de points par fruit avalé.",
  "Espace met la partie en pause — pratique pour le café.",
];

function ScoreCell({
  label,
  value,
  tone,
  popKey,
}: {
  label: string;
  value: React.ReactNode;
  tone: string;
  popKey?: string | number;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center px-1 py-2 sm:px-3">
      <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-mint-300/70 sm:text-[10px]">
        {label}
      </span>
      <span key={popKey ?? label} className={`font-disp animate-pop truncate text-lg leading-tight sm:text-2xl ${tone}`}>
        {value}
      </span>
    </div>
  );
}

export default function App() {
  const { canvasRef, wrapRef, ui, actions, touch } = useSnake();
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 5000);
    return () => window.clearInterval(id);
  }, []);

  const gameDiff = DIFFICULTIES.find((d) => d.id === ui.gameDiffId) ?? DIFFICULTIES[1];
  const best = ui.bests[ui.gameDiffId] ?? 0;
  const playing = ui.status === "playing";

  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* fond en couches */}
      <div className="bg-arcade absolute inset-0 -z-30" aria-hidden="true" />
      <div className="bg-gridlines absolute inset-0 -z-20" aria-hidden="true" />
      <div className="bg-stripes absolute inset-0 -z-10" aria-hidden="true" />

      {/* en-tête */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-5 pb-4 sm:pt-7">
        <div className="flex items-center gap-3">
          <SnakeLogo className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <div>
            <p className="font-disp title-arcade-sm text-xl leading-none text-mint-50 sm:text-2xl">
              SERPENT
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.28em] text-mint-300/80">
              Arcade · depuis 1976
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(playing || ui.status === "paused") && (
            <button
              type="button"
              onClick={actions.togglePause}
              aria-label={playing ? "Mettre en pause" : "Reprendre"}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-md border-2 border-pine-600 bg-pine-800/70 px-3 text-xs font-bold uppercase tracking-wider text-mint-100 transition-all hover:border-lime-flash hover:text-lime-flash"
            >
              {playing ? <IconPause className="h-4 w-4" /> : <IconPlay className="h-4 w-4" />}
              <span className="hidden sm:inline">{playing ? "Pause" : "Reprendre"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={actions.toggleMute}
            aria-label={ui.muted ? "Activer le son" : "Couper le son"}
            aria-pressed={ui.muted}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border-2 transition-all ${
              ui.muted
                ? "border-apple/60 bg-apple/10 text-apple"
                : "border-pine-600 bg-pine-800/70 text-mint-100 hover:border-lime-flash hover:text-lime-flash"
            }`}
          >
            {ui.muted ? <IconSoundOff className="h-4 w-4" /> : <IconSoundOn className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl items-start gap-6 px-4 pb-14 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-8">
        {/* colonne plateau */}
        <section className="min-w-0">
          <div className="mx-auto w-full max-w-[560px]">
            <div
              className={`relative rounded-xl border-[3px] border-pine-600 bg-pine-900 shadow-[0_30px_70px_-34px_rgba(0,0,0,0.95)] ${
                playing ? "frame-live" : ""
              }`}
            >
              {/* vis décoratives */}
              <span className="absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-pine-600" aria-hidden="true" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-pine-600" aria-hidden="true" />
              <span className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-pine-600" aria-hidden="true" />
              <span className="absolute right-1.5 bottom-1.5 h-1.5 w-1.5 rounded-full bg-pine-600" aria-hidden="true" />

              {/* tableau des scores */}
              <div className="grid grid-cols-4 divide-x-2 divide-pine-700/70 rounded-t-[9px] border-b-[3px] border-pine-600 bg-pine-950/70">
                <ScoreCell label="Score" value={ui.score} tone="text-lime-flash" popKey={ui.score} />
                <ScoreCell label="Record" value={best} tone="text-gold" />
                <ScoreCell label="Longueur" value={ui.snakeLength} tone="text-mint-100" popKey={ui.snakeLength} />
                <ScoreCell
                  label="Cadence"
                  value={
                    <span className="inline-flex items-center gap-1 text-apple">
                      <IconZap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      <span className="text-sm sm:text-lg">{gameDiff.label}</span>
                    </span>
                  }
                  tone=""
                  popKey={ui.gameDiffId}
                />
              </div>

              {/* plateau */}
              <div className="p-2 sm:p-3">
                <div
                  ref={wrapRef}
                  className="relative aspect-square w-full touch-none overflow-hidden rounded-md bg-[#f3f7ea] select-none"
                  onTouchStart={touch.onTouchStart}
                  onTouchEnd={touch.onTouchEnd}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

                  {ui.status === "ready" && (
                    <ReadyOverlay
                      selectedDiff={ui.selectedDiff}
                      onDiff={actions.setDifficulty}
                      onStart={() => actions.begin()}
                    />
                  )}
                  {ui.status === "paused" && (
                    <PauseOverlay
                      score={ui.score}
                      onResume={actions.togglePause}
                      onRestart={() => actions.begin()}
                    />
                  )}
                  {ui.status === "over" && (
                    <OverOverlay
                      score={ui.score}
                      best={best}
                      diffLabel={gameDiff.label}
                      cause={ui.cause}
                      newRecord={ui.newRecord}
                      onRestart={() => actions.begin()}
                      onMenu={actions.toMenu}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* astuce rotative */}
            <p className="mt-3.5 flex min-h-5 items-center justify-center gap-2 px-2 text-center text-xs text-mint-300/85">
              <IconZap className="h-3.5 w-3.5 shrink-0 text-lime-flash" />
              <span key={tipIdx} className="animate-tip">
                {TIPS[tipIdx]}
              </span>
            </p>

            {/* croix directionnelle (tactile) */}
            <div className="mt-4 hidden max-md:block md:[@media(pointer:coarse)]:block">
              <DPad status={ui.status} onDir={actions.queueDir} onPause={actions.togglePause} />
            </div>
          </div>
        </section>

        {/* colonne panneaux */}
        <aside className="grid gap-4 sm:grid-cols-2 lg:mt-1 lg:grid-cols-1 lg:gap-5">
          <DifficultyPanel selected={ui.selectedDiff} status={ui.status} onChange={actions.setDifficulty} />
          <ControlsPanel />
          <RecordsPanel bests={ui.bests} history={ui.history} />
        </aside>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-pine-700/70 pt-4 text-[11px] text-mint-300/60 sm:flex-row">
          <p>Un classique d'arcade remis au goût du jour — plateau clair, records locaux.</p>
          <p>
            Flèches ou <span className="font-bold text-mint-300">ZQSD</span> pour piloter ·{" "}
            <span className="font-bold text-mint-300">Espace</span> pour la pause
          </p>
        </div>
      </footer>

      {/* notification */}
      {ui.toast && (
        <div
          key={ui.toast}
          role="status"
          className="animate-toast fixed bottom-24 left-1/2 z-50 rounded-md border-2 border-lime-flash/70 bg-pine-900 px-4 py-2.5 text-sm font-bold text-lime-flash shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] md:bottom-8"
        >
          {ui.toast}
        </div>
      )}
    </div>
  );
}
