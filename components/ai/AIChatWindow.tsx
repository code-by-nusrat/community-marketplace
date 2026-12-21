"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Info, Send, Sparkles, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import AIMessage, { type ChatMessage } from "./AIMessage";
import { DEMO_PRODUCTS, type AIProduct } from "./AIProductCard";

const WELCOME: ChatMessage = {
  id: "welcome-message",
  role: "assistant",
  content:
    "Hi! I'm Bechedaw Assistant. I can help you find products, compare prices, and answer marketplace questions. What are you looking for today?",
  time: "Now",
};

const SUGGESTIONS = [
  "Find used phones under 30,000 BDT.",
  "Show furniture available in Dhaka.",
  "Find affordable laptops.",
  "How can I become a seller?",
  "How does payment work?",
];

const DEMO_DISCLAIMER = " (Illustrative guidance only — no backend or AI is connected.)";

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Keyword-based sample replies. Nothing here calls an API or reads marketplace data. */
function getDemoReply(message: string): { content: string; products?: AIProduct[] } {
  const query = message.toLowerCase();

  if (/phone|iphone|mobile|smartphone|galaxy|redmi/.test(query)) {
    const budget = query.match(/(?:under|below|less than)\s*([\d,]+)/)?.[1];
    const max = budget ? Number(budget.replace(/,/g, "")) : undefined;
    const products = DEMO_PRODUCTS.filter(
      (product) => product.category === "Phones" && (max === undefined || product.price < max),
    ).slice(0, 3);
    return {
      content: `Demo answer: here are sample phone recommendations${
        max ? ` below ${max.toLocaleString("en-BD")} BDT` : ""
      }. These cards are illustrative only, not live Bechedaw listings.`,
      products,
    };
  }

  if (/furniture|desk|shelf|bookshelf|chair|sofa/.test(query)) {
    const products = DEMO_PRODUCTS.filter((product) => product.category === "Furniture").slice(0, 3);
    return {
      content:
        "Demo answer: here are sample furniture recommendations, including items in Dhaka. They are illustrative cards only, not live Bechedaw listings.",
      products,
    };
  }

  if (/laptop|notebook|computer|pc|affordable/.test(query)) {
    const products = [...DEMO_PRODUCTS]
      .filter((product) => product.category === "Laptops")
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
    return {
      content:
        "Demo answer: here are sample laptop recommendations sorted by a lower sample price. They are illustrative cards only, not live Bechedaw listings.",
      products,
    };
  }

  if (/seller|become|apply|business/.test(query)) {
    return {
      content: `Demo answer: register an account, choose the seller role, add your business details, then wait for admin approval before publishing listings.${DEMO_DISCLAIMER}`,
    };
  }

  if (/payment|pay|checkout|secure|refund/.test(query)) {
    return {
      content: `Demo answer: a buyer places an order and pays at checkout; after payment is confirmed the seller ships the item, the buyer marks it delivered, and delivered orders can be reviewed once.${DEMO_DISCLAIMER}`,
    };
  }

  if (/review|rating|feedback/.test(query)) {
    return {
      content: `Demo answer: buyers can leave one review for an order once it is marked delivered, so feedback stays tied to a real purchase.${DEMO_DISCLAIMER}`,
    };
  }

  return {
    content:
      "Demo answer: I can help you explore phones, furniture, laptops and marketplace questions. Try one of the suggested prompts below. Replies and product cards here use sample data only — they are not live listings.",
  };
}

