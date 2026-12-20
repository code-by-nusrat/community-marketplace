"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { assistantApi, formatMoney, type Listing } from "@/lib/dashboard-api";

type Msg = { role: "user" | "assistant"; content: string; listings?: Listing[] };

const STARTER: Msg = {
  role: "assistant",
  content:
    "Hi, I’m Bechedaw Assistant. Ask me how to buy or sell, or tell me what you’re looking for (category, budget, location) and I’ll suggest real listings from Bechedaw.",
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([STARTER]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    const message = input.trim();
    if (!message || loading) return;
    const nextHistory = messages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    try {
      const data = await assistantApi.chat({ message, history: nextHistory });
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, listings: data.listings ?? [] }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: err instanceof Error ? err.message : "I couldn’t answer right now. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F6FAFB] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#149BB5]">BECHEDAW ASSISTANT</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D]">How can I help<span className="text-[#45C7DF]">?</span></h1>
          <p className="mt-2 text-sm text-slate-500">Ask about buying, selling, or find products from real marketplace listings.</p>
        </div>

        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-0">
            <div className="max-h-[60vh] space-y-4 overflow-y-auto p-5">
              {messages.map((msg, i) => (
                <div key={i} className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className={msg.role === "user" ? "max-w-[85%] rounded-2xl rounded-tr-md bg-[#002F39] px-4 py-3 text-sm text-white" : "max-w-[85%] rounded-2xl rounded-tl-md bg-[#F0F8FA] px-4 py-3 text-sm text-[#24434C]"}>
                    {msg.role === "assistant" && (
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#0E7C99]"><Bot className="h-4 w-4" /> Bechedaw Assistant</div>
                    )}
                    <p className="whitespace-pre-line leading-6">{msg.content}</p>
                    {msg.listings && msg.listings.length > 0 && (
                      <div className="mt-3 grid gap-2">
                        {msg.listings.map((item) => (
                          <Link key={item._id} href={`/listings/${item._id}`} className="flex items-center gap-3 rounded-xl border border-[#D7E9EE] bg-white p-3 hover:border-[#9FD5E0]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={(item as Listing & { image?: string }).image || item.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=200&q=60"} alt="" className="h-14 w-14 rounded-lg object-cover bg-[#EEF6F8]" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-[#00252D]">{item.title}</p>
                              <p className="text-xs text-slate-500">{item.location} · {item.condition}</p>
                              <p className="text-sm font-bold text-[#0D8AA6]">{formatMoney(item.price)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-md bg-[#F0F8FA] px-4 py-3 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 animate-pulse text-[#149BB5]" /> Thinking...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#EAF0F2] p-4">
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send();
                }}
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. I need a used laptop under 30000 in Dhaka"
                  className="h-11 rounded-xl border-[#DFE9EC]"
                  maxLength={1000}
                />
                <Button type="submit" disabled={loading || !input.trim()} className="h-11 rounded-xl bg-[#002F39] px-5 text-white hover:bg-[#004653] disabled:opacity-60">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
              <p className="mt-2 text-[11px] text-slate-400">Suggestions are based on real Bechedaw listings. Prices and availability come from the catalog.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
