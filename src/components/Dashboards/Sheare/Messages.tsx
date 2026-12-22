"use client";

import {
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  PlusCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  dashboardTextareaClass,
  EmptyState,
  ErrorState,
  formatDhakaDateTime,
  getErrorMessage,
  LoadingPanel,
  PageHeader,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  createMessageThread,
  deleteContactMessage,
  deleteMessageThread,
  deleteThreadMessage,
  getAdminMessageThreads,
  getContactMessages,
  getMessageThreads,
  markContactMessageReviewed,
  markThreadReviewed,
  replyToThread,
} from "@/lib/api/Dashboard_Api";
import { ROLE_LABELS, normalizeRole } from "@/lib/constants/roles";
import type { UserRole } from "@/lib/types/auth-user";
import type { ContactMessage } from "@/lib/types/contact-message";
import type { MessageThread } from "@/lib/types/message-thread";
import { firstErrorMessage } from "@/lib/validation/form";
import {
  newThreadSchema,
  replySchema,
} from "@/lib/validation/shared/message";

// Maps API role values (donors/volunteers/admin) to readable sender labels.
// Categories that belong to admin-directed conversations; everything else is
// a donor/volunteer-desk thread for the current portal.
const ADMIN_THREAD_CATEGORIES = new Set([
  "admin_support",
  "report_escalation",
  "verification_request",
]);

// Small inbox label so volunteers can tell Admin threads from Donor threads
// before opening them; other portals get the matching counterpart label.
function threadCounterpartLabel(category: string, role: UserRole): string {
  const isAdminThread = ADMIN_THREAD_CATEGORIES.has(category);
  if (role === "volunteer") return isAdminThread ? "Admin" : "Donor";
  if (role === "donor") return isAdminThread ? "Admin" : "Volunteer";
  return isAdminThread ? "Volunteer" : "Donor";
}

// Compact pill styles keep Admin/Donor badges scannable in the thread list.
function threadBadgeClass(label: string): string {
  return label === "Admin"
    ? "shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"
    : "shrink-0 rounded-full bg-info-container px-2 py-0.5 text-[10px] font-semibold text-on-info-container";
}

function senderRoleLabel(role: string): string {
  const normalized = normalizeRole(role);
  return normalized ? ROLE_LABELS[normalized] : role;
}

const DONOR_TOPICS = [
  "Request to Become a Volunteer",
  "Notify Volunteer About New Event",
  "General Help",
] as const;

type ComposeProps = {
  role: "donor" | "volunteer";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
};