export default function AIChatWindow({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const node = logRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    setMessages((current) => [
      ...current,
      { id: nextId("user"), role: "user", content: trimmed, time: nowTime() },
    ]);
    setInput("");
    setTyping(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const reply = getDemoReply(trimmed);
      setMessages((current) => [
        ...current,
        {
          id: nextId("assistant"),
          role: "assistant",
          content: reply.content,
          products: reply.products,
          time: nowTime(),
        },
      ]);
      setTyping(false);
      timerRef.current = null;
    }, 700);
  }

  function clearChat() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTyping(false);
    setMessages([WELCOME]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <section
      id="bechedaw-assistant-window"
      role="dialog"
      aria-label="Bechedaw Assistant chat"
      aria-modal="false"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "absolute right-0 bottom-full z-50 mb-3 flex h-[min(72vh,620px)] w-[calc(100vw-1.5rem)] max-w-[390px] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-[#BFE7F1] bg-white shadow-2xl shadow-[#03161D]/25 transition-[opacity,transform,visibility] duration-300 ease-out",
        "motion-reduce:transition-none",
        open
          ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
          : "pointer-events-none invisible translate-y-3 scale-95 opacity-0",
      )}
    >
      <header className="flex shrink-0 items-center gap-3 bg-[#002F39] px-4 py-3 text-white">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#48CAE4] text-[#03161D]">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-extrabold">Bechedaw Assistant</h2>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-black tracking-wide uppercase text-[#BFE7F1]">
              Demo
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#BFE7F1]">
            <span className="size-2 rounded-full bg-emerald-400 ring-2 ring-emerald-400/20" />
            Online · frontend preview
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={clearChat}
          title="Clear chat"
          aria-label="Clear chat"
          className="size-8 shrink-0 cursor-pointer rounded-lg text-[#BFE7F1] hover:bg-white/10 hover:text-white"
        >
          <Trash2 className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          title="Close chat"
          aria-label="Close chat"
          className="size-8 shrink-0 cursor-pointer rounded-lg text-[#BFE7F1] hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </Button>
      </header>

      <div className="flex shrink-0 items-start gap-2 border-b border-[#E0E9EC] bg-[#EAF8FC] px-4 py-2 text-[11px] leading-4 text-[#0A6A83]">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <p>
          UI demo only. Replies and product cards use sample data — no AI, backend, or live listings
          are connected.
        </p>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="flex-1 space-y-4 overflow-y-auto bg-[#F6FAFB] px-3 py-4 sm:px-4"
      >
        {messages.map((message) => (
          <AIMessage key={message.id} message={message} />
        ))}

        {typing ? (
          <div className="flex items-start gap-2" aria-live="polite">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-full bg-[#48CAE4] text-[#03161D]"
              aria-hidden
            >
              <Bot className="size-4" />
            </span>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-white px-3.5 py-3 ring-1 ring-[#E0E9EC]">
              <span className="size-1.5 animate-bounce rounded-full bg-[#0A6A83] motion-reduce:animate-none" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#0A6A83] [animation-delay:150ms] motion-reduce:animate-none" />
              <span className="size-1.5 animate-bounce rounded-full bg-[#0A6A83] [animation-delay:300ms] motion-reduce:animate-none" />
              <span className="sr-only">Bechedaw Assistant is typing</span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-[#E0E9EC] bg-white px-3 pt-2.5">
        <p className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Suggested prompts
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => sendMessage(suggestion)}
              disabled={typing}
              className="shrink-0 cursor-pointer rounded-full border border-[#BFE7F1] bg-[#F6FAFB] px-3 py-1.5 text-[11px] font-semibold text-[#0A6A83] transition-colors hover:border-[#48CAE4] hover:bg-[#EAF8FC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <form
        className="flex shrink-0 items-center gap-2 border-t border-[#E0E9EC] bg-white p-3"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(input);
        }}
      >
        <Input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about products or Bechedaw..."
          aria-label="Message Bechedaw Assistant"
          maxLength={500}
          className="h-11 min-w-0 flex-1 rounded-xl border-[#DFE9EC] bg-[#FAFCFD] text-sm"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || typing}
          aria-label="Send message"
          className="size-11 shrink-0 cursor-pointer rounded-xl bg-[#48CAE4] text-[#03161D] hover:bg-[#90E0EF] disabled:opacity-50"
        >
          <Send className="size-5" />
        </Button>
      </form>
    </section>
  );
}
