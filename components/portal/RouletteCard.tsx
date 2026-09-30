import Link from "next/link";
import type { RouletteView } from "@/lib/roulette/spin";

function WheelMark() {
  return (
    <div className="w-16 h-16 rounded-full border-4 border-[#3d2a12] bg-[conic-gradient(#5c3d18_0_25%,#1a120c_0_50%,#c5a572_0_75%,#2a1c10_0_100%)] relative shrink-0 shadow-inner">
      <div className="absolute inset-[22%] rounded-full bg-[#120e0b] border border-[var(--gold)]/40" />
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[8px] border-l-transparent border-r-transparent border-t-[var(--gold)]" />
    </div>
  );
}

export function RouletteCard({ initial }: { initial: RouletteView }) {
  return (
    <Link href="/portal/ruleta" className="sr-lift sr-card p-4 flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-cream mb-0.5">Premio diario</p>
        <p className="text-[11px] text-cream/50 mb-3 leading-snug">
          {initial.canSpin
            ? "Girá la ruleta y ganá puntos Surreal. Un giro cada 24 horas."
            : "Ya giraste hoy. Mañana hay otra vuelta."}
        </p>
        <span className="text-sm text-cream">{initial.canSpin ? "Girar ruleta →" : "Ver ruleta →"}</span>
      </div>
      <WheelMark />
    </Link>
  );
}
