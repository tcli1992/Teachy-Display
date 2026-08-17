export type WidgetType = "instructions" | "behaviour" | "volume" | "finished" | "timer";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WidgetInstance {
  instanceId: string;
  type: WidgetType;
  rect: Rect;
  zIndex: number;
  data: unknown;
}

/* ---------- Instructions & Finished share this shape ---------- */
export interface ChecklistItem {
  id: string;
  text: string;
  emoji: string;
}
export interface ChecklistData {
  title: string;
  items: ChecklistItem[];
}

/* ---------- Behaviour ---------- */
export interface BehaviourOption {
  id: string;
  label: string;
  emoji: string;
}
export interface BehaviourData {
  title: string;
  options: BehaviourOption[];
  activeId: string;
}

/* ---------- Volume ---------- */
export interface VolumeData {
  title: string;
  stars: number;
  sensitivity: number; // 0-100, higher = more sensitive (trips sooner)
  listening: boolean;
  lastResetAt: number;
}

/* ---------- Timer ---------- */
export interface TimerData {
  title: string;
  totalSeconds: number; // the set duration
  remainingAtPause: number; // seconds left, valid when not running
  running: boolean;
  targetEndTime: number | null; // epoch ms, valid when running
  chime: boolean;
}

export interface Preset<T> {
  id: string;
  name: string;
  data: T;
}
