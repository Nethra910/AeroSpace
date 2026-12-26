import { useEffect, useRef, useState } from "react";
import { getHistory, deleteThread } from "./chatbotApi.js";
import { errorMessage } from "./errorMessage.js";
import ApprovalCard from "./ApprovalCard.jsx";
import ChatInput from "./ChatInput.jsx";
import Message from "./Message.jsx";

export default function Chat({
  threadId,
  isNew,
  onBusyChange,
  onSaved,
  onDeleted,
  onOpenMenu,
}) {
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [streaming, setStreaming] = useState("");
  const [status, setStatus] = useState("");

  const controller = useRef(null);
  const partial = useRef("");
  const bottom = useRef(null);
  const composer = useRef(null);

  async function loadHistory() {
    try {
      const data = await getHistory(threadId);
      setMessages(data.messages);
      setPending(data.pending);
      setError("");
    } catch (e) {
      if (e.response?.status === 404) {
        setMessages([]);
        setPending(null);
        setError("This chat no longer exists.");
        onSaved();
      } else {
        setError(errorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isNew) loadHistory();
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending, busy, streaming, status]);

  function showPartial(text) {
    partial.current = text;
    setStreaming(text);
  }

  function handleEvent(event) {
    if (event.type === "token") {
      showPartial(partial.current + event.text);
      setStatus("");
    } else if (event.type === "tool") {
      showPartial("");
      setStatus(event.label);
    }
  }

  function start() {
    controller.current = new AbortController();

    setBusy(true);
    onBusyChange(true);
    setError("");
    setStatus("Thinking...");
    showPartial("");

    return {
      signal: controller.current.signal,
      onEvent: handleEvent,
    };
  }

  function finish() {
    setBusy(false);
    onBusyChange(false);
    setStatus("");
    showPartial("");
  }

  const addMessage = (role, content) =>
    setMessages((list) => [...list, { role, content }]);

  function handleSend(text) {
    addMessage("user", text);
    return start();
  }

  function handleResult(result) {
    if (result.status === "approval_required") {
      setPending(result.details);
    } else {
      setPending(null);
      addMessage("assistant", result.answer);
    }

    finish();
    onSaved();
  }

  async function handleError(e, { sending }) {
    if (controller.current?.signal.aborted) {
      if (partial.current) {
        addMessage("assistant", `${partial.current}\n\n_(stopped)_`);
      }

      finish();
      onSaved();
      return;
    }

    if (e.response?.status === 409) {
      await loadHistory();
    } else if (sending && !e.delivered) {
      setMessages((list) => list.slice(0, -1));
    }

    setError(e.delivered ? e.message : errorMessage(e));
    finish();
  }

  async function handleDelete() {
    if (!window.confirm("Delete this chat? This cannot be undone.")) {
      return;
    }

    setBusy(true);
    onBusyChange(true);
    setError("");

    try {
      await deleteThread(threadId);
      finish();
      onDeleted(threadId);
    } catch (e) {
      setError(errorMessage(e));
      finish();
    }
  }

  const shown = streaming
    ? [
        ...messages,
        {
          role: "assistant",
          content: streaming,
          streaming: true,
        },
      ]
    : messages;

  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#070b12] text-[#f2f5f7]">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#263443] px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open chat history"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-[#111a26] hover:text-white focus-visible:outline-2 focus-visible:outline-[#61d6d1]"
          >
            ☰
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight">
              Admin Database Assistant
            </h1>
            <p className="text-[10px] text-[#61d6d1]">MANI Aerospace</p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy || loading}
            className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-red-950 hover:text-red-400 disabled:opacity-50"
          >
            Delete
          </button>
        )}
      </header>

      <section className="min-h-0 flex-1 overflow-y-auto px-3 sm:px-4">
        <div className="mx-auto flex min-h-full w-full flex-col gap-4 py-5">
          {loading && <Message role="status" content="Loading history..." />}

          {!loading && !messages.length && (
            <div className="my-auto flex flex-col items-center gap-3 text-center">
              <div className="grid size-14 place-items-center rounded-2xl border border-[#61d6d1]/20 bg-[#61d6d1]/10">
                <span className="text-2xl text-[#61d6d1]">✦</span>
              </div>

              <h2 className="text-xl font-semibold tracking-tight">Hello!</h2>

              <p className="max-w-xs text-sm leading-6 text-slate-400">
                Ask me questions about your MANI Aerospace database.
              </p>

              <button
                type="button"
                onClick={() =>
                  composer.current?.querySelector("textarea")?.focus()
                }
                className="mt-2 rounded-lg border border-[#263443] bg-[#111a26] px-4 py-2 text-sm font-semibold text-[#61d6d1] transition hover:bg-[#1b2938] focus-visible:outline-2 focus-visible:outline-[#61d6d1]"
              >
                Get started
              </button>
            </div>
          )}

          {shown.map((message, index) => (
            <Message
              key={index}
              role={message.role}
              content={message.content}
              streaming={message.streaming}
            />
          ))}

          {pending && (
            <ApprovalCard
              threadId={threadId}
              approval={pending}
              busy={busy}
              onStart={start}
              onResult={handleResult}
              onError={(e) => handleError(e, { sending: false })}
            />
          )}

          {status && <Message role="status" content={status} />}

          <div ref={bottom} />
        </div>
      </section>

      <div
        ref={composer}
        className="shrink-0 border-t border-[#263443] bg-[#0b111b] px-3 pb-3 pt-3 sm:px-4"
      >
        {error && (
          <div className="mx-auto mb-3 w-full">
            <Message role="error" content={error} />
          </div>
        )}

        <ChatInput
          threadId={threadId}
          busy={busy}
          onStop={() => controller.current?.abort()}
          disabled={busy || loading || !!pending}
          placeholder={
            pending
              ? "Approve or reject the request first"
              : "Ask about your data..."
          }
          onStart={handleSend}
          onResult={handleResult}
          onError={(e) => handleError(e, { sending: true })}
        />

        <p className="mt-2 text-center text-[10px] text-slate-500">
          AI-generated responses may require verification.
        </p>
      </div>
    </main>
  );
}
