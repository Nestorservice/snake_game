import type { ReactNode } from "react";
import type { Bests, HistoryEntry, Status } from "../game/engine";
import { DIFFICULTIES } from "../game/engine";
import { DiffPicker, IconHand, IconKeyboard, IconStar, IconTrophy, IconZap, Kbd } from "./ui";

function PanelShell({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border-2 border-pine-700 bg-pine-800/70 p-4 shadow-[0_20px_44px_-28px_rgba(0,0,0,0.95)]">
      <h2 className="font-disp flex items-center gap-2 text-[13px] tracking-wide text-mint-100">
        <span className="text-lime-flash">{icon}</span>
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function DifficultyPanel({
  selected,
  status,
  onChange,
}: {
  selected: string;
  status: Status;
  onChange: (id: string) => void;
}) {
  return (
    <PanelShell title="CADENCE" icon={<IconZap className="h-4 w-4" />}>
      <DiffPicker value={selected} onChange={onChange} />
      {(status === "playing" || status === "paused") && (
        <p className="animate-tip mt-2.5 text-[11px] text-mint-300/80">
          Le changement prendra effet à la prochaine partie.
        </p>
      )}
    </PanelShell>
  );
}

export function ControlsPanel() {
  return (
    <PanelShell title="COMMANDES" icon={<IconKeyboard className="h-4 w-4" />}>
      <ul className="space-y-2.5 text-[13px] text-mint-200">
        <li className="flex items-center justify-between gap-3">
          <span className="flex flex-wrap items-center gap-1">
            <Kbd>Z</Kbd>
            <Kbd>Q</Kbd>
            <Kbd>S</Kbd>
            <Kbd>D</Kbd>
          </span>
          <span className="text-mint-300">ou flèches — piloter</span>
        </li>
        <li className="flex items-center justify-between gap-3">
          <Kbd>Espace</Kbd>
          <span className="text-mint-300">pause / reprise</span>
        </li>
        <li className="flex items-center justify-between gap-3">
          <Kbd>R</Kbd>
          <span className="text-mint-300">recommencer</span>
        </li>
      </ul>
      <p className="mt-3 flex items-start gap-2 border-t border-pine-700 pt-3 text-[12px] leading-snug text-mint-300/85">
        <IconHand className="mt-0.5 h-4 w-4 shrink-0 text-apple" />
        Sur tactile&nbsp;: glissez sur le plateau, ou utilisez la croix directionnelle sous le
        plateau.
      </p>
    </PanelShell>
  );
}

export function RecordsPanel({
  bests,
  history,
}: {
  bests: Bests;
  history: HistoryEntry[];
}) {
  const maxBest = Math.max(0, ...DIFFICULTIES.map((d) => bests[d.id] ?? 0));
  return (
    <PanelShell title="PALMARÈS" icon={<IconTrophy className="h-4 w-4" />}>
      <ul className="grid grid-cols-2 gap-2">
        {DIFFICULTIES.map((d) => {
          const v = bests[d.id] ?? 0;
          const isTop = v > 0 && v === maxBest;
          return (
            <li
              key={d.id}
              className={`rounded-md border px-2.5 py-2 ${
                isTop ? "border-gold/70 bg-gold/10" : "border-pine-700 bg-pine-950/40"
              }`}
            >
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-mint-300/80">
                {isTop && <IconTrophy className="h-3 w-3 text-gold" />}
                {d.label}
              </span>
              <span className={`font-disp block text-lg leading-tight ${isTop ? "text-gold" : "text-lime-flash"}`}>
                {v > 0 ? v : "—"}
              </span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-mint-300/70">
        Dernières parties
      </h3>
      {history.length === 0 ? (
        <p className="mt-2 rounded-md border border-dashed border-pine-600 px-3 py-3 text-center text-[12px] text-mint-300/70">
          Aucune partie jouée pour l'instant. Au serpent&nbsp;!
        </p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {history.map((h, i) => {
            const d = DIFFICULTIES.find((x) => x.id === h.diff);
            const when = new Date(h.at);
            return (
              <li
                key={`${h.at}-${i}`}
                className="animate-tip flex items-center gap-2.5 rounded-md border border-pine-700 bg-pine-950/40 px-2.5 py-1.5"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                <span className="font-disp w-14 shrink-0 text-right text-base leading-none text-mint-50">
                  {h.score}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="rounded-sm bg-pine-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-mint-200">
                      {d?.label ?? h.diff}
                    </span>
                    {h.record && <IconStar className="h-3.5 w-3.5 shrink-0 text-gold" />}
                  </span>
                  <span className="block text-[10px] text-mint-300/70">
                    {h.length} cases · {when.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}{" "}
                    {when.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </PanelShell>
  );
}
