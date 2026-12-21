"use client";

import { Bot, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

import AIProductCard, { type AIProduct } from "./AIProductCard";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AIProduct[];
  time: string;
};

export default function AIMessage({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full items-start gap-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser ? (
        <span
          className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#48CAE4] text-[#03161D] shadow-sm"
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
            : "rounded-tl-sm bg-[#F0F8FA] text-[#24434C] ring-1 ring-[#E0E9EC]",
        )}
      >
        <div
          className={cn(
            "mb-1 flex items-center gap-1.5 text-[10px] font-bold",
            isUser ? "justify-end text-white/60" : "text-[#0A6A83]",
          )}
        >
          {isUser ? (
            <span className="uppercase tracking-wider">You</span>
          ) : (
            <>
              <span>Bechedaw Assistant</span>
              <span className="rounded bg-[#DFF2F7] px-1.5 py-0.5 text-[9px] font-black tracking-wide uppercase">
                Demo
              </span>
            </>
          )}
          <span className={cn("font-medium", isUser ? "text-white/40" : "text-slate-400")}>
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
