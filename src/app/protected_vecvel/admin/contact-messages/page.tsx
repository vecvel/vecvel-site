"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  HiOutlineCalendar,
  HiOutlineEnvelope,
  HiOutlineEnvelopeOpen,
  HiOutlineEye,
  HiOutlinePhone,
  HiOutlineTrash,
  HiOutlineUser,
} from "react-icons/hi2";
import { toast } from "sonner";
import { TablePagination } from "@/components/admin/table-pagination";
import { TableSearchBar } from "@/components/admin/table-search-bar";

interface ContactMessage {
  id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  subject: string | null;
  message: string;
  status: "unread" | "read";
  appName?: string | null;
  appSlug?: string | null;
  platform?: string | null;
  createdAt: string;
}

export default function ContactMessagesAdminPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">(
    "all",
  );
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(
    null,
  );

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/contact-messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(Array.isArray(data) ? data : []);
      }
    } catch {
      toast.error("Failed to load contact messages");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  async function updateStatus(id: string, newStatus: "read" | "unread") {
    try {
      const res = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m)),
        );
        if (selectedMessage?.id === id) {
          setSelectedMessage((prev) =>
            prev ? { ...prev, status: newStatus } : null,
          );
        }
        window.dispatchEvent(new Event("contact-messages-updated"));
        toast.success(`Message marked as ${newStatus}`);
      }
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this message?")) return;

    try {
      const res = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selectedMessage?.id === id) {
          setSelectedMessage(null);
        }
        window.dispatchEvent(new Event("contact-messages-updated"));
        toast.success("Message deleted");
      }
    } catch {
      toast.error("Failed to delete message");
    }
  }

  function openMessageDetail(msg: ContactMessage) {
    setSelectedMessage(msg);
    if (msg.status === "unread") {
      updateStatus(msg.id, "read");
    }
  }

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages],
  );

  const uniqueAppNames = useMemo(() => {
    const names = new Set<string>();
    for (const m of messages) {
      if (m.appName) names.add(m.appName);
    }
    return Array.from(names);
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      const matchStatus = statusFilter === "all" || msg.status === statusFilter;
      const matchSource =
        sourceFilter === "all" ||
        (sourceFilter === "general"
          ? !msg.appName
          : msg.appName === sourceFilter);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        msg.name.toLowerCase().includes(q) ||
        (msg.email && msg.email.toLowerCase().includes(q)) ||
        (msg.mobile && msg.mobile.toLowerCase().includes(q)) ||
        (msg.subject && msg.subject.toLowerCase().includes(q)) ||
        (msg.appName && msg.appName.toLowerCase().includes(q)) ||
        msg.message.toLowerCase().includes(q);
      return matchStatus && matchSource && matchSearch;
    });
  }, [messages, statusFilter, sourceFilter, searchQuery]);

  const totalPages = Math.ceil(filteredMessages.length / pageSize) || 1;
  const paginatedMessages = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMessages.slice(start, start + pageSize);
  }, [filteredMessages, currentPage, pageSize]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Contact Messages
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Inquiries received from the public website contact form.{" "}
            {unreadCount > 0 && (
              <span className="font-semibold text-destructive">
                ({unreadCount} unread)
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1 max-w-md">
          <TableSearchBar
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            placeholder="Search by sender, email, subject, or text..."
          />
        </div>

        <div className="inline-flex rounded border border-border bg-muted/40 p-1 text-xs">
          {(["all", "unread", "read"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStatusFilter(s);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded font-medium capitalize transition-colors ${
                statusFilter === s
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "all"
                ? `All (${messages.length})`
                : s === "unread"
                  ? `Unread (${unreadCount})`
                  : "Read"}
            </button>
          ))}
        </div>

        <select
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 text-xs border border-input rounded bg-background text-foreground"
        >
          <option value="all">All Sources (Site & Apps)</option>
          <option value="general">General Website Only</option>
          {uniqueAppNames.map((name) => (
            <option key={name} value={name}>
              App: {name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase">
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider">
                  Status
                </th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider">
                  Sender
                </th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider">
                  Source
                </th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider">
                  Subject & Preview
                </th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider">
                  Date
                </th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-muted-foreground"
                  >
                    Loading messages...
                  </td>
                </tr>
              ) : paginatedMessages.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-muted-foreground"
                  >
                    {messages.length === 0
                      ? "No messages received."
                      : "No matching messages found."}
                  </td>
                </tr>
              ) : (
                paginatedMessages.map((msg) => (
                  <tr
                    key={msg.id}
                    onClick={() => openMessageDetail(msg)}
                    className={`hover:bg-accent/40 transition-colors cursor-pointer ${
                      msg.status === "unread" ? "bg-primary/5 font-medium" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      {msg.status === "unread" ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded font-semibold bg-destructive/10 text-destructive">
                          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                          <span>Unread</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded font-medium bg-muted text-muted-foreground">
                          Read
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground">
                        {msg.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {msg.email || msg.mobile || "No contact"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {msg.appName ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded font-semibold bg-primary/10 text-primary border border-primary/20">
                          <span>{msg.appName}</span>
                          {msg.platform && (
                            <span className="opacity-70 text-[10px] uppercase">
                              ({msg.platform})
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground font-medium">
                          General Site
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm truncate max-w-xs">
                        {msg.subject || "Inquiry"}
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-sm">
                        {msg.message}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </td>
                    {/* biome-ignore lint/a11y/useKeyWithClickEvents: only stops the row click; the buttons inside are focusable */}
                    <td
                      className="py-3.5 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(
                              msg.id,
                              msg.status === "unread" ? "read" : "unread",
                            )
                          }
                          className="p-1.5 text-muted-foreground hover:text-foreground rounded hover:bg-accent transition-colors"
                          title={
                            msg.status === "unread"
                              ? "Mark as Read"
                              : "Mark as Unread"
                          }
                        >
                          {msg.status === "unread" ? (
                            <HiOutlineEnvelopeOpen className="h-4 w-4" />
                          ) : (
                            <HiOutlineEnvelope className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openMessageDetail(msg)}
                          className="p-1.5 text-muted-foreground hover:text-foreground rounded hover:bg-accent transition-colors"
                          title="View"
                        >
                          <HiOutlineEye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          className="p-1.5 text-destructive hover:bg-destructive/10 rounded transition-colors"
                          title="Delete"
                        >
                          <HiOutlineTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredMessages.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-card border border-border rounded max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div className="min-w-0">
                <h3 className="text-xl font-bold [overflow-wrap:anywhere]">
                  {selectedMessage.subject || "Contact Inquiry"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Received{" "}
                  {new Date(selectedMessage.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="p-1 text-muted-foreground hover:text-foreground rounded"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded bg-muted/40 border border-border">
                <div className="flex items-center gap-2">
                  <HiOutlineUser className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">
                    {selectedMessage.name}
                  </span>
                </div>
                {selectedMessage.email && (
                  <div className="flex items-center gap-2">
                    <HiOutlineEnvelope className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="min-w-0 text-primary hover:underline truncate"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                )}
                {selectedMessage.mobile && (
                  <div className="flex items-center gap-2">
                    <HiOutlinePhone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {selectedMessage.mobile}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <HiOutlineCalendar className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="capitalize font-medium text-xs">
                    Status: {selectedMessage.status}
                  </span>
                </div>
              </div>

              {selectedMessage.appName && (
                <div className="flex items-center justify-between gap-3 p-3 rounded bg-primary/5 border border-primary/20">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      Associated App / Game:
                    </span>
                    <div className="text-sm font-bold text-foreground [overflow-wrap:anywhere]">
                      {selectedMessage.appName}{" "}
                      {selectedMessage.platform && (
                        <span className="capitalize text-xs font-normal text-muted-foreground">
                          ({selectedMessage.platform})
                        </span>
                      )}
                    </div>
                  </div>
                  {selectedMessage.appSlug && (
                    <a
                      href={`/apps/${selectedMessage.appSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-xs text-primary underline font-medium hover:text-primary/80"
                    >
                      View App Page &rarr;
                    </a>
                  )}
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Message Body
                </h4>
                <div className="p-4 rounded border border-input bg-background text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {selectedMessage.message}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => handleDelete(selectedMessage.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 rounded transition-colors"
              >
                <HiOutlineTrash className="h-4 w-4" />
                <span>Delete Message</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus(
                      selectedMessage.id,
                      selectedMessage.status === "unread" ? "read" : "unread",
                    )
                  }
                  className="px-3.5 py-2 border border-input rounded text-xs font-medium hover:bg-accent transition-colors"
                >
                  Mark as{" "}
                  {selectedMessage.status === "unread" ? "Read" : "Unread"}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded text-xs font-semibold hover:bg-primary/90 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