// Compose modal for donor → Volunteer Desk and volunteer → System Admin.
// Recipient is fixed by the backend routing policy; never user-selectable.
function ComposeDialog({ role, open, onOpenChange, onSent }: ComposeProps) {
  const [topic, setTopic] = useState<string>(DONOR_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const isVolunteer = role === "volunteer";
  const recipientLabel = isVolunteer ? "System Admin" : "Volunteer Desk";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const parsed = newThreadSchema.safeParse({ topic, message });
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }
    const data = parsed.data;

    setIsSending(true);
    setError(null);
    try {
      await createMessageThread({
        subject: isVolunteer ? data.topic.trim() || "Message to Admin" : data.topic,
        message: data.message,
        recipientPolicy: isVolunteer ? "admin" : "volunteer_desk",
      });
      setMessage("");
      onOpenChange(false);
      onSent();
    } catch (caught) {
      setError(
        getErrorMessage(caught, "Could not send your message. Please try again."),
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSending) onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-6 py-5 text-left">
          <DialogTitle className="font-heading text-lg font-bold">
            {isVolunteer ? "Message System Admin" : "Message Volunteer Desk"}
          </DialogTitle>
          <DialogDescription className="text-xs text-on-surface-variant">
            {isVolunteer
              ? "Send escalation, approval, or coordination requests directly to the Admin team."
              : "Volunteers handle donor messages directly. Do not include passwords or sensitive account secrets."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col">
          <div className="flex flex-col gap-4 px-6 py-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Recipient (Fixed)
              </span>
              <input
                type="text"
                value={recipientLabel}
                readOnly
                aria-readonly="true"
                className={`${dashboardInputClass} cursor-not-allowed bg-surface-low text-on-surface-variant`}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                {isVolunteer ? "Subject" : "Topic"}
              </span>
              {isVolunteer ? (
                <input
                  type="text"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  placeholder="e.g., Volunteer Role Upgrade — Nadia Islam"
                  className={dashboardInputClass}
                />
              ) : (
                <select
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  className={dashboardSelectClass}
                >
                  {DONOR_TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Message</span>
              <textarea
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your message clearly..."
                className={dashboardTextareaClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
              >
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
            <button
              type="button"
              disabled={isSending}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="pulse-btn inline-flex h-10 items-center gap-1.5 px-5 text-sm font-semibold disabled:opacity-65"
            >
              {isSending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              {isSending
                ? "Sending..."
                : isVolunteer
                  ? "Send to Admin"
                  : "Send to Volunteer"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Thread list + active conversation + reply/mark-reviewed controls.
function ThreadWorkspace({
  threads,
  role,
  onChanged,
}: {
  threads: MessageThread[];
  role: UserRole;
  onChanged: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [messageToDeleteId, setMessageToDeleteId] = useState<string | null>(
    null,
  );
  const [threadDeleteOpen, setThreadDeleteOpen] = useState(false);

  const activeThread =
    threads.find((thread) => thread.id === selectedId) ?? threads[0] ?? null;

  async function handleReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeThread || isReplying) return;

    const parsed = replySchema.safeParse({ replyText });
    if (!parsed.success) {
      setActionError(firstErrorMessage(parsed.error));
      return;
    }

    setIsReplying(true);
    setActionError(null);
    setNotice(null);
    try {
      await replyToThread(activeThread.id, parsed.data.replyText);
      setReplyText("");
      onChanged();
    } catch (caught) {
      setActionError(
        getErrorMessage(caught, "Could not send your reply. Please try again."),
      );
    } finally {
      setIsReplying(false);
    }
  }

  async function handleMarkReviewed() {
    if (!activeThread || isReviewing) return;
    setIsReviewing(true);
    setActionError(null);
    setNotice(null);
    try {
      await markThreadReviewed(activeThread.id);
      setNotice("Thread marked as reviewed.");
      onChanged();
    } catch (caught) {
      setActionError(
        getErrorMessage(caught, "Could not mark this thread as reviewed."),
      );
    } finally {
      setIsReviewing(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Thread list */}
      <aside className="flex flex-col gap-2 lg:col-span-4">
        <div className={`${dashboardCardClass} flex flex-col divide-y divide-outline-variant overflow-hidden`}>
          {threads.map((thread) => {
            const active = activeThread?.id === thread.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  setSelectedId(thread.id);
                  setActionError(null);
                  setNotice(null);
                }}
                aria-pressed={active}
                className={
                  active
                    ? "flex flex-col gap-1.5 bg-surface-low px-4 py-3 text-left"
                    : "flex flex-col gap-1.5 px-4 py-3 text-left transition-colors hover:bg-surface-low/60"
                }
              >
                <span className="flex min-w-0 items-start justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={threadBadgeClass(
                        threadCounterpartLabel(thread.category, role),
                      )}
                    >
                      {threadCounterpartLabel(thread.category, role)}
                    </span>
                    <span className="truncate text-sm font-semibold text-foreground">
                      {thread.subject}
                    </span>
                  </span>
                  <StatusBadge status={thread.status} />
                </span>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  {formatDhakaDateTime(thread.updatedAt)}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active thread */}
      <section className={`${dashboardCardClass} flex min-h-96 flex-col lg:col-span-8`}>
        {activeThread ? (
          <>
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={threadBadgeClass(
                      threadCounterpartLabel(activeThread.category, role),
                    )}
                  >
                    {threadCounterpartLabel(activeThread.category, role)}
                  </span>
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {activeThread.subject}
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Conversation messages are only visible to authorized participants.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {role === "volunteer" && activeThread.status !== "closed" && (
                  <button
                    type="button"
                    disabled={isReviewing}
                    onClick={handleMarkReviewed}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-success/30 bg-success-container px-3 text-xs font-semibold text-on-success-container transition-colors hover:opacity-90 disabled:opacity-60"
                  >
                    {isReviewing ? (
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    )}
                    Mark Reviewed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setThreadDeleteOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/25 bg-danger/10 px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger/15"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-4">
              {activeThread.messages.length === 0 ? (
                <p className="rounded-lg border border-dashed border-outline-variant bg-surface-low px-4 py-6 text-center text-xs text-on-surface-variant">
                  No messages in this thread yet.
                </p>
              ) : (
                activeThread.messages.map((message) => (
                  <article
                    key={message.id}
                    className="rounded-xl border border-outline-variant bg-surface-low p-3.5"
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground">
                        {message.senderName || "Participant"}
                        {message.senderRole ? (
                          <span className="ml-1.5 font-normal text-on-surface-variant">
                            ({senderRoleLabel(message.senderRole)})
                          </span>
                        ) : null}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          {formatDhakaDateTime(message.createdAt)}
                        </span>
                        {message.canDelete && (
                          <button
                            type="button"
                            onClick={() =>
                              setMessageToDeleteId(message.id)
                            }
                            aria-label="Delete your message"
                            title="Delete message"
                            className="inline-flex size-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                      {message.body}
                    </p>
                  </article>
                ))
              )}
            </div>

            <div className="flex flex-col gap-2.5 border-t border-outline-variant bg-surface-low px-5 py-4">
              {notice && (
                <p
                  role="status"
                  aria-live="polite"
                  className="flex items-center justify-end gap-1.5 text-xs font-medium text-on-success-container"
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {notice}
                </p>
              )}
              {activeThread.status === "closed" ? (
                <p className="rounded-lg border border-outline-variant bg-surface-lowest px-4 py-3 text-center text-xs text-on-surface-variant">
                  This conversation is closed and can no longer receive replies.
                </p>
              ) : (
                <form onSubmit={handleReply} noValidate className="flex flex-col gap-2.5">
                  {actionError && (
                    <p role="alert" className="text-xs font-medium text-danger">
                      {actionError}
                    </p>
                  )}
                  <label className="flex flex-col gap-1.5">
                    <span className="sr-only">Reply message</span>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write a reply..."
                      className={dashboardTextareaClass}
                    />
                  </label>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isReplying}
                      className="pulse-btn inline-flex h-10 items-center gap-2 px-5 text-sm font-semibold disabled:opacity-65"
                    >
                      {isReplying ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="size-4" aria-hidden="true" />
                      )}
                      {isReplying ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-sm text-on-surface-variant">
            Select a conversation to view messages.
          </div>
        )}
      </section>
      </div>

      <ConfirmDialog
        open={Boolean(messageToDeleteId)}
        onOpenChange={(open) => {
          if (!open) setMessageToDeleteId(null);
        }}
        title="Delete this message?"
        description="This message will be removed from the conversation for everyone and cannot be restored from the chat."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (!activeThread || !messageToDeleteId) return;
          await deleteThreadMessage(activeThread.id, messageToDeleteId);
          setMessageToDeleteId(null);
          setActionError(null);
          setNotice("Message deleted.");
          onChanged();
        }}
      />

      <ConfirmDialog
        open={threadDeleteOpen}
        onOpenChange={setThreadDeleteOpen}
        title="Delete this conversation?"
        description="All messages in this conversation will be removed for every participant. This cannot be undone."
        confirmLabel="Delete conversation"
        onConfirm={async () => {
          if (!activeThread) return;
          await deleteMessageThread(activeThread.id);
          setThreadDeleteOpen(false);
          setSelectedId(null);
          setActionError(null);
          setNotice(null);
          onChanged();
        }}
      />
    </>
  );
}

const ROLE_COPY: Record<
  UserRole,
  { eyebrow: string; title: string; description: string; composeLabel?: string }
> = {
  donor: {
    eyebrow: "Donor → Volunteer Only",
    title: "Messages",
    description:
      "Apply to become a volunteer, inform volunteers about a new blood event, or ask for help. All donor messages are handled directly by Volunteers.",
    composeLabel: "Message Volunteer",
  },
  volunteer: {
    eyebrow: "Donor Resolution & Public Coordination",
    title: "Volunteer Messages",
    description:
      "Respond to donor messages, escalate to Admin, or coordinate urgent blood requests with the community.",
    composeLabel: "Message Admin",
  },
  admin: {
    eyebrow: "Volunteer → Admin Channel Only",
    title: "Admin Messages",
    description:
      "Only Volunteers can message Admin directly. Donor messages are filtered and resolved at the Volunteer level.",
  },
};

// Public Messages tab content for volunteers: home-page contact form queue
// with reviewed tracking, notices shortcut, and soft delete.
function PublicMessagesPanel({
  messages,
  isLoading,
  error,
  onRetry,
  onChanged,
}: {
  messages: ContactMessage[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onChanged: () => void;
}) {
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleMarkReviewed(item: ContactMessage) {
    if (reviewingId || item.status === "reviewed") return;
    setReviewingId(item.id);
    setActionError(null);
    setNotice(null);
    try {
      await markContactMessageReviewed(item.id);
      setNotice("Public message marked as reviewed.");
      onChanged();
    } catch (caught) {
      setActionError(
        getErrorMessage(caught, "Could not mark this message as reviewed."),
      );
    } finally {
      setReviewingId(null);
    }
  }

  if (isLoading) return <LoadingPanel rows={4} />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (messages.length === 0) {
    return (
      <EmptyState
        title="No public messages yet"
        description="Messages sent from the home page contact form will appear here for volunteer review."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-low p-4">
        <MessageSquare
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
          Incoming messages from the home page{" "}
          <strong className="font-semibold text-foreground">
            Need urgent coordination?
          </strong>{" "}
          form. Public inquiries have no direct reply—publish urgent blood
          needs to Important Notices, or mark other inquiries as reviewed.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}
      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {messages.map((item) => {
          const isReviewed = item.status === "reviewed";
          const isReviewing = reviewingId === item.id;
          return (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex flex-col gap-4 p-5`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      isReviewed
                        ? "inline-flex w-fit items-center rounded-full bg-success-container px-2.5 py-1 text-[11px] font-semibold text-on-success-container"
                        : "inline-flex w-fit items-center rounded-full bg-info-container px-2.5 py-1 text-[11px] font-semibold text-on-info-container"
                    }
                  >
                    {isReviewed ? "Reviewed" : "New Inquiry"}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {formatDhakaDateTime(item.createdAt)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete public message from ${item.name || "sender"}`}
                  title="Delete message"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-base font-bold text-foreground">
                  {item.name}
                </h3>
                <a
                  href={`mailto:${item.email}`}
                  className="w-fit break-all font-mono text-xs text-on-surface-variant hover:text-primary"
                >
                  {item.email}
                </a>
              </div>

              <p className="flex-1 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {item.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant pt-3">
                <Link
                  href="/dashboard/volunteers/important-announcements"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Megaphone className="size-3.5" aria-hidden="true" />
                  Post to Important Notices
                </Link>
                <button
                  type="button"
                  disabled={isReviewed || isReviewing}
                  onClick={() => handleMarkReviewed(item)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-low disabled:cursor-default disabled:opacity-60"
                >
                  {isReviewing ? (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  )}
                  {isReviewed ? "Reviewed" : "Mark Reviewed"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this public message?"
        description="It will be removed from the volunteer public inbox. The sender's original submission stays in audit history."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteContactMessage(deleteTarget.id);
          setDeleteTarget(null);
          setActionError(null);
          setNotice("Public message deleted.");
          onChanged();
        }}
      />
    </div>
  );
}

export function MessagesPage({ role }: { role: UserRole }) {
  const [composeOpen, setComposeOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [inboxTab, setInboxTab] = useState<"internal" | "public">("internal");

  // Admin inbox uses the restricted admin endpoint; donor/volunteer portals
  // keep the participant-scoped thread list.
  const query = useApiQuery(`message-threads:${role}`, (signal) =>
    role === "admin"
      ? getAdminMessageThreads(signal)
      : getMessageThreads(signal),
  );
  // Volunteer-only public inbox backed by home-page contact submissions.
  const contactQuery = useApiQuery(
    role === "volunteer" ? "contact-messages:volunteer" : null,
    (signal) => getContactMessages(signal),
  );
  const threads = query.data ?? [];
  const copy = ROLE_COPY[role];
  const showPublicInbox = role === "volunteer" && inboxTab === "public";
  const publicCount = contactQuery.isLoading && !contactQuery.data
    ? undefined
    : contactQuery.data?.length;

  return (
    <>
      <PageHeader
        icon={MessageSquare}
        title={copy.title}
        description={copy.description}
        action={
          copy.composeLabel ? (
            <button
              type="button"
              onClick={() => {
                setComposeOpen(true);
                setNotice(null);
              }}
              className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              {copy.composeLabel}
            </button>
          ) : undefined
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold text-primary">
        <Lock className="size-3.5" aria-hidden="true" />
        {copy.eyebrow}
      </p>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {role === "volunteer" && (
        <div
          role="tablist"
          aria-label="Message inbox type"
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-outline-variant bg-surface-low p-1"
        >
          <button
            type="button"
            role="tab"
            id="messages-tab-internal"
            aria-controls="messages-panel-internal"
            aria-selected={inboxTab === "internal"}
            onClick={() => setInboxTab("internal")}
            className={
              inboxTab === "internal"
                ? "inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-primary shadow-sm"
                : "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:text-foreground"
            }
          >
            <MessageSquare className="size-4" aria-hidden="true" />
            Donor &amp; Admin Messages
          </button>
          <button
            type="button"
            role="tab"
            id="messages-tab-public"
            aria-controls="messages-panel-public"
            aria-selected={inboxTab === "public"}
            onClick={() => setInboxTab("public")}
            className={
              inboxTab === "public"
                ? "inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-primary shadow-sm"
                : "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:text-foreground"
            }
          >
            <Globe className="size-4" aria-hidden="true" />
            Public Messages
            {typeof publicCount === "number" && (
              <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] text-primary-foreground">
                {publicCount}
              </span>
            )}
          </button>
        </div>
      )}

      <div
        role={role === "volunteer" ? "tabpanel" : undefined}
        id={role === "volunteer" ? `messages-panel-${inboxTab}` : undefined}
        aria-labelledby={
          role === "volunteer" ? `messages-tab-${inboxTab}` : undefined
        }
      >
        {showPublicInbox ? (
          <PublicMessagesPanel
            messages={contactQuery.data ?? []}
            isLoading={contactQuery.isLoading && !contactQuery.data}
            error={contactQuery.error}
            onRetry={contactQuery.refetch}
            onChanged={contactQuery.refetch}
          />
        ) : query.isLoading && !query.data ? (
          <LoadingPanel rows={5} />
        ) : query.error ? (
          <ErrorState message={query.error} onRetry={query.refetch} />
        ) : threads.length === 0 ? (
          <EmptyState
            title="No message threads yet"
            description={
              role === "admin"
                ? "Escalated or volunteer-to-admin conversations will appear here when volunteers send them."
                : role === "volunteer"
                  ? "Donor messages and Admin communications will appear here. You can also start a message to Admin."
                  : "Start a conversation with the Volunteer Desk about volunteering, a blood camp event, or general help."
            }
            action={
              copy.composeLabel ? (
                <button
                  type="button"
                  onClick={() => setComposeOpen(true)}
                  className="pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                >
                  <MessagesSquare className="size-4" aria-hidden="true" />
                  {copy.composeLabel}
                </button>
              ) : undefined
            }
          />
        ) : (
          <ThreadWorkspace
            threads={threads}
            role={role}
            onChanged={query.refetch}
          />
        )}
      </div>

      {composeOpen && (role === "donor" || role === "volunteer") && (
        <ComposeDialog
          key={role}
          role={role}
          open={composeOpen}
          onOpenChange={setComposeOpen}
          onSent={() => {
            setNotice("Message sent successfully.");
            query.refetch();
          }}
        />
      )}
    </>
  );
}
