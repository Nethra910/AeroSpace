import { useEffect, useState } from "react";
import { deleteThread, listThreads } from "./chatbotApi.js";
import { errorMessage } from "./errorMessage.js";

export default function Sidebar({
  activeId,
  disabled,
  refreshKey,
  onSelect,
  onNew,
  onDeleted,
  open,
  onClose,
  expanded = false,
}) {
  const [threads, setThreads] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    listThreads()
      .then((data) => {
        if (cancelled) return;
        setThreads(data.threads || []);
        setError("");
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e));
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  async function remove(thread) {
    if (!window.confirm(`Delete "${thread.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteThread(thread.id);
      setThreads((list) => list.filter((item) => item.id !== thread.id));
      setError("");
      onDeleted?.(thread.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const sidebarPosition = expanded
    ? `relative z-20 shrink-0 ${
        open
          ? "w-[clamp(190px,22%,260px)] translate-x-0"
          : "w-0 -translate-x-full"
      }`
    : `absolute inset-y-0 left-0 z-40 w-64 max-w-[85%] ${
        open ? "translate-x-0" : "-translate-x-full"
      }`;

  return (
    <aside
      aria-label="Conversation sidebar"
      aria-hidden={!open}
      className={`
        ${sidebarPosition}
        flex h-full min-h-0 flex-col
        overflow-hidden border-r border-[#263443]
        bg-[#0b111b] shadow-2xl
        transition-[width,transform] duration-300 ease-in-out
        motion-reduce:transition-none
      `}
    >
      <div className="flex h-full min-h-0 w-full flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-[#263443] p-3">
          <button
            type="button"
            onClick={onNew}
            disabled={disabled}
            className="min-w-0 flex-1 rounded-lg bg-[#61d6d1] px-3 py-2.5 text-sm font-semibold text-[#070b12] transition hover:bg-[#7de4df] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + New chat
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#1b2938] hover:text-white"
          >
            ✕
          </button>
        </div>

        {error && (
          <p role="alert" className="mx-3 mb-2 mt-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <div className="shrink-0 px-3 pb-2 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Recent conversations
          </p>
        </div>

        <nav
          aria-label="Chats"
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-3"
        >
          {threads.map((thread) => (
            <div
              key={thread.id}
              className={`group flex shrink-0 items-center rounded-lg border border-transparent transition-colors hover:border-[#263443] ${
                thread.id === activeId
                  ? "border-[#61d6d1]/20 bg-[#61d6d1]/10 font-medium text-[#61d6d1]"
                  : "text-slate-400 hover:bg-[#111a26] hover:text-[#f2f5f7]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  thread.id === activeId ? onClose() : onSelect(thread.id)
                }
                disabled={disabled && thread.id !== activeId}
                aria-current={thread.id === activeId ? "page" : undefined}
                title={thread.title}
                className="min-w-0 flex-1 truncate rounded-lg py-2.5 pl-3 pr-1 text-left text-sm leading-5 focus-visible:outline-2 focus-visible:outline-[#61d6d1] disabled:cursor-default"
              >
                {thread.title}
              </button>

              <button
                type="button"
                onClick={() => remove(thread)}
                disabled={disabled}
                aria-label={`Delete ${thread.title}`}
                title="Delete chat"
                className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-xs text-slate-500 transition hover:bg-red-950 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ✕
              </button>
            </div>
          ))}

          {!threads.length && !error && (
            <p className="px-3 py-4 text-center text-xs text-slate-500">
              No conversations yet.
            </p>
          )}
        </nav>
      </div>
    </aside>
  );
}
