"use client";

import { Bot, UserRound } from "lucide-react";

import type { AIAssistantListing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

import AIProductCard from "./AIProductCard";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AIAssistantListing[];
  time: string;
  tone?: "error";
};

export default function AIMessage({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full items-start gap-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser ? (
        <span
          className={cn(
            "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full shadow-sm",
            message.tone === "error" ? "bg-amber-100 text-amber-700" : "bg-[#48CAE4] text-[#03161D]",
          )}
          aria-hidden
        >
          <Bot className="size-4" />
        </span>
      ) : null}

      <div
        className={cn(
          "min-w-0 max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 shadow-sm",
          isUser
            ? "rounded-tr-sm bg-[#002F39] text-white"
            : message.tone === "error"
              ? "rounded-tl-sm bg-amber-50 text-amber-900 ring-1 ring-amber-200"
              : "rounded-tl-sm bg-[#F0F8FA] text-[#24434C] ring-1 ring-[#E0E9EC]",
        )}
      >
        <div
          className={cn(
            "mb-1 flex items-center gap-1.5 text-[10px] font-bold",
            isUser
              ? "justify-end text-white/60"
              : message.tone === "error"
                ? "text-amber-700"
                : "text-[#0A6A83]",
          )}
        >
          {isUser ? (
            <span className="uppercase tracking-wider">You</span>
          ) : (
            <>
              <span>Bechedaw Assistant</span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[9px] font-black tracking-wide uppercase",
                  message.tone === "error" ? "bg-amber-100" : "bg-[#DFF2F7]",
                )}
              >
                {message.tone === "error" ? "Notice" : "AI"}
              </span>
            </>
          )}
          <span className={cn("font-medium", isUser ? "text-white/40" : "opacity-60")}>
            · {message.time}
          </span>
        </div>

        <p className="whitespace-pre-line break-words">{message.content}</p>

        {message.products?.length ? (
          <div className="mt-3 space-y-2">
            {message.products.map((product) => (
              <AIProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}
      </div>

      {isUser ? (
        <span
          className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#DFF2F7] text-[#0A6A83]"
          aria-hidden
        >
          <UserRound className="size-4" />
        </span>
      ) : null}
    </div>
  );
}
