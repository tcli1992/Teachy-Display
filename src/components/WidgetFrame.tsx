"use client";

import { Rnd } from "react-rnd";
import { X, BookmarkPlus, ChevronDown, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { WidgetDef } from "@/lib/widgetRegistry";
import { Rect, Preset } from "@/lib/types";

const accentClasses: Record<WidgetDef["accent"], { bg: string; text: string; ring: string }> = {
  instructions: { bg: "bg-instructions", text: "text-instructions-ink", ring: "ring-instructions" },
  behaviour: { bg: "bg-behaviour", text: "text-behaviour-ink", ring: "ring-behaviour" },
  volume: { bg: "bg-volume", text: "text-volume-ink", ring: "ring-volume" },
  finished: { bg: "bg-finished", text: "text-finished-ink", ring: "ring-finished" },
  timer: { bg: "bg-timer", text: "text-timer-ink", ring: "ring-timer" },
};

interface WidgetFrameProps<T> {
  def: WidgetDef;
  rect: Rect;
  zIndex: number;
  onFocus: () => void;
  onChangeRect: (rect: Rect) => void;
  onClose: () => void;
  presets: Preset<T>[];
  onSavePreset: (name: string) => void;
  onLoadPreset: (preset: Preset<T>) => void;
  onDeletePreset: (id: string) => void;
  children: React.ReactNode;
}

export function WidgetFrame<T>({
  def,
  rect,
  zIndex,
  onFocus,
  onChangeRect,
  onClose,
  presets,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  children,
}: WidgetFrameProps<T>) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [naming, setNaming] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const accent = accentClasses[def.accent];
  const Icon = def.icon;

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setNaming(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <Rnd
      size={{ width: rect.width, height: rect.height }}
      position={{ x: rect.x, y: rect.y }}
      minWidth={280}
      minHeight={220}
      bounds="parent"
      dragHandleClassName="widget-drag-handle"
      style={{ zIndex }}
      onDragStart={onFocus}
      onResizeStart={onFocus}
      onDragStop={(_e, d) => onChangeRect({ ...rect, x: d.x, y: d.y })}
      onResizeStop={(_e, _dir, ref, _delta, pos) =>
        onChangeRect({
          width: parseInt(ref.style.width, 10),
          height: parseInt(ref.style.height, 10),
          x: pos.x,
          y: pos.y,
        })
      }
      onMouseDown={onFocus}
      className="animate-pop-in"
    >
      <div className="flex h-full w-full flex-col overflow-hidden rounded-card bg-card shadow-card ring-1 ring-black/5">
        {/* Tab header */}
        <div className={`widget-drag-handle flex cursor-grab items-center justify-between gap-2 px-4 py-2.5 active:cursor-grabbing ${accent.bg}`}>
          <div className="flex min-w-0 items-center gap-2">
            <Icon size={18} className={`${accent.text} shrink-0`} strokeWidth={2.4} />
            <span className={`truncate font-display text-[15px] font-semibold ${accent.text}`}>
              {def.label}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className={`flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-semibold ${accent.text} hover:bg-black/10`}
                title="Presets"
              >
                <BookmarkPlus size={15} />
                <ChevronDown size={12} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl bg-white p-1.5 text-ink shadow-card ring-1 ring-black/10">
                  {presets.length > 0 && (
                    <div className="mb-1 max-h-40 overflow-y-auto scrollbar-thin">
                      {presets.map((p) => (
                        <div key={p.id} className="group flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-black/5">
                          <button
                            className="flex-1 truncate text-left text-sm"
                            onClick={() => {
                              onLoadPreset(p);
                              setMenuOpen(false);
                            }}
                          >
                            {p.name}
                          </button>
                          <button
                            className="opacity-0 group-hover:opacity-100"
                            onClick={() => onDeletePreset(p.id)}
                            title="Delete preset"
                          >
                            <Trash2 size={13} className="text-ink-soft hover:text-behaviour" />
                          </button>
                        </div>
                      ))}
                      <div className="my-1 h-px bg-black/10" />
                    </div>
                  )}
                  {!naming ? (
                    <button
                      className="w-full rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-ink-soft hover:bg-black/5"
                      onClick={() => setNaming(true)}
                    >
                      + Save current as preset
                    </button>
                  ) : (
                    <form
                      className="flex items-center gap-1 p-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (nameDraft.trim()) {
                          onSavePreset(nameDraft.trim());
                          setNameDraft("");
                          setNaming(false);
                          setMenuOpen(false);
                        }
                      }}
                    >
                      <input
                        autoFocus
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        placeholder="Preset name…"
                        className="min-w-0 flex-1 rounded-md border border-black/10 px-2 py-1 text-sm outline-none focus:border-black/30"
                      />
                      <button type="submit" className="rounded-md bg-ink px-2 py-1 text-xs font-semibold text-card">
                        Save
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className={`rounded-full p-1 ${accent.text} hover:bg-black/10`}
              title="Close widget"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin p-4">{children}</div>
      </div>
    </Rnd>
  );
}
