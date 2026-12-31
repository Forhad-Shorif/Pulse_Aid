"use client";

import {
  CheckCircle2,
  Globe,
  Info,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  PlusCircle,
  Search,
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
  formatDhakaDate,
  formatDhakaDateTime,
  getErrorMessage,
  LoadingPanel,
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
  createAdminVolunteerThread,
  createMessageThread,
  deleteContactMessage,
  deleteMessageThread,
  deleteThreadMessage,
  getAdminMessageThreads,
  getAdminUsers,
  getContactMessages,
  getMessageThreads,
  markContactMessageReviewed,
  markThreadReviewed,
  replyToThread,
} from "@/lib/api/Dashboard_Api";
import { authClient } from "@/lib/auth/client";
import { ROLE_LABELS, normalizeRole } from "@/lib/constants/roles";
import type { AdminUser } from "@/lib/types/admin-user";
import type { UserRole } from "@/lib/types/auth-user";
import type { ContactMessage } from "@/lib/types/contact-message";
import type { MessageThread } from "@/lib/types/message-thread";
import { firstErrorMessage } from "@/lib/validation/form";
import {
  newThreadSchema,
  replySchema,
} from "@/lib/validation/shared/message";

// Maps API role values (donors/volunteers/admin) to readable sender labels.
// Uses the backend-resolved counterpart participant role so a volunteer sees
// "Donor" for donor conversations and "Admin" for admin conversations.
function threadCounterpartLabel(role: string): string {
  const normalized = normalizeRole(role);
  return normalized ? ROLE_LABELS[normalized] : "Participant";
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

// Compact relative timestamp for the conversation list and bubbles.
// Falls back to the shared Dhaka date format for older conversations.
function formatThreadTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDhakaDate(value);
}

// Role + district pill shown on conversation cards and thread headers.
function threadMetaLabel(thread: {
  counterpartRole: string;
  counterpartDistrict?: string;
}): string {
  const role = threadCounterpartLabel(thread.counterpartRole);
  return thread.counterpartDistrict ? `${role} · ${thread.counterpartDistrict}` : role;
}

type ThreadGroup = {
  id: string;
  counterpartRole: string;
  counterpartDistrict: string;
  counterpartName: string;
  threads: MessageThread[];
  messages: {
    threadId: string;
    threadSubject: string;
    message: MessageThread["messages"][number];
  }[];
  lastMessageAt: string;
  allClosed: boolean;
  latestOpenThread: MessageThread | null;
  subjectSummary: string;
};

