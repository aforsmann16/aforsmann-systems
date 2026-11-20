"use client";
// S3-AC14: "Answers cleared. Undo", shown for a few seconds after Clear.
import { useEffect } from "react";

export const UNDO_SECONDS = 5;

export function UndoToast({ onUndo, onTimeout }: { onUndo: () => void; onTimeout: () => void }) {
  // Disappears on its own after UNDO_SECONDS. Leaving the page also cancels the timer.
  useEffect(() => {
    const timer = setTimeout(onTimeout, UNDO_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [onTimeout]);

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 flex w-[calc(100%-2rem)] max-w-[368px] -translate-x-1/2 items-center justify-between rounded-xl bg-ink px-4 py-3 text-white shadow-lg"
    >
      <span>Answers cleared.</span>
      <button type="button" onClick={onUndo} className="font-bold text-[#9fd8f2] underline">
        Undo
      </button>
    </div>
  );
}
