"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { ChecklistData } from "@/lib/types";
import { newId } from "@/lib/storage";

const EMOJI_CHOICES = ["📖", "✏️", "❓", "🔢", "🎨", "📚", "🧩", "🔍", "🧠", "✅", "🎧", "🖍️", "📝", "🌟", "🧮"];

export function ChecklistWidget({
  data,
  onChange,
}: {
  data: ChecklistData;
  onChange: (data: ChecklistData) => void;
}) {
  const [pickerFor, setPickerFor] = useState<string | null>(null);

  function updateItem(id: string, patch: Partial<ChecklistData["items"][number]>) {
    onChange({ ...data, items: data.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
  }
  function removeItem(id: string) {
    onChange({ ...data, items: data.items.filter((it) => it.id !== id) });
  }
  function addItem() {
    onChange({ ...data, items: [...data.items, { id: newId(), text: "New step", emoji: "✅" }] });
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <input
        value={data.title}
        onChange={(e) => onChange({ ...data, title: e.target.value })}
        className="font-display text-xl font-bold text-ink outline-none placeholder:text-ink-soft/50"
        placeholder="Title"
      />
      <ul className="flex flex-1 flex-col gap-2">
        {data.items.map((item) => (
          <li key={item.id} className="group flex items-start gap-2 rounded-xl bg-card-soft/70 px-2.5 py-2">
            <button
              onClick={() => setPickerFor(pickerFor === item.id ? null : item.id)}
              className="relative shrink-0 text-xl leading-none"
              title="Change icon"
            >
              {item.emoji}
              {pickerFor === item.id && (
                <div className="absolute left-0 top-full z-50 mt-1 grid w-48 grid-cols-5 gap-1 rounded-xl bg-white p-2 shadow-card ring-1 ring-black/10">
                  {EMOJI_CHOICES.map((em) => (
                    <button
                      key={em}
                      className="rounded-md p-1 text-lg hover:bg-black/5"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateItem(item.id, { emoji: em });
                        setPickerFor(null);
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </button>
            <textarea
              value={item.text}
              onChange={(e) => updateItem(item.id, { text: e.target.value })}
              rows={1}
              className="min-w-0 flex-1 resize-none bg-transparent text-[15px] leading-snug text-ink outline-none"
            />
            <button
              onClick={() => removeItem(item.id)}
              className="mt-0.5 shrink-0 rounded-full p-0.5 text-ink-soft/0 hover:bg-black/10 hover:text-ink-soft group-hover:text-ink-soft/60"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
      <button
        onClick={addItem}
        className="flex items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink-soft/25 py-1.5 text-sm font-semibold text-ink-soft hover:border-ink-soft/40 hover:text-ink"
      >
        <Plus size={15} /> Add step
      </button>
    </div>
  );
}
