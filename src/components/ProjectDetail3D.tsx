"use client";

import { useState } from "react";
import { Compass, HardHat, Home, Layers, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { HouseCanvas } from "./scene/HouseCanvas";
import type {
  BuildPhase,
  HouseModelKey,
  LightingMode,
} from "./scene/HouseModels";

export function ProjectDetail3D({ model }: { model: HouseModelKey }) {
  const [phase, setPhase] = useState<BuildPhase>("delivery");
  const [lighting, setLighting] = useState<LightingMode>("twilight");
  const [exploded, setExploded] = useState(false);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/14 bg-[#07162e]">
      <div className="h-[380px] w-full sm:h-[460px]">
        <HouseCanvas
          eager
          model={model}
          phase={phase}
          lighting={lighting}
          exploded={exploded}
          enableZoom
          cameraPosition={[14.4, 8.4, 15.2]}
          autoRotateSpeed={0.07}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#051022] p-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["blueprint", "Blueprint", Compass],
              ["structure", "Estrutura", HardHat],
              ["delivery", "Entrega", Home],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPhase(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                phase === id
                  ? "bg-[#f5a623] text-[#061326]"
                  : "bg-white/5 text-blue-100 hover:bg-white/10",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              exploded
                ? "border-[#52a8ff] bg-[#10438f] text-white"
                : "border-white/15 bg-white/5 text-blue-100 hover:bg-white/10",
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            {exploded ? "Fechar pavimentos" : "Explodir"}
          </button>
          <button
            type="button"
            onClick={() =>
              setLighting((l) => (l === "twilight" ? "day" : "twilight"))
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-blue-100 hover:bg-white/10"
          >
            {lighting === "twilight" ? (
              <Sun className="h-3.5 w-3.5 text-[#f5a623]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#7cc0ff]" />
            )}
            {lighting === "twilight" ? "Dia" : "Noite"}
          </button>
        </div>
      </div>
    </div>
  );
}