// Safely returns a timestamp in ms; invalid/missing values sort last.
function threadTimeValue(value?: string | null): number {
  const time = value ? new Date(value).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

// Groups separate subject threads with the same counterpart into one card.
// Left list shows one row per person; right panel merges every message in time order.
function buildThreadGroups(threads: MessageThread[]): ThreadGroup[] {
  const groups = new Map<string, ThreadGroup>();

  for (const thread of threads) {
    const groupId =
      thread.counterpartUserId ||
      `${thread.counterpartRole}:${thread.counterpartName || thread.subject}`;
    let group = groups.get(groupId);
    if (!group) {
      group = {
        id: groupId,
        counterpartRole: thread.counterpartRole,
        counterpartDistrict: thread.counterpartDistrict,
        counterpartName: thread.counterpartName,
        threads: [],
        messages: [],
        lastMessageAt: "",
        allClosed: false,
        latestOpenThread: null,
        subjectSummary: "",
      };
      groups.set(groupId, group);
    }

    group.threads.push(thread);
    for (const message of thread.messages) {
      group.messages.push({
        threadId: thread.id,
        threadSubject: thread.subject,
        message,
      });
    }
  }

  return Array.from(groups.values())
    .map((group) => {
      group.threads.sort(
        (a, b) =>
          threadTimeValue(b.lastMessageAt || b.updatedAt) -
          threadTimeValue(a.lastMessageAt || a.updatedAt),
      );
      group.messages.sort(
        (a, b) =>
          threadTimeValue(a.message.createdAt) -
          threadTimeValue(b.message.createdAt),
      );

      const latest = group.threads[0];
      const openThreads = group.threads.filter(
        (thread) => thread.status !== "closed",
      );

      return {
        ...group,
        counterpartName:
          group.counterpartName || latest?.subject || "Conversation",
        counterpartDistrict:
          group.counterpartDistrict || latest?.counterpartDistrict || "",
        lastMessageAt: latest?.lastMessageAt || latest?.updatedAt || "",
        allClosed: openThreads.length === 0,
        latestOpenThread: openThreads[0] ?? null,
        subjectSummary: group.threads
          .map((thread) => thread.subject)
          .filter(Boolean)
          .join(" · "),
      };
    })
    .sort(
      (a, b) =>
        threadTimeValue(b.lastMessageAt) - threadTimeValue(a.lastMessageAt),
    );
}

// Human-friendly conversation status matching the Figma Open / Resolved pills.
function threadStatusLabel(status: string): string {
  return status === "closed" ? "Resolved" : "Open";
}

function threadStatusBadgeClass(status: string): string {
  return status === "closed"
    ? "rounded-full bg-success-container px-2 py-0.5 text-[10px] font-semibold text-on-success-container"
    : "rounded-full bg-warning-container px-2 py-0.5 text-[10px] font-semibold text-on-warning-container";
}

type ThreadTab = "all" | "closed" | "donor" | "admin" | "volunteers";

const DONOR_TOPICS = [
  "Request to Become a Volunteer",
  "Notify Volunteer About New Event",
  "General Help",
] as const;

type ComposeProps = {
  role: "donor" | "volunteer" | "admin";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: (thread?: MessageThread) => void;
  recipient?: { id: string; name: string } | null;
};

// Compose modal for donor → Volunteer Desk, volunteer → System Admin and
// admin → selected volunteer. Recipient is always fixed server-side.
function ComposeDialog({
  role,
  open,
  onOpenChange,
  onSent,
  recipient,
}: ComposeProps) {
  const [topic, setTopic] = useState<string>(
    role === "admin" ? "" : DONOR_TOPICS[0],
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const isAdmin = role === "admin";
  const isVolunteer = role === "volunteer";
  const recipientLabel = isAdmin
    ? recipient?.name || "Volunteer"
    : isVolunteer
      ? "System Admin"
      : "Volunteer Desk";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const parsed = newThreadSchema.safeParse({ topic, message });
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }
    const data = parsed.data;
    if (isAdmin) {
      if (!recipient) {
        setError("Choose a volunteer first.");
        return;
      }
      if (data.topic.trim().length < 3) {
        setError("Please enter a subject (at least 3 characters).");
        return;
      }
    }

    setIsSending(true);
    setError(null);
    try {
      const thread =
        isAdmin && recipient
          ? await createAdminVolunteerThread({
              volunteerId: recipient.id,
              subject: data.topic.trim(),
              message: data.message,
            })
          : await createMessageThread({
              subject: isVolunteer
                ? data.topic.trim() || "Message to Admin"
                : data.topic,
              message: data.message,
              recipientPolicy: isVolunteer ? "admin" : "volunteer_desk",
            });
      setMessage("");
      onOpenChange(false);
      onSent(thread);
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
        <DialogHeader className="gap-1 border-b border-outline-variant px-4 py-4 text-left sm:px-6 sm:py-5">
          <DialogTitle className="font-heading text-base font-bold sm:text-lg">
            {isAdmin
              ? "Message Volunteer"
              : isVolunteer
                ? "Message System Admin"
                : "Message Volunteer Desk"}
          </DialogTitle>
          <DialogDescription className="text-[11px] text-on-surface-variant sm:text-xs">
            {isAdmin
              ? "Send a direct coordination message to this volunteer. They will see it in their inbox."
              : isVolunteer
                ? "Send escalation, approval, or coordination requests directly to the Admin team."
                : "Volunteers handle donor messages directly. Do not include passwords or sensitive account secrets."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col">
          <div className="flex flex-col gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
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

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                {isVolunteer || isAdmin ? "Subject" : "Topic"}
              </span>
              {isVolunteer || isAdmin ? (
                <input
                  type="text"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  placeholder={
                    isAdmin
                      ? "e.g., Blood camp coordination"
                      : "e.g., Volunteer Role Upgrade — Nadia Islam"
                  }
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

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">Message</span>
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

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-4 py-3 sm:px-6 sm:py-4">
            <button
              type="button"
              disabled={isSending}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 text-xs font-semibold text-foreground hover:bg-surface-container disabled:opacity-50 sm:h-10 sm:px-4 sm:text-sm"
            >
              <X className="size-3.5 sm:size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="pulse-btn inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-semibold disabled:opacity-65 sm:h-10 sm:px-5 sm:text-sm"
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

// Figma-style split workspace: filterable conversation list on the left,
// active thread with reply bar on the right. All actions still go through the
// participant-scoped APIs; only presentation/layout changed here.
function ThreadWorkspace({
  threads,
  role,
  onChanged,
}: {
  threads: MessageThread[];
  role: UserRole;
  onChanged: () => void;
}) {
  const { data: session } = authClient.useSession();
  const currentUserId =
    (session?.user as { id?: string } | undefined)?.id ?? "";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<{
    threadId: string;
    messageId: string;
  } | null>(null);
  const [threadDeleteOpen, setThreadDeleteOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<ThreadTab>(
    role === "admin" ? "volunteers" : "all",
  );
  const [adminComposeTarget, setAdminComposeTarget] =
    useState<AdminUser | null>(null);

  // Admin's All Volunteers tab reads the active volunteer directory.
  const volunteersQuery = useApiQuery(
    role === "admin" ? "admin-message-volunteers" : null,
    (signal) =>
      getAdminUsers(
        { role: "volunteers", status: "active", limit: 50 },
        signal,
      ),
  );
  const volunteerItems =
    role === "admin" ? volunteersQuery.data?.items ?? [] : [];
  const volunteerTotal = volunteersQuery.data?.meta.total ?? volunteerItems.length;

  // One card per counterpart person, with all their threads folded inside.
  const groups = buildThreadGroups(threads);
  const adminChatGroups =
    role === "admin"
      ? groups.filter(
          (group) => normalizeRole(group.counterpartRole) === "volunteer",
        )
      : groups;
  const sourceGroups = role === "admin" ? adminChatGroups : groups;
  const donorCount = groups.filter(
    (group) => normalizeRole(group.counterpartRole) === "donor",
  ).length;
  const adminCount = groups.filter(
    (group) => normalizeRole(group.counterpartRole) === "admin",
  ).length;
  const closedCount = groups.filter((group) => group.allClosed).length;

  // Role-specific filter tabs mirror the Figma segmented controls.
  const tabs: { key: ThreadTab; label: string }[] =
    role === "admin"
      ? [
          { key: "volunteers", label: `All Volunteers (${volunteerTotal})` },
          { key: "all", label: `My Chats (${adminChatGroups.length})` },
        ]
      : role === "volunteer"
        ? [
            { key: "all", label: `My Chats (${groups.length})` },
            { key: "donor", label: `Donors (${donorCount})` },
            { key: "admin", label: `Admins (${adminCount})` },
          ]
        : [
            { key: "all", label: `My Chats (${groups.length})` },
            { key: "closed", label: `Closed (${closedCount})` },
          ];

  // Applies the active tab first, then the keyword search across safe fields.
  const keyword = search.trim().toLowerCase();
  const tabGroups = sourceGroups.filter((group) => {
    if (role === "admin") return true;
    if (role === "volunteer") {
      if (tab === "donor") {
        return normalizeRole(group.counterpartRole) === "donor";
      }
      if (tab === "admin") {
        return normalizeRole(group.counterpartRole) === "admin";
      }
      return true;
    }
    if (role === "donor" && tab === "closed") {
      return group.allClosed;
    }
    return true;
  });
  const visibleGroups = keyword
    ? tabGroups.filter((group) => {
        const searchable = [
          group.counterpartName,
          group.counterpartDistrict,
          threadCounterpartLabel(group.counterpartRole),
          group.subjectSummary,
          ...group.messages.map((entry) => entry.message.body),
        ];
        return searchable.some((value) =>
          (value || "").toLowerCase().includes(keyword),
        );
      })
    : tabGroups;
  const visibleVolunteers = keyword
    ? volunteerItems.filter((volunteer) =>
        [
          volunteer.name,
          volunteer.email,
          volunteer.district,
          volunteer.upazila,
        ].some((value) => (value || "").toLowerCase().includes(keyword)),
      )
    : volunteerItems;

  const activeGroup =
    (role === "admin"
      ? adminChatGroups.find((group) => group.id === selectedId)
      : visibleGroups.find((group) => group.id === selectedId)) ??
    (role === "admin" && tab === "volunteers"
      ? null
      : visibleGroups[0] ?? null);
  const activeName = activeGroup?.counterpartName || "this conversation";
  const activeRoleLabel = activeGroup
    ? threadCounterpartLabel(activeGroup.counterpartRole)
    : "Participant";
  const replyThread = activeGroup?.latestOpenThread ?? null;

  async function handleReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replyThread || isReplying) return;

    const parsed = replySchema.safeParse({ replyText });
    if (!parsed.success) {
      setActionError(firstErrorMessage(parsed.error));
      return;
    }

    setIsReplying(true);
    setActionError(null);
    setNotice(null);
    try {
      await replyToThread(replyThread.id, parsed.data.replyText);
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
    if (!activeGroup || isReviewing) return;
    const openThreads = activeGroup.threads.filter(
      (thread) => thread.status !== "closed",
    );
    if (openThreads.length === 0) return;

    setIsReviewing(true);
    setActionError(null);
    setNotice(null);
    try {
      await Promise.all(
        openThreads.map((thread) => markThreadReviewed(thread.id)),
      );
      setNotice("Conversation marked as reviewed.");
      onChanged();
    } catch (caught) {
      setActionError(
        getErrorMessage(caught, "Could not mark this conversation as reviewed."),
      );
    } finally {
      setIsReviewing(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 items-stretch gap-3 sm:gap-4 md:grid-cols-12">
        {/* Left: conversation finder + scrollable thread list */}
        <aside
          aria-label="Conversations"
          className="flex h-[340px] max-h-[calc(100svh-17rem)] min-h-[240px] flex-col gap-2.5 overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:h-[420px] sm:max-h-[calc(100svh-14rem)] sm:min-h-[300px] sm:gap-3 sm:p-4 md:col-span-4 md:h-[560px]"
        >
          {tabs.length > 0 ? (
            <div
              role="tablist"
              aria-label="Filter conversations"
              className={`grid shrink-0 gap-1 rounded-lg border border-outline-variant bg-surface-low p-1 ${
                tabs.length === 3 ? "grid-cols-3" : "grid-cols-2"
              }`}
            >
              {tabs.map((item) => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTab(item.key);
                      setActionError(null);
                      setNotice(null);
                    }}
                    className={
                      active
                        ? "rounded-md border border-outline-variant bg-surface-lowest px-2 py-1.5 text-xs font-semibold text-primary shadow-sm"
                        : "rounded-md px-2 py-1.5 text-xs font-medium text-on-surface-variant transition-colors hover:text-foreground"
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex shrink-0 items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold text-foreground">
                All Volunteers
              </span>
              <span className="font-mono text-[11px] text-on-surface-variant">
                {groups.length}{" "}
                {groups.length === 1 ? "volunteer" : "volunteers"}
              </span>
            </div>
          )}

          <div className="relative shrink-0">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                role === "admin"
                  ? "Search volunteer by name or district..."
                  : role === "volunteer"
                    ? "Search donor or admin by name..."
                    : "Search conversation by name or district..."
              }
              aria-label="Search conversations"
              className={`${dashboardInputClass} pl-9`}
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
            {role === "admin" && tab === "volunteers" ? (
              volunteersQuery.isLoading && !volunteersQuery.data ? (
                <div className="rounded-lg border border-dashed border-outline-variant bg-surface-lowest p-4 text-center text-xs text-on-surface-variant">
                  Loading volunteers...
                </div>
              ) : volunteersQuery.error ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-lowest p-4 text-center text-xs text-on-surface-variant">
                  <span>{volunteersQuery.error}</span>
                  <button
                    type="button"
                    onClick={volunteersQuery.refetch}
                    className="inline-flex h-8 items-center rounded-lg border border-outline-variant px-3 text-xs font-semibold text-foreground hover:bg-surface-low"
                  >
                    Retry
                  </button>
                </div>
              ) : visibleVolunteers.length === 0 ? (
                <div className="rounded-lg border border-dashed border-outline-variant bg-surface-lowest p-4 text-center text-xs text-on-surface-variant">
                  No active volunteers match your search.
                </div>
              ) : (
                visibleVolunteers.map((volunteer) => {
                  const group = adminChatGroups.find(
                    (item) => item.id === volunteer.id,
                  );
                  const hasOpenChat = Boolean(group && !group.allClosed);
                  const active = activeGroup?.id === volunteer.id;
                  const lastEntry = group?.messages[group.messages.length - 1];
                  return (
                    <button
                      key={volunteer.id}
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setNotice(null);
                        if (hasOpenChat && group) {
                          setSelectedId(group.id);
                        } else {
                          setAdminComposeTarget(volunteer);
                        }
                      }}
                      aria-pressed={active}
                      className={`flex w-full shrink-0 flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? "border-primary bg-surface-low"
                          : "border-outline-variant bg-surface-lowest hover:border-primary/50"
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className={threadBadgeClass("Volunteer")}>
                          {volunteer.district
                            ? `Volunteer · ${volunteer.district}`
                            : "Volunteer"}
                        </span>
                        {group && (
                          <span
                            suppressHydrationWarning
                            className="shrink-0 text-[11px] text-on-surface-variant tabular-nums"
                          >
                            {formatThreadTime(group.lastMessageAt)}
                          </span>
                        )}
                      </span>
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="truncate font-heading text-sm font-bold text-foreground">
                          {volunteer.name || "Volunteer"}
                        </span>
                        <span
                          className={
                            hasOpenChat
                              ? "shrink-0 rounded-full bg-success-container px-2 py-0.5 text-[10px] font-semibold text-on-success-container"
                              : "shrink-0 rounded-full bg-info-container px-2 py-0.5 text-[10px] font-semibold text-on-info-container"
                          }
                        >
                          {hasOpenChat ? "Open Chat" : "New"}
                        </span>
                      </span>
                      <span className="line-clamp-1 text-xs text-on-surface-variant">
                        {hasOpenChat
                          ? lastEntry?.message.body || "Continue conversation"
                          : group
                            ? "Previous chat closed · Start a new message"
                            : "Click to start a conversation"}
                      </span>
                    </button>
                  );
                })
              )
            ) : visibleGroups.length === 0 ? (
              <div className="rounded-lg border border-dashed border-outline-variant bg-surface-lowest p-4 text-center text-xs text-on-surface-variant">
                No conversations match your search.
              </div>
            ) : (
              visibleGroups.map((group) => {
                const active = activeGroup?.id === group.id;
                const lastEntry = group.messages[group.messages.length - 1];
                const preview = lastEntry?.message.body || "No messages yet.";
                const badgeLabel = threadMetaLabel(group);
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(group.id);
                      setActionError(null);
                      setNotice(null);
                    }}
                    aria-pressed={active}
                    className={`flex w-full shrink-0 flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? "border-primary bg-surface-low"
                        : "border-outline-variant bg-surface-lowest hover:border-primary/50"
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span
                        className={threadBadgeClass(
                          threadCounterpartLabel(group.counterpartRole),
                        )}
                      >
                        {badgeLabel}
                      </span>
                      <span
                        suppressHydrationWarning
                        className="shrink-0 text-[11px] text-on-surface-variant tabular-nums"
                      >
                        {formatThreadTime(group.lastMessageAt)}
                      </span>
                    </span>
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="truncate font-heading text-sm font-bold text-foreground">
                        {group.counterpartName}
                      </span>
                      <span
                        className={threadStatusBadgeClass(
                          group.allClosed ? "closed" : "open",
                        )}
                      >
                        {threadStatusLabel(group.allClosed ? "closed" : "open")}
                      </span>
                    </span>
                    <span className="line-clamp-1 text-xs text-on-surface-variant">
                      {preview}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: active conversation */}
        <section
          aria-label="Active conversation"
          className="flex h-[400px] max-h-[calc(100svh-17rem)] min-h-[260px] flex-col gap-3 overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:h-[440px] sm:max-h-[calc(100svh-14rem)] sm:min-h-[300px] sm:gap-4 sm:p-4 md:col-span-8 md:h-[560px] md:p-5"
        >
          {activeGroup ? (
            <>
              <header className="flex shrink-0 flex-col gap-2 border-b border-outline-variant pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:pb-4">
                <div className="min-w-0 sm:flex-1">
                  <span
                    className={threadBadgeClass(
                      threadCounterpartLabel(activeGroup.counterpartRole),
                    )}
                  >
                    {threadMetaLabel(activeGroup)}
                  </span>
                  <h2 className="mt-2 font-heading text-lg font-bold text-foreground">
                    {activeName}
                  </h2>
                  <p className="mt-0.5 text-xs text-on-surface-variant">
                    {role === "donor"
                      ? `You ↔ ${activeName} (${activeRoleLabel})`
                      : `${activeRoleLabel} (${activeName}) ↔ ${ROLE_LABELS[role]} (You)`}
                  </p>
                  {activeGroup.subjectSummary && (
                    <p
                      className="mt-0.5 truncate text-[11px] text-on-surface-variant/80"
                      title={activeGroup.subjectSummary}
                    >
                      {activeGroup.threads.length > 1
                        ? `${activeGroup.threads.length} conversations · ${activeGroup.subjectSummary}`
                        : activeGroup.subjectSummary}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:ml-auto sm:flex-nowrap sm:self-start">
                  {role === "admin" && (
                    <Link
                      href="/dashboard/admin/all-users"
                      className="inline-flex h-8 items-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Open All Users
                    </Link>
                  )}
                  {role === "volunteer" && (
                    <Link
                      href="/dashboard/volunteers/blood-camp-announcements"
                      className="inline-flex h-8 items-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Announce Camp
                    </Link>
                  )}
                  {role === "volunteer" && !activeGroup.allClosed && (
                    <button
                      type="button"
                      disabled={isReviewing}
                      onClick={handleMarkReviewed}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-success/30 bg-success-container px-3 text-xs font-semibold text-on-success-container transition-colors hover:opacity-90 disabled:opacity-60"
                    >
                      {isReviewing ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      )}
                      Mark Reviewed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setThreadDeleteOpen(true)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-danger/10 px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger/15"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </header>

              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain pr-1">
                {activeGroup.messages.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-outline-variant bg-background p-4 text-center text-xs text-on-surface-variant">
                    Start a conversation with {activeName}.
                  </div>
                ) : (
                  activeGroup.messages.map(({ threadId, threadSubject, message }) => {
                    const isOwn = currentUserId
                      ? message.senderUserId === currentUserId
                      : normalizeRole(message.senderRole) === role;
                    const roleLabel = senderRoleLabel(message.senderRole);
                    return (
                      <article
                        key={message.id}
                        className={`relative max-w-[90%] rounded-lg border border-outline-variant p-2.5 sm:max-w-[88%] sm:p-3.5 ${
                          isOwn
                            ? "self-end bg-surface-low"
                            : "self-start bg-background"
                        } ${message.canDelete ? "pr-10" : ""}`}
                      >
                        {message.canDelete && (
                          <button
                            type="button"
                            onClick={() =>
                              setMessageToDelete({
                                threadId,
                                messageId: message.id,
                              })
                            }
                            aria-label="Delete your message"
                            title="Delete message"
                            className="absolute top-2.5 right-2.5 inline-flex size-6 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {activeGroup.threads.length > 1 && threadSubject && (
                          <p className="mb-1 line-clamp-1 text-[10px] font-semibold tracking-wide text-primary/70">
                            {threadSubject}
                          </p>
                        )}
                        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className={`text-xs font-semibold ${
                              isOwn ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {isOwn
                              ? `${message.senderName || "You"} (You)`
                              : `${message.senderName || "Participant"}${roleLabel ? ` · ${roleLabel}` : ""}`}
                          </span>
                          <span
                            suppressHydrationWarning
                            className="text-[10px] text-on-surface-variant tabular-nums"
                          >
                            {formatThreadTime(message.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap text-foreground sm:text-sm">
                          {message.body}
                        </p>
                      </article>
                    );
                  })
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 border-t border-outline-variant pt-4">
                {notice && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-1.5 text-xs font-medium text-on-success-container"
                  >
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    {notice}
                  </p>
                )}
                {!replyThread ? (
                  <p className="rounded-lg border border-outline-variant bg-surface-low px-4 py-3 text-center text-xs text-on-surface-variant">
                    This conversation is closed and can no longer receive
                    replies.
                  </p>
                ) : (
                  <form
                    onSubmit={handleReply}
                    noValidate
                    className="flex flex-col gap-2"
                  >
                    {actionError && (
                      <p role="alert" className="text-xs font-medium text-danger">
                        {actionError}
                      </p>
                    )}
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <label className="min-w-0 flex-1">
                        <span className="sr-only">Reply message</span>
                        <input
                          type="text"
                          value={replyText}
                          onChange={(event) => setReplyText(event.target.value)}
                          placeholder={`Message ${activeName}...`}
                          maxLength={2000}
                          className={dashboardInputClass}
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={isReplying}
                        className="pulse-btn inline-flex h-9 shrink-0 items-center justify-center gap-1.5 px-4 text-xs font-semibold disabled:opacity-65 sm:h-10 sm:gap-2 sm:px-5 sm:text-sm"
                      >
                        {isReplying ? (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Send className="size-4" aria-hidden="true" />
                        )}
                        {isReplying ? "Sending..." : "Send Message"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-6 text-center text-sm text-on-surface-variant">
              {role === "admin" && tab === "volunteers"
                ? "Select a volunteer from All Volunteers to start or continue a conversation."
                : "No conversations match your filters."}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(messageToDelete)}
        onOpenChange={(open) => {
          if (!open) setMessageToDelete(null);
        }}
        title="Delete this message?"
        description="This message will be removed from the conversation for everyone and cannot be restored from the chat."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (!messageToDelete) return;
          await deleteThreadMessage(
            messageToDelete.threadId,
            messageToDelete.messageId,
          );
          setMessageToDelete(null);
          setActionError(null);
          setNotice("Message deleted.");
          onChanged();
        }}
      />

      <ConfirmDialog
        open={threadDeleteOpen}
        onOpenChange={setThreadDeleteOpen}
        title="Delete this conversation?"
        description={`All conversations with ${activeName} will be removed for every participant. This cannot be undone.`}
        confirmLabel="Delete conversation"
        onConfirm={async () => {
          if (!activeGroup) return;
          await Promise.all(
            activeGroup.threads.map((thread) =>
              deleteMessageThread(thread.id),
            ),
          );
          setThreadDeleteOpen(false);
          setSelectedId(null);
          setActionError(null);
          setNotice(null);
          onChanged();
        }}
      />

      {role === "admin" && adminComposeTarget && (
        <ComposeDialog
          key={adminComposeTarget.id}
          role="admin"
          open
          recipient={{
            id: adminComposeTarget.id,
            name: adminComposeTarget.name || "Volunteer",
          }}
          onOpenChange={(open) => {
            if (!open) setAdminComposeTarget(null);
          }}
          onSent={(thread) => {
            const targetName = adminComposeTarget.name || "the volunteer";
            setAdminComposeTarget(null);
            setTab("all");
            setSelectedId(thread?.counterpartUserId || adminComposeTarget.id);
            setNotice(`Message sent to ${targetName}.`);
            onChanged();
          }}
        />
      )}
    </>
  );
}

const ROLE_COPY: Record<
  UserRole,
  {
    eyebrow: string;
    title: string;
    description: string;
    composeLabel?: string;
    eyebrowClass: string;
  }
> = {
  donor: {
    eyebrow: "Donor → Volunteer Only",
    title: "Messages to Volunteer",
    description:
      "Apply to become a volunteer, inform volunteers about a new blood event, or ask for help. Continue your active chats or start a new message to the Volunteer Desk.",
    composeLabel: "Message Volunteer",
    eyebrowClass: "bg-info-container text-on-info-container",
  },
  volunteer: {
    eyebrow: "Donor Resolution & Public Coordination",
    title: "Volunteer Messages",
    description:
      "Respond to Donor messages, escalate to Admin, or review public urgent coordination messages from the Home page.",
    composeLabel: "Message Admin",
    eyebrowClass: "border border-primary/20 bg-primary/10 text-primary",
  },
  admin: {
    eyebrow: "Admin → Volunteer Coordination",
    title: "Admin Messages",
    description:
      "Start a new conversation with any active volunteer or continue existing volunteer chats. Donor messages remain handled at the Volunteer level.",
    eyebrowClass: "border border-primary/20 bg-primary/10 text-primary",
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
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-low p-3 sm:gap-3 sm:p-4">
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p className="text-[11px] leading-relaxed text-on-surface-variant sm:text-sm">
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
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3.5 py-2.5 text-xs font-medium text-on-success-container sm:px-4 sm:py-3 sm:text-sm"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}
      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger sm:px-4 sm:py-3 sm:text-sm"
        >
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {messages.map((item) => {
          const isReviewed = item.status === "reviewed";
          const isReviewing = reviewingId === item.id;
          return (
            <article
              key={item.id}
              className={`${dashboardCardClass} relative flex flex-col justify-between gap-3 p-3.5 sm:gap-4 sm:p-5`}
            >
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                aria-label={`Delete public message from ${item.name || "sender"}`}
                title="Delete message"
                className="absolute top-3 right-3 inline-flex size-7 shrink-0 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>

              <div className="flex flex-col gap-3 pr-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      isReviewed
                        ? "inline-flex w-fit items-center rounded-full bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container"
                        : "inline-flex w-fit items-center rounded-full bg-info-container px-2.5 py-0.5 text-[11px] font-semibold text-on-info-container"
                    }
                  >
                    {isReviewed ? "Reviewed" : "New Inquiry"}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {formatDhakaDateTime(item.createdAt)}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                    {item.name}
                  </h3>
                  <a
                    href={`mailto:${item.email}`}
                    className="w-fit break-all font-mono text-xs text-on-surface-variant hover:text-primary"
                  >
                    {item.email}
                  </a>
                </div>

                <p className="text-xs leading-relaxed whitespace-pre-wrap text-on-surface-variant sm:text-sm">
                  {item.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant pt-3">
                <Link
                  href="/dashboard/volunteers/important-announcements"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:h-9 sm:px-3.5 sm:text-xs"
                >
                  <Megaphone className="size-3.5" aria-hidden="true" />
                  Post to Important Notices
                </Link>
                <button
                  type="button"
                  disabled={isReviewed || isReviewing}
                  onClick={() => handleMarkReviewed(item)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-outline-variant px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low disabled:cursor-default disabled:opacity-60 sm:h-9 sm:px-3.5 sm:text-xs"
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
      <header className="flex flex-col justify-between gap-2 border-b border-outline-variant pb-3 sm:gap-3 sm:pb-4 md:flex-row md:items-end md:pb-6">
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold sm:px-3 sm:py-1 sm:text-xs ${copy.eyebrowClass}`}
          >
            <Lock className="size-3 sm:size-3.5" aria-hidden="true" />
            {copy.eyebrow}
          </span>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
            {copy.title}
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-on-surface-variant sm:text-sm">
            {copy.description}
          </p>
        </div>
        {copy.composeLabel && (
          <button
            type="button"
            onClick={() => {
              setComposeOpen(true);
              setNotice(null);
            }}
            className="pulse-btn inline-flex shrink-0 items-center justify-center gap-1.5 self-start px-3.5 py-2 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm md:self-auto"
          >
            <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
            {copy.composeLabel}
          </button>
        )}
      </header>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3.5 py-2.5 text-xs font-medium text-on-success-container sm:px-4 sm:py-3 sm:text-sm"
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
                ? "inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-primary shadow-sm sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
                : "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-on-surface-variant transition-colors hover:text-foreground sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
            }
          >
            <MessageSquare className="size-3.5 sm:size-4" aria-hidden="true" />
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
                ? "inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-primary shadow-sm sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
                : "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-on-surface-variant transition-colors hover:text-foreground sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
            }
          >
            <Globe className="size-3.5 sm:size-4" aria-hidden="true" />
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
                  className="pulse-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <MessagesSquare className="size-3.5 sm:size-4" aria-hidden="true" />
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
