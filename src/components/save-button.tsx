"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";

const KEY = "saved-properties";

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Saves a listing in this browser (no account needed). */
export function SaveButton({ id }: { id: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(read().includes(id)), [id]);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save property"}
      onClick={() => {
        const list = read();
        const next = saved ? list.filter((x) => x !== id) : [...list, id];
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {}
        setSaved(!saved);
      }}
      className="grid size-10 place-items-center rounded-full hover:bg-black/5"
    >
      <Bookmark className={`size-6 ${saved ? "fill-ink" : ""}`} strokeWidth={1.6} />
    </button>
  );
}
