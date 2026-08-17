import { ClipboardList, HeartHandshake, Volume2, PartyPopper, TimerIcon, LucideIcon } from "lucide-react";
import { newId } from "./storage";
import {
  WidgetType,
  ChecklistData,
  BehaviourData,
  VolumeData,
  TimerData,
} from "./types";

export interface WidgetDef {
  type: WidgetType;
  label: string;
  icon: LucideIcon;
  accent: "instructions" | "behaviour" | "volume" | "finished" | "timer";
  defaultRect: { width: number; height: number };
  makeDefaultData: () => unknown;
}

export const WIDGET_DEFS: Record<WidgetType, WidgetDef> = {
  timer: {
    type: "timer",
    label: "Timer",
    icon: TimerIcon,
    accent: "timer",
    defaultRect: { width: 320, height: 380 },
    makeDefaultData: (): TimerData => ({
      title: "Timer",
      totalSeconds: 300,
      remainingAtPause: 300,
      running: false,
      targetEndTime: null,
      chime: true,
    }),
  },
  instructions: {
    type: "instructions",
    label: "Instructions",
    icon: ClipboardList,
    accent: "instructions",
    defaultRect: { width: 420, height: 360 },
    makeDefaultData: (): ChecklistData => ({
      title: "What to do",
      items: [
        { id: newId(), text: "Get out your book and pencil", emoji: "📖" },
        { id: newId(), text: "Write the date and title", emoji: "✏️" },
        { id: newId(), text: "Answer questions 1–5", emoji: "❓" },
      ],
    }),
  },
  behaviour: {
    type: "behaviour",
    label: "Behaviour",
    icon: HeartHandshake,
    accent: "behaviour",
    defaultRect: { width: 420, height: 300 },
    makeDefaultData: (): BehaviourData => {
      const options = [
        { id: newId(), label: "Silent", emoji: "🤫" },
        { id: newId(), label: "Whisper", emoji: "🗣️" },
        { id: newId(), label: "Partner Talk", emoji: "👥" },
        { id: newId(), label: "Group Work", emoji: "👨‍👩‍👧‍👦" },
      ];
      return { title: "Right now we are", options, activeId: options[0].id };
    },
  },
  volume: {
    type: "volume",
    label: "Volume",
    icon: Volume2,
    accent: "volume",
    defaultRect: { width: 360, height: 300 },
    makeDefaultData: (): VolumeData => ({
      title: "Volume Check",
      stars: 5,
      sensitivity: 50,
      listening: false,
      lastResetAt: Date.now(),
    }),
  },
  finished: {
    type: "finished",
    label: "Finished?",
    icon: PartyPopper,
    accent: "finished",
    defaultRect: { width: 420, height: 360 },
    makeDefaultData: (): ChecklistData => ({
      title: "If you finish early",
      items: [
        { id: newId(), text: "Read your book quietly", emoji: "📚" },
        { id: newId(), text: "Practise times tables", emoji: "🔢" },
        { id: newId(), text: "Free draw on scrap paper", emoji: "🎨" },
      ],
    }),
  },
};

export const WIDGET_ORDER: WidgetType[] = ["timer", "instructions", "behaviour", "volume", "finished"];
