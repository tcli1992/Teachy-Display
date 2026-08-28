"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WidgetFrame } from "@/components/WidgetFrame";
import { Dock } from "@/components/Dock";
import { ChecklistWidget } from "@/components/widgets/ChecklistWidget";
import { BehaviourWidget } from "@/components/widgets/BehaviourWidget";
import { VolumeWidget } from "@/components/widgets/VolumeWidget";
import { TimerWidget } from "@/components/widgets/TimerWidget";
import { WIDGET_DEFS } from "@/lib/widgetRegistry";
import { loadJSON, saveJSON, newId } from "@/lib/storage";
import {
  WidgetInstance,
  WidgetType,
  Preset,
  ChecklistData,
  BehaviourData,
  VolumeData,
  TimerData,
} from "@/lib/types";

const INSTANCES_KEY = "classroom-board:instances:v1";
const PRESETS_KEY = "classroom-board:presets:v1";

type PresetMap = Record<WidgetType, Preset<unknown>[]>;

const EMPTY_PRESETS: PresetMap = {
  instructions: [],
  behaviour: [],
  volume: [],
  finished: [],
  timer: [],
};

// Row-based packing: scan the board top-to-bottom, left-to-right, and place
// each new widget in the first spot that doesn't overlap an existing one.
// Falls back to a diagonal cascade only if the board is genuinely full.
function rectsOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  gap: number
): boolean {
  return (
    a.x < b.x + b.width + gap &&
    a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap &&
    a.y + a.height + gap > b.y
  );
}

function findSpawnPosition(
  existing: WidgetInstance[],
  width: number,
  height: number
): { x: number; y: number } {
  const margin = 24;
  const gap = 20;
  const step = 40;
  const dockClearance = 110; // keep clear of the dock at the bottom

  const viewportW = typeof window !== "undefined" ? window.innerWidth : 1280;
  const viewportH = typeof window !== "undefined" ? window.innerHeight : 800;
  const maxX = Math.max(margin, viewportW - width - margin);
  const maxY = Math.max(margin, viewportH - height - dockClearance);

  for (let y = margin; y <= maxY; y += step) {
    for (let x = margin; x <= maxX; x += step) {
      const candidate = { x, y, width, height };
      const overlaps = existing.some((w) => rectsOverlap(candidate, w.rect, gap));
      if (!overlaps) return { x, y };
    }
  }

  // Board is full — fall back to a gentle diagonal cascade so new widgets
  // are at least visible and separated, rather than stacking exactly.
  const offset = (existing.length % 8) * 28;
  return { x: margin + offset, y: margin + offset };
}

