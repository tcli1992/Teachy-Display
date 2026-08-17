"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Play, Pause, RotateCcw, Plus, Minus, Bell, BellOff } from "lucide-react";
import { TimerData } from "@/lib/types";

const QUICK_MINUTES = [1, 2, 5, 10, 15, 20];
const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function playChime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes = [880, 1108, 1318];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.16;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    /* audio unavailable — silent no-op */
  }
}

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function TimerWidget({ data, onChange }: { data: TimerData; onChange: (data: TimerData) => void }) {
  const [, forceTick] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const finishedFiredRef = useRef(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  const getRemaining = useCallback(() => {
    if (data.running && data.targetEndTime) {
      return Math.max(0, (data.targetEndTime - Date.now()) / 1000);
    }
    return data.remainingAtPause;
  }, [data]);

  useEffect(() => {
    if (!data.running) return;
    const id = setInterval(() => {
      const remaining = getRemaining();
      if (remaining <= 0) {
        if (!finishedFiredRef.current) {
          finishedFiredRef.current = true;
          if (dataRef.current.chime) playChime();
          onChange({ ...dataRef.current, running: false, targetEndTime: null, remainingAtPause: 0 });
        }
      } else {
        finishedFiredRef.current = false;
        forceTick((n) => n + 1);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.running, data.targetEndTime]);

  const remaining = getRemaining();
  const progress = data.totalSeconds > 0 ? remaining / data.totalSeconds : 0;
  const dashoffset = CIRCUMFERENCE * (1 - progress);
  const finished = !data.running && remaining <= 0;
  const urgent = data.running && remaining <= 10 && remaining > 0;

  function start() {
    const base = data.remainingAtPause > 0 ? data.remainingAtPause : data.totalSeconds;
    onChange({ ...data, running: true, targetEndTime: Date.now() + base * 1000, remainingAtPause: base });
  }
  function pause() {
    onChange({ ...data, running: false, targetEndTime: null, remainingAtPause: getRemaining() });
  }
  function reset() {
    onChange({ ...data, running: false, targetEndTime: null, remainingAtPause: data.totalSeconds });
  }
  function setDuration(totalSeconds: number) {
    onChange({ ...data, totalSeconds, remainingAtPause: totalSeconds, running: false, targetEndTime: null });
  }
  function nudge(deltaSeconds: number) {
    const next = Math.max(10, data.totalSeconds + deltaSeconds);
    setDuration(next);
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <input
          value={data.title}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          className="min-w-0 flex-1 bg-transparent font-display text-lg font-bold text-ink outline-none"
        />
        <button
          onClick={() => setShowSettings((v) => !v)}
          className="shrink-0 rounded-full p-1.5 text-ink-soft hover:bg-black/5"
          title="Chime setting"
        >
          {data.chime ? <Bell size={15} /> : <BellOff size={15} />}
        </button>
      </div>

      {showSettings && (
        <div className="flex items-center justify-between rounded-xl bg-card-soft/70 px-3 py-2">
          <span className="text-xs font-semibold text-ink-soft">Chime when time&apos;s up</span>
          <button
            onClick={() => onChange({ ...data, chime: !data.chime })}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              data.chime ? "bg-timer text-white" : "bg-black/10 text-ink-soft"
            }`}
          >
            {data.chime ? "On" : "Off"}
          </button>
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="relative h-[190px] w-[190px]">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
            <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="var(--card-bg-soft)" strokeWidth="12" />
            <circle
              cx="90"
              cy="90"
              r={RADIUS}
              fill="none"
              stroke={finished ? "var(--accent-behaviour)" : urgent ? "var(--accent-behaviour)" : "var(--accent-timer)"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashoffset}
              className={`transition-[stroke-dashoffset] duration-200 ${urgent ? "animate-glow" : ""}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-display text-[42px] font-bold leading-none tabular-nums ${finished ? "text-behaviour-ink" : "text-ink"}`}>
              {formatTime(remaining)}
            </span>
            {finished && <span className="mt-1 text-xs font-bold text-behaviour-ink">Time&apos;s up!</span>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => nudge(-30)}
            disabled={data.running}
            className="rounded-full bg-card-soft p-2 text-ink-soft hover:bg-black/10 disabled:opacity-30"
            title="-30s"
          >
            <Minus size={14} />
          </button>
          {!data.running ? (
            <button
              onClick={start}
              className="flex items-center gap-1.5 rounded-full bg-timer px-5 py-2 text-sm font-bold text-white shadow-sm hover:opacity-90"
            >
              <Play size={15} fill="currentColor" /> Start
            </button>
          ) : (
            <button
              onClick={pause}
              className="flex items-center gap-1.5 rounded-full bg-timer px-5 py-2 text-sm font-bold text-white shadow-sm hover:opacity-90"
            >
              <Pause size={15} fill="currentColor" /> Pause
            </button>
          )}
          <button
            onClick={() => nudge(30)}
            disabled={data.running}
            className="rounded-full bg-card-soft p-2 text-ink-soft hover:bg-black/10 disabled:opacity-30"
            title="+30s"
          >
            <Plus size={14} />
          </button>
        </div>
        <button
          onClick={reset}
          className="flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-ink"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        {QUICK_MINUTES.map((min) => (
          <button
            key={min}
            onClick={() => setDuration(min * 60)}
            disabled={data.running}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold disabled:opacity-30 ${
              data.totalSeconds === min * 60 ? "bg-timer text-white" : "bg-card-soft text-ink-soft hover:bg-black/10"
            }`}
          >
            {min}m
          </button>
        ))}
      </div>
    </div>
  );
}
