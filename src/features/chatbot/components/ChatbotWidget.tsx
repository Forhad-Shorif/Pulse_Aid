"use client";

import {
  Bot,
  Check,
  Copy,
  Info,
  Send,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api/client";
import { copyToClipboard } from "@/lib/utils/clipboard";

import { sendChatMessage } from "../api";
import type { ChatHistoryItem, ChatLocale, ChatMessage, ChatRole } from "../types";

const CHAT_STORAGE_KEY = "pulseaid_chat_history";
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_ITEMS = 12;

// Quick-topic chips from the approved Stitch drawer; each chip sends its
// prompt as a normal user message (no canned/bot replies in the frontend).
const QUICK_TOPICS = [
  { label: "Eligibility", prompt: "Am I eligible to donate?" },
  { label: "Preparation", prompt: "How should I prepare?" },
  { label: "Process", prompt: "What is the donation process?" },
  { label: "Aftercare", prompt: "What is the aftercare?" },
  { label: "90-Day Gap", prompt: "How often can I donate?" },
  { label: "Compatibility", prompt: "Which blood groups are compatible?" },
  { label: "Owner", prompt: "Who owns PulseAid?" },
] as const;

// Sample questions for the Figma bolt button; reuse the quick-topic prompts so
// the autofill list stays aligned with the visible chips.
const SAMPLE_QUESTIONS = QUICK_TOPICS.map((topic) => topic.prompt);

// Picks a sample question and avoids repeating the text already in the draft.
function pickSampleQuestion(currentDraft: string): string {
  const current = currentDraft.trim();
  const candidates = SAMPLE_QUESTIONS.filter((question) => question !== current);
  const pool = candidates.length > 0 ? candidates : SAMPLE_QUESTIONS;
  return pool[Math.floor(Math.random() * pool.length)] ?? SAMPLE_QUESTIONS[0];
}

// Generates a local message id for React keys and copy feedback.
function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Picks Bangla when the message contains Bengali script, otherwise English.
function detectLocale(text: string): ChatLocale {
  return /[\u0980-\u09FF]/.test(text) ? "bn" : "en";
}

// Reads the current browser-session transcript; malformed storage falls back
// to an empty chat instead of crashing the widget.
function readStoredMessages(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const items: ChatMessage[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const candidate = entry as {
        id?: unknown;
        role?: unknown;
        content?: unknown;
      };
      if (candidate.role !== "user" && candidate.role !== "assistant") continue;
      if (typeof candidate.content !== "string" || !candidate.content.trim()) continue;
      items.push({
        id: typeof candidate.id === "string" ? candidate.id : createMessageId(),
        role: candidate.role as ChatRole,
        content: candidate.content,
      });
    }
    return items;
  } catch {
    return [];
  }
}

// Persists the transcript in sessionStorage only; failures (private mode or
// disabled storage) keep the conversation in memory without crashing.
function persistMessages(messages: ChatMessage[]) {
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Storage unavailable: conversation continues in React state only.
  }
}

// Removes the stored transcript when the user confirms clearing the chat.
function clearStoredMessages() {
  try {
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing to remove.
  }
}

// Maps backend/network failures to safe, user-facing assistant messages.
function toFriendlyChatError(caught: unknown): string {
  if (caught instanceof ApiError) {
    if (caught.status === 429) {
      return "Too many questions right now. Please wait a moment and try again.";
    }
    if (caught.status === 503) {
      return "The assistant is temporarily unavailable. Please try again shortly.";
    }
    if (caught.status === 504) {
      return "The assistant took too long to respond. Please try again.";
    }
    if (caught.status === 413) {
      return "Your message is too long. Please shorten it and try again.";
    }
    if (caught.status === 400) {
      return caught.message || "Please check your message and try again.";
    }
    if (caught.status === 404) {
      return "The assistant is not connected yet. Please try again later.";
    }
    return caught.message || "The assistant could not respond. Please try again.";
  }
  return "Could not reach the assistant. Check your connection and try again.";
}