export default function BoardPage() {
  const [instances, setInstances] = useState<WidgetInstance[]>([]);
  const [presets, setPresets] = useState<PresetMap>(EMPTY_PRESETS);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const zCounter = useRef(1);

  // Hydrate from localStorage on mount (client only, avoids SSR mismatch)
  useEffect(() => {
    const savedInstances = loadJSON<WidgetInstance[]>(INSTANCES_KEY, []);
    const savedPresets = loadJSON<PresetMap>(PRESETS_KEY, EMPTY_PRESETS);
    setInstances(savedInstances);
    setPresets({ ...EMPTY_PRESETS, ...savedPresets });
    zCounter.current = Math.max(1, ...savedInstances.map((i) => i.zIndex + 1));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveJSON(INSTANCES_KEY, instances);
  }, [instances, hydrated]);

  useEffect(() => {
    if (hydrated) saveJSON(PRESETS_KEY, presets);
  }, [presets, hydrated]);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  const bringToFront = useCallback((instanceId: string) => {
    zCounter.current += 1;
    const z = zCounter.current;
    setInstances((prev) => prev.map((w) => (w.instanceId === instanceId ? { ...w, zIndex: z } : w)));
  }, []);

  const toggleWidget = useCallback((type: WidgetType) => {
    setInstances((prev) => {
      const existing = prev.find((w) => w.type === type);
      if (existing) {
        return prev.filter((w) => w.instanceId !== existing.instanceId);
      }
      const def = WIDGET_DEFS[type];
      const { x, y } = findSpawnPosition(prev, def.defaultRect.width, def.defaultRect.height);
      zCounter.current += 1;
      const instance: WidgetInstance = {
        instanceId: newId(),
        type,
        rect: {
          x,
          y,
          width: def.defaultRect.width,
          height: def.defaultRect.height,
        },
        zIndex: zCounter.current,
        data: def.makeDefaultData(),
      };
      return [...prev, instance];
    });
  }, []);

  const closeWidget = useCallback((instanceId: string) => {
    setInstances((prev) => prev.filter((w) => w.instanceId !== instanceId));
  }, []);

  const updateRect = useCallback((instanceId: string, rect: WidgetInstance["rect"]) => {
    setInstances((prev) => prev.map((w) => (w.instanceId === instanceId ? { ...w, rect } : w)));
  }, []);

  const updateData = useCallback((instanceId: string, data: unknown) => {
    setInstances((prev) => prev.map((w) => (w.instanceId === instanceId ? { ...w, data } : w)));
  }, []);

  const savePreset = useCallback((type: WidgetType, name: string, data: unknown) => {
    setPresets((prev) => ({
      ...prev,
      [type]: [...prev[type], { id: newId(), name, data }],
    }));
  }, []);

  const deletePreset = useCallback((type: WidgetType, presetId: string) => {
    setPresets((prev) => ({
      ...prev,
      [type]: prev[type].filter((p) => p.id !== presetId),
    }));
  }, []);

  const openTypes = new Set(instances.map((w) => w.type));

  return (
    <main className="canvas-texture relative h-screen w-screen overflow-hidden bg-canvas">
      {hydrated && instances.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
          <p className="font-display text-2xl font-semibold text-card/70">Your board is empty</p>
          <p className="max-w-xs text-sm text-card/40">
            Tap a widget in the dock below to add it to the screen.
          </p>
        </div>
      )}

      {instances.map((instance) => {
        const def = WIDGET_DEFS[instance.type];
        const instancePresets = presets[instance.type];
        return (
          <WidgetFrame
            key={instance.instanceId}
            def={def}
            rect={instance.rect}
            zIndex={instance.zIndex}
            onFocus={() => bringToFront(instance.instanceId)}
            onChangeRect={(rect) => updateRect(instance.instanceId, rect)}
            onClose={() => closeWidget(instance.instanceId)}
            presets={instancePresets}
            onSavePreset={(name) => savePreset(instance.type, name, instance.data)}
            onLoadPreset={(preset) => updateData(instance.instanceId, preset.data)}
            onDeletePreset={(id) => deletePreset(instance.type, id)}
          >
            {instance.type === "instructions" && (
              <ChecklistWidget
                data={instance.data as ChecklistData}
                onChange={(d) => updateData(instance.instanceId, d)}
              />
            )}
            {instance.type === "finished" && (
              <ChecklistWidget
                data={instance.data as ChecklistData}
                onChange={(d) => updateData(instance.instanceId, d)}
              />
            )}
            {instance.type === "behaviour" && (
              <BehaviourWidget
                data={instance.data as BehaviourData}
                onChange={(d) => updateData(instance.instanceId, d)}
              />
            )}
            {instance.type === "volume" && (
              <VolumeWidget
                data={instance.data as VolumeData}
                onChange={(d) => updateData(instance.instanceId, d)}
              />
            )}
            {instance.type === "timer" && (
              <TimerWidget
                data={instance.data as TimerData}
                onChange={(d) => updateData(instance.instanceId, d)}
              />
            )}
          </WidgetFrame>
        );
      })}

      <Dock
        openTypes={openTypes}
        onToggle={toggleWidget}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
    </main>
  );
}
