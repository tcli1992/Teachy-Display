"use client";

import { Maximize, Minimize } from "lucide-react";
import { useRef } from "react";
import { WIDGET_DEFS, WIDGET_ORDER } from "@/lib/widgetRegistry";
import { WidgetType } from "@/lib/types";

const accentBg: Record<string, string> = {
  instructions: "bg-instructions",
  behaviour: "bg-behaviour",
  volume: "bg-volume",
  finished: "bg-finished",
  timer: "bg-timer",
};

export function Dock({
  openTypes,
  onToggle,
  isFullscreen,
  onToggleFullscreen,
}: {
  openTypes: Set<WidgetType>;
  onToggle: (type: WidgetType) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  // Guards against the "ghost click" some touch devices fire right after a
  // tap, which otherwise triggers onToggle twice in the same instant and
  // makes a widget appear then immediately disappear.
  const lastToggleRef = useRef<{ type: WidgetType | null; time: number }>({ type: null, time: 0 });

  function handleToggle(type: WidgetType) {
    const now = Date.now();
    if (lastToggleRef.current.type === type && now - lastToggleRef.current.time < 400) {
      return;
    }
    lastToggleRef.current = { type, time: now };
    onToggle(type);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[9999] flex justify-center">
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-dock px-2.5 py-2 shadow-dock ring-1 ring-white/10">
        {WIDGET_ORDER.map((type) => {
          const def = WIDGET_DEFS[type];
          const Icon = def.icon;
          const active = openTypes.has(type);
          return (
            <button
              key={type}
              onClick={() => handleToggle(type)}
              className={`group relative flex flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 transition-colors ${
                active ? accentBg[def.accent] : "hover:bg-white/10"
              }`}
              title={def.label}
            >
              <Icon size={19} strokeWidth={2.2} className={active ? "text-white/95" : "text-dock-ink/85"} />
              <span className={`text-[10px] font-semibold ${active ? "text-white/95" : "text-dock-ink/70"}`}>
                {def.label}
              </span>
            </button>
          );
        })}
        <div className="mx-1 h-8 w-px bg-white/15" />
        <button
          onClick={onToggleFullscreen}
          className="flex flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-dock-ink/85 hover:bg-white/10"
          title={isFullscreen ? "Exit full screen" : "Full screen"}
        >
          {isFullscreen ? <Minimize size={19} strokeWidth={2.2} /> : <Maximize size={19} strokeWidth={2.2} />}
          <span className="text-[10px] font-semibold text-dock-ink/70">{isFullscreen ? "Exit" : "Full"}</span>
        </button>
      </div>
    </div>
  );
}