// What: Stitch-approved floating PulseAid AI Assistant trigger + drawer.
// Why: gives public visitors bilingual blood-donation guidance while keeping
// provider keys, prompts and safety rules on the backend.
// How: local React state + sessionStorage transcript, sends one bounded turn to
// POST /chatbot/messages, keeps the user message on failure and renders every
// assistant reply as plain text with a copy action.
export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const hasLoadedHistory = useRef(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Loads the session transcript the first time the drawer opens so SSR HTML
  // and the initial client render stay identical.
  function handleToggleOpen() {
    if (!open && !hasLoadedHistory.current) {
      hasLoadedHistory.current = true;
      setMessages(readStoredMessages());
    }
    setOpen((current) => !current);
  }

  // Keeps the newest message/typing dots visible after every feed change.
  useEffect(() => {
    if (!open) return;
    const feed = feedRef.current;
    if (feed) feed.scrollTop = feed.scrollHeight;
  }, [messages, isPending, open]);

  // Focuses the composer when the drawer opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Closes the drawer on Escape unless the clear-confirmation dialog owns it.
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !confirmClearOpen) setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, confirmClearOpen]);

  // Sends one user turn and appends the verified assistant reply; failures
  // keep the user message visible and show a retry-friendly error notice.
  async function submitMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || isPending) return;

    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      content: text,
    };
    const nextMessages = [...messages, userMessage];
    const history: ChatHistoryItem[] = messages
      .slice(-MAX_HISTORY_ITEMS)
      .map((item) => ({ role: item.role, content: item.content }));

    setMessages(nextMessages);
    persistMessages(nextMessages);
    setDraft("");
    setError(null);
    setIsPending(true);

    try {
      const response = await sendChatMessage({
        message: text,
        locale: detectLocale(text),
        history,
      });
      const replyText = response.message?.content?.trim();
      if (!replyText) throw new Error("Empty assistant response");

      const assistantMessage: ChatMessage = {
        id: createMessageId(),
        role: "assistant",
        content: replyText,
      };
      const withReply = [...nextMessages, assistantMessage];
      setMessages(withReply);
      persistMessages(withReply);
    } catch (caught) {
      setError(toFriendlyChatError(caught));
    } finally {
      setIsPending(false);
    }
  }

  // Copies only the selected assistant reply and shows temporary feedback.
  async function handleCopy(message: ChatMessage) {
    const copied = await copyToClipboard(message.content);
    if (!copied) return;
    setCopiedId(message.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === message.id ? null : current));
    }, 1500);
  }

  // Clears the current browser-session transcript after confirmation.
  function handleConfirmClear() {
    setMessages([]);
    clearStoredMessages();
    setError(null);
    setDraft("");
    setConfirmClearOpen(false);
  }

  return (
    <>
      {/* Floating smart-toy trigger (bottom-right, above public footer) */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={
          open ? "Close PulseAid AI Assistant" : "Open PulseAid AI Assistant"
        }
        aria-expanded={open}
        aria-controls="pulseaid-chatbot-drawer"
        title="PulseAid AI Assistant"
        className="fixed right-4 bottom-6 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl ring-4 ring-primary/20 transition-transform hover:scale-105 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-6"
      >
        {open ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <Bot className="size-6" aria-hidden="true" />
        )}
      </button>

      {/* Drawer + opened chat view following the Stitch reference */}
      {open ? (
        <aside
          id="pulseaid-chatbot-drawer"
          aria-label="PulseAid AI Blood Donation Chatbot"
          className="fixed right-4 bottom-24 z-50 flex h-[min(30rem,calc(100svh-8rem))] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest shadow-2xl sm:right-6"
        >
          {/* Header: identity, status chip and clear/close actions */}
          <header className="flex shrink-0 items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate font-heading text-sm font-bold">
                    PulseAid AI Assistant
                  </h2>
                  <span className="shrink-0 rounded-full bg-success-container px-1.5 py-0.5 text-[10px] leading-none font-semibold text-on-success-container">
                    Fast
                  </span>
                </div>
                <p className="truncate text-[11px] text-primary-foreground/80">
                  Instant answers · EN &amp; বাংলা
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                disabled={isPending || messages.length === 0}
                aria-label="Clear chat history"
                title="Clear chat history"
                className="grid size-8 place-items-center rounded text-primary-foreground transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleToggleOpen}
                aria-label="Close assistant"
                title="Close assistant"
                className="grid size-8 place-items-center rounded text-primary-foreground transition-colors hover:bg-white/15"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Message feed */}
          <div
            ref={feedRef}
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto bg-surface-low p-4"
          >
            {messages.length === 0 && !isPending ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                <span className="grid size-10 place-items-center rounded-full border border-outline-variant bg-surface-lowest text-primary">
                  <Bot className="size-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-foreground">
                  Hi! How can I help?
                </p>
                <p className="text-xs leading-relaxed text-on-surface-variant">
                  Ask about blood donation eligibility, preparation, process,
                  aftercare, 90-day gap or compatibility in English or বাংলা.
                </p>
              </div>
            ) : null}

            {messages.map((message) =>
              message.role === "user" ? (
                <div
                  key={message.id}
                  className="max-w-[85%] self-end rounded-2xl bg-primary p-3 text-sm break-words whitespace-pre-line text-primary-foreground"
                >
                  {message.content}
                </div>
              ) : (
                <div
                  key={message.id}
                  className="flex max-w-[88%] flex-col gap-1.5 self-start rounded-2xl border border-outline-variant bg-surface-lowest p-3 text-sm text-foreground"
                >
                  <p className="break-words whitespace-pre-line">
                    {message.content}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopy(message)}
                    aria-label="Copy assistant reply"
                    className="inline-flex items-center gap-1 self-end text-[11px] font-medium text-on-surface-variant transition-colors hover:text-primary"
                  >
                    {copiedId === message.id ? (
                      <Check className="size-3" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3" aria-hidden="true" />
                    )}
                    {copiedId === message.id ? "Copied" : "Copy"}
                  </button>
                </div>
              ),
            )}

            {/* Typing dots while the assistant request is in-flight */}
            {isPending ? (
              <div
                role="status"
                aria-label="Assistant is typing"
                className="inline-flex items-center gap-1 self-start rounded-2xl border border-outline-variant bg-surface-lowest px-3.5 py-2.5"
              >
                <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-primary" />
              </div>
            ) : null}
          </div>

          {/* Quick-topic chips (submit as ordinary user messages) */}
          <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-outline-variant bg-surface-low px-4 py-2.5">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                disabled={isPending}
                onClick={() => void submitMessage(topic.prompt)}
                className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-1 text-xs text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {topic.label}
              </button>
            ))}
          </div>

          {/* Inline error keeps the failed user message in the feed */}
          {error ? (
            <p
              role="alert"
              className="shrink-0 border-t border-danger/20 bg-danger/5 px-4 py-2 text-xs leading-relaxed font-medium text-danger"
            >
              {error}
            </p>
          ) : null}

          {/* Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submitMessage(draft);
            }}
            className="flex shrink-0 items-center gap-2 border-t border-outline-variant bg-surface-lowest p-3"
          >
            <button
              type="button"
              onClick={() => {
                setDraft(pickSampleQuestion(draft));
                inputRef.current?.focus();
              }}
              aria-label="Fill a sample question"
              title="Try a sample question"
              className="grid size-9 shrink-0 place-items-center rounded border border-outline-variant bg-surface-low text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Zap className="size-4" aria-hidden="true" />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              autoComplete="off"
              aria-label="Message PulseAid AI Assistant"
              placeholder="Ask naturally in EN or বাংলা..."
              className="min-w-0 flex-1 rounded border border-outline-variant bg-surface-low px-3 py-2 text-sm text-foreground outline-none placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isPending || !draft.trim()}
              aria-label="Send message"
              className="grid size-9 shrink-0 place-items-center rounded bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>

          {/* Medical disclaimer */}
          <footer className="flex shrink-0 items-center gap-1.5 border-t border-outline-variant bg-surface-low px-4 py-2">
            <Info
              className="size-3.5 shrink-0 text-on-surface-variant"
              aria-hidden="true"
            />
            <p className="text-[11px] leading-relaxed text-on-surface-variant">
              Consult a healthcare professional for personal medical advice.
            </p>
          </footer>
        </aside>
      ) : null}

      {/* Clear-history confirmation dialog */}
      <Dialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-sm"
        >
          <div className="flex items-start gap-3 p-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger/10 text-danger">
              <Trash2 className="size-4" aria-hidden="true" />
            </span>
            <DialogHeader className="items-start gap-1">
              <DialogTitle className="font-heading text-base font-bold text-foreground">
                Clear chat history?
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-on-surface-variant">
                Are you sure? All messages in this session will be deleted.
              </DialogDescription>
            </DialogHeader>
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-5 py-4">
            <button
              type="button"
              onClick={() => setConfirmClearOpen(false)}
              className="h-10 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmClear}
              className="h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-white transition-colors hover:bg-danger/90 dark:text-[#2a0a0a]"
            >
              Yes, Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
