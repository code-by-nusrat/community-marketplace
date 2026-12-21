"use client";

import { useCallback, useState } from "react";
import { MessageCircle, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/utils";

import AIChatWindow from "./AIChatWindow";

/** Floating entry point for the frontend-only Bechedaw Assistant demo. */
export default function AIChatButton() {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((current) => !current), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AIChatWindow open={open} onClose={close} />

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="bechedaw-assistant-window"
        aria-label={
          open ? "Close Bechedaw Assistant chat" : "Open Bechedaw Assistant chat"
        }
        className={cn(
          "group inline-flex h-14 cursor-pointer items-center gap-2.5 rounded-full bg-[#002F39] py-1.5 pr-4 pl-1.5 text-white shadow-xl shadow-[#03161D]/25 ring-1 ring-white/10 transition-all duration-300",
          "hover:-translate-y-0.5 hover:bg-[#004653] focus-visible:ring-3 focus-visible:ring-[#48CAE4]/60",
          "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        )}
      >
        <span
          className={cn(
            "relative grid size-11 shrink-0 place-items-center rounded-full transition-all duration-300 motion-reduce:transition-none",
            open
              ? "bg-white/10 text-white"
              : "bg-[#48CAE4] text-[#03161D] group-hover:rotate-6",
          )}
          aria-hidden
        >
          {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
          {!open ? (
            <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#002F39]" />
          ) : null}
        </span>

        <span className="flex flex-col items-start leading-tight">
          <span className="text-[13px] font-extrabold sm:text-sm">Bechedaw Assistant</span>
          <span className="text-[10px] text-[#BFE7F1] sm:text-[11px]">
            {open ? "Click to close" : "Ask me anything"}
          </span>
        </span>

        {!open ? (
          <Sparkles className="hidden size-4 text-[#48CAE4] sm:block" aria-hidden />
        ) : null}
      </button>
    </div>
  );
}
