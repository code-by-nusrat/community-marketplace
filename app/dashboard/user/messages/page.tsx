"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Heart, MessageCircle, Send, Sparkles, Tag } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { subscribeToStream } from "@/lib/api";
import {
  formatDate,
  messagesApi,
  type ChatMessage,
  type Conversation,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const avatarColors = [
  "from-[#0096C7] to-[#48CAE4]",
  "from-emerald-500 to-teal-400",
  "from-amber-500 to-orange-400",
  "from-violet-500 to-fuchsia-400",
];

/* Little icons that drift up behind the chat. */
const FLOATERS = [
  { Icon: MessageCircle, left: "8%", size: 34, duration: 13, delay: 0, color: "text-[#0096C7]" },
  { Icon: Tag, left: "24%", size: 26, duration: 16, delay: 3, color: "text-amber-500" },
  { Icon: Heart, left: "43%", size: 22, duration: 12, delay: 6, color: "text-pink-500" },
  { Icon: Sparkles, left: "61%", size: 30, duration: 15, delay: 1.5, color: "text-violet-500" },
  { Icon: MessageCircle, left: "77%", size: 24, duration: 18, delay: 8, color: "text-emerald-500" },
  { Icon: Tag, left: "91%", size: 28, duration: 14, delay: 4.5, color: "text-[#48CAE4]" },
];

function ChatBackdrop() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-linear-to-br from-[#EAF9FC] via-white to-[#FFF4E6]">
      {[
        "-top-16 -left-16 size-64 bg-[#48CAE4]/30",
        "top-1/3 -right-20 size-72 bg-violet-300/25",
        "-bottom-24 left-1/3 size-72 bg-pink-300/25",
      ].map((blob, i) => (
        <motion.div
          key={blob}
          className={`absolute rounded-full blur-3xl ${blob}`}
          animate={reduce ? undefined : { x: [0, 50, -30, 0], y: [0, -40, 30, 0], scale: [1, 1.15, 0.92, 1] }}
          transition={{ duration: 11 + i * 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.div
        className="absolute -inset-5 bg-[radial-gradient(#B9E4EE_1.2px,transparent_1.2px)] bg-size-[20px_20px]"
        animate={reduce ? undefined : { x: [0, 20], y: [0, 20] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
      {!reduce &&
        FLOATERS.map(({ Icon, left, size, duration, delay, color }, i) => (
          <motion.span
            key={i}
            className={`absolute ${color}`}
            style={{ left }}
            initial={{ top: "105%", opacity: 0, rotate: 0 }}
            animate={{ top: "-12%", opacity: [0, 0.35, 0.35, 0], rotate: i % 2 ? 40 : -40 }}
            transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
          >
            <Icon style={{ width: size, height: size }} />
          </motion.span>
        ))}
    </div>
  );
}

export default function MessagesPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const pathname = usePathname(); // /messages or a dashboard messages route
  const inDashboard = pathname.startsWith("/dashboard");
  const { data: session, isPending } = authClient.useSession();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, router, pathname]);

  const loadMessages = useCallback(async (conversationId: string) => {
    try {
      const data = await messagesApi.messages(conversationId);
      setMessages(data.messages);
      setActiveConversation(data.conversation);
      setConversations((prev) =>
        prev.map((c) => (c._id === conversationId ? { ...c, ...data.conversation, unread: 0 } : c)),
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load this conversation.");
    }
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    void (async () => {
      try {
        const { conversations: items } = await messagesApi.conversations();
        if (cancelled) return;
        setConversations(items);
        const requested = new URLSearchParams(window.location.search).get("conversation");
        const chosen = items.find((c) => c._id === requested)?._id ?? items[0]?._id ?? null;
        if (chosen) {
          setSelectedId(chosen);
          await loadMessages(chosen);
        }
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : "Could not load your inbox.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user, loadMessages]);

  useEffect(() => {
    const box = scrollRef.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages.length, selectedId]);

  // Near-real-time inbox and message updates over SSE (with fallback refresh on tab focus).
  useEffect(() => {
    if (!session?.user) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void subscribeToStream("/messages/stream", (event, data) => {
      if (cancelled) return;
      if (event === "ready") setLive(true);
      if (event === "update") {
        const updated = (data as { conversations?: Conversation[] }).conversations ?? [];
        setConversations(updated);
        if (selectedId && updated.some((c) => c._id === selectedId)) {
          void loadMessages(selectedId);
        }
      }
    }).then((fn) => {
      if (cancelled) fn();
      else cleanup = fn;
    });
    const onFocus = () => {
      void messagesApi
        .conversations()
        .then(({ conversations: items }) => setConversations(items))
        .catch(() => undefined);
      if (selectedId) void loadMessages(selectedId);
    };
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      cleanup?.();
      window.removeEventListener("focus", onFocus);
    };
  }, [session?.user, selectedId, loadMessages]);

  async function handleSelect(id: string) {
    setSelectedId(id);
    window.history.replaceState(null, "", `${pathname}?conversation=${encodeURIComponent(id)}`);
    await loadMessages(id);
  }

  async function handleSend(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !selectedId) return;
    setSending(true);
    try {
      const { message } = await messagesApi.send(selectedId, body);
      setMessages((prev) => (prev.some((m) => m._id === message._id) ? prev : [...prev, message]));
      setDraft("");
      setConversations((prev) =>
        prev.map((c) =>
          c._id === selectedId
            ? { ...c, lastMessage: body, lastMessageAt: message.createdAt, lastSenderId: message.senderId }
            : c,
        ),
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  if (isPending || !session?.user) {
    return <p className="p-8 text-sm text-slate-500">Loading your inbox...</p>;
  }

  const currentUserId = session.user.id;
  const otherName =
    activeConversation?.otherParty?.name ??
    conversations.find((c) => c._id === selectedId)?.otherParty?.name ??
    "Bechedaw member";

  return (
    <div className={inDashboard ? "mx-auto max-w-7xl pb-28" : "mx-auto max-w-7xl px-4 pt-8 pb-28 sm:px-6 lg:px-8"}>
      {!inDashboard && (
        <Link
          href="/listings"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B9E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#087F98] hover:bg-[#EAF9FC]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>
      )}

      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 text-[#00252D] ring-1 ring-[#D7EEF4] md:p-8">
        <div aria-hidden className="absolute -top-16 -right-8 h-48 w-48 rounded-full bg-[#48CAE4]/30 blur-2xl" />
        <motion.div aria-hidden className="absolute -bottom-6 right-24" animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-12, 4, -12] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
          <MessageCircle className="h-32 w-32 text-[#0096C7]/15" />
        </motion.div>
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#087F98] uppercase">In-app chat</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">Messages</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600">Chat directly with users and sellers on a listing.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white shadow-sm px-3 py-1.5 text-xs font-semibold">
            <span className={`size-2 rounded-full ${live ? "animate-pulse bg-emerald-400" : "bg-amber-400"}`} />
            {live ? "Live updates on" : "Connecting..."}
          </span>
        </div>
      </div>

      <div className="mt-6 grid min-h-[460px] overflow-hidden rounded-3xl border-2 border-[#B9E8F0] bg-white shadow-sm lg:grid-cols-[320px_1fr]">
        {/* Conversation list */}
        <aside className="border-b border-[#E6F0F3] bg-[#F7FBFC] lg:border-r lg:border-b-0">
          <div className="border-b border-[#E6F0F3] px-5 py-4 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Conversations ({conversations.length})
          </div>
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading conversations...</p>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="mx-auto h-9 w-9 text-[#9CC4CE]" />
              <p className="mt-3 text-sm font-semibold text-[#24434C]">No conversations yet</p>
              <p className="mt-1 text-xs text-slate-500">Open any listing and choose “Message seller” to start.</p>
            </div>
          ) : (
            <ul className="max-h-[560px] overflow-y-auto">
              {conversations.map((conversation, index) => {
                const active = conversation._id === selectedId;
                return (
                  <motion.li
                    key={conversation._id}
                    initial={reduce ? false : { opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(index, 8) * 0.06 }}
                  >
                    <button
                      type="button"
                      onClick={() => void handleSelect(conversation._id)}
                      className={`flex w-full items-start gap-3 border-b border-l-4 border-b-[#EFF5F7] px-4 py-4 text-left transition ${
                        active ? "border-l-[#0096C7] bg-[#E8F9FC]" : "border-l-transparent hover:bg-white"
                      }`}
                    >
                      <div className={`grid size-11 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br font-black text-white shadow-sm ${avatarColors[index % avatarColors.length]}`}>
                        {conversation.otherParty?.name?.charAt(0).toUpperCase() ?? "B"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#00252D]">
                            {conversation.otherParty?.name ?? "Bechedaw member"}
                          </p>
                          {(conversation.unread ?? 0) > 0 && (
                            <span className="rounded-full bg-[#0096C7] px-2 py-0.5 text-[11px] font-bold text-white">
                              {conversation.unread}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs font-semibold text-[#087F98]">
                          {conversation.listingTitle}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {conversation.lastMessage || "Start the conversation"}
                        </p>
                      </div>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Chat pane */}
        <section className="flex min-h-[460px] flex-col">
          {activeConversation ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6F0F3] px-6 py-4">
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold text-[#00252D]">
                    {otherName}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    About <Link href={`/listings/${activeConversation.listingId}`} className="font-semibold text-[#087F98] hover:underline">{activeConversation.listingTitle}</Link>
                  </p>
                </div>
                <Link
                  href={`/listings/${activeConversation.listingId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#B9E8F0] px-3 py-2 text-xs font-semibold text-[#087F98] hover:bg-[#EAF9FC]"
                >
                  <Sparkles className="h-3.5 w-3.5" /> View listing
                </Link>
              </div>

              <div className="relative flex-1">
                <ChatBackdrop />
                <div ref={scrollRef} className="relative h-[340px] space-y-3 overflow-y-auto px-4 py-6 sm:px-6 lg:h-full lg:min-h-[280px] lg:max-h-[360px]">
                {messages.length === 0 ? (
                  <div className="grid place-items-center py-20 text-center">
                    <MessageCircle className="h-10 w-10 text-[#9CC4CE]" />
                    <p className="mt-3 text-sm font-semibold text-[#24434C]">Say hello</p>
                    <p className="mt-1 text-xs text-slate-500">Ask about condition, pickup, or delivery.</p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const mine = message.senderId === currentUserId;
                    return (
                      <motion.div
                        key={message._id}
                        initial={reduce ? false : { opacity: 0, y: 14, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                            mine
                              ? "rounded-br-none bg-linear-to-br from-[#0096C7] to-[#48CAE4] text-white"
                              : "rounded-bl-none border border-[#E6F0F3] bg-white text-[#00252D]"
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-6 [overflow-wrap:anywhere]">{message.body}</p>
                          <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-slate-400"}`}>
                            {formatDate(message.createdAt)}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })
                )}
                </div>
              </div>

              <form onSubmit={handleSend} className="flex items-end gap-3 border-t border-[#E6F0F3] bg-white p-4">
                <textarea
                  aria-label="Message"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend(e);
                    }
                  }}
                  rows={2}
                  maxLength={2000}
                  placeholder="Write a message... (Enter to send, Shift+Enter for a new line)"
                  className="min-h-12 flex-1 resize-none rounded-xl border border-[#DCE9ED] bg-[#FAFCFD] px-4 py-3 text-sm text-[#00252D] outline-none focus:border-[#45C7DF] focus:ring-2 focus:ring-[#45C7DF]/25"
                />
                <motion.button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  whileHover={reduce ? undefined : { y: -4, scale: 1.05 }}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  className="inline-flex h-12 shrink-0 -translate-y-2 cursor-pointer items-center gap-2 self-center rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 text-sm font-bold text-white shadow-lg shadow-[#48CAE4]/50 transition-[filter,background] hover:brightness-110 disabled:cursor-not-allowed disabled:from-[#6FBFD8] disabled:to-[#90E0EF]"
                >
                  <motion.span
                    aria-hidden
                    animate={reduce || !draft.trim() ? { x: 0, y: 0 } : { x: [0, 4, 0], y: [0, -4, 0] }}
                    transition={{ duration: 1, repeat: draft.trim() ? Infinity : 0 }}
                  >
                    <Send className="h-4 w-4" />
                  </motion.span>
                  {sending ? "Sending..." : "Send"}
                </motion.button>
              </form>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-10 text-center">
              <div>
                <MessageCircle className="mx-auto h-12 w-12 text-[#9CC4CE]" />
                <p className="mt-4 text-lg font-bold text-[#00252D]">Select a conversation</p>
                <p className="mt-1 text-sm text-slate-500">Your user and seller chats will appear here.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}