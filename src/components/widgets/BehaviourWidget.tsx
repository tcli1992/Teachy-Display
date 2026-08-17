"use client";

import { Plus, X, Pencil, Check } from "lucide-react";
import { useState } from "react";
import { BehaviourData } from "@/lib/types";
import { newId } from "@/lib/storage";

const EMOJI_CHOICES = ["🤫", "🗣️", "👥", "👨‍👩‍👧‍👦", "🚶", "🪑", "✋", "🎧", "🤝", "🧍"];

export function BehaviourWidget({
  data,
  onChange,
}: {
  data: BehaviourData;
  onChange: (data: BehaviourData) => void;
}) {
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  function addOption() {
    const opt = { id: newId(), label: "New expectation", emoji: "✅" };
    onChange({ ...data, options: [...data.options, opt] });
  }
  function removeOption(id: string) {
    const options = data.options.filter((o) => o.id !== id);
    onChange({ ...data, options, activeId: data.activeId === id ? options[0]?.id ?? "" : data.activeId });
  }
  function updateOption(id: string, patch: Partial<BehaviourData["options"][number]>) {
    onChange({ ...data, options: data.options.map((o) => (o.id === id ? { ...o, ...patch } : o)) });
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
          onClick={() => setEditing((v) => !v)}
          className={`shrink-0 rounded-full p-1.5 ${editing ? "bg-behaviour/20 text-behaviour-ink" : "text-ink-soft hover:bg-black/5"}`}
          title={editing ? "Done editing" : "Edit options"}
        >
          {editing ? <Check size={14} /> : <Pencil size={14} />}
        </button>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2.5 content-start">
        {data.options.map((opt) => {
          const active = opt.id === data.activeId;
          return (
            <div key={opt.id} className="group relative">
              <button
                onClick={() => onChange({ ...data, activeId: opt.id })}
                className={`flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-center transition-all ${
                  active
                    ? "border-behaviour bg-behaviour/15 shadow-sm"
                    : "border-transparent bg-card-soft/70 opacity-70 hover:opacity-100"
                }`}
              >
                <span
                  className="text-3xl leading-none"
                  onClick={(e) => {
                    if (!editing) return;
                    e.stopPropagation();
                    setPickerFor(pickerFor === opt.id ? null : opt.id);
                  }}
                >
                  {opt.emoji}
                </span>
                {editing ? (
                  <input
                    value={opt.label}
                    onChange={(e) => updateOption(opt.id, { label: e.target.value })}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full bg-transparent text-center text-sm font-semibold text-ink outline-none"
                  />
                ) : (
                  <span className="text-sm font-semibold text-ink">{opt.label}</span>
                )}
              </button>
              {editing && (
                <button
                  onClick={() => removeOption(opt.id)}
                  className="absolute -right-1 -top-1 rounded-full bg-white p-0.5 text-ink-soft opacity-0 shadow ring-1 ring-black/10 group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
              )}
              {editing && pickerFor === opt.id && (
                <div className="absolute left-0 top-full z-50 mt-1 grid w-40 grid-cols-5 gap-1 rounded-xl bg-white p-2 shadow-card ring-1 ring-black/10">
                  {EMOJI_CHOICES.map((em) => (
                    <button
                      key={em}
                      className="rounded-md p-1 text-base hover:bg-black/5"
                      onClick={() => {
                        updateOption(opt.id, { emoji: em });
                        setPickerFor(null);
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {editing && (
        <button
          onClick={addOption}
          className="flex items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink-soft/25 py-1.5 text-sm font-semibold text-ink-soft hover:border-ink-soft/40 hover:text-ink"
        >
          <Plus size={15} /> Add option
        </button>
      )}
    </div>
  );
}
