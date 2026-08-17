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
      const countOfType = prev.length;
      const offset = (countOfType % 6) * 28;
      zCounter.current += 1;
      const instance: WidgetInstance = {
        instanceId: newId(),
        type,
        rect: {
          x: 60 + offset,
          y: 60 + offset,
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
