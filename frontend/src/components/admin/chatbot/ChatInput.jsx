import { useState } from "react";
import { sendMessage } from "./chatbotApi.js";

export default function ChatInput({
  threadId,
  busy,
  disabled,
  placeholder,
  onStart,
  onStop,
  onResult,
  onError,
}) {
  const [value, setValue] = useState("");

  async function submit(event) {
    event?.preventDefault();

    const message = value.trim();
    if (!message || disabled) return;

    setValue("");
    const options = onStart(message);

    try {
      onResult(await sendMessage(message, threadId, options));
    } catch (e) {
      if (!options.signal.aborted && !e.delivered) {
        setValue(message);
      }

      onError(e);
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex w-full items-stretch gap-2">
      <textarea
        aria-label="Message"
        rows={2}
        maxLength={2000}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        className="min-w-0 flex-1 resize-none rounded-xl border border-[#263443] bg-[#0b111b] px-4 py-3 text-sm leading-6 text-[#f2f5f7] placeholder:text-slate-500 transition-colors hover:border-[#3b5364] focus:border-[#61d6d1] focus:outline-none focus:ring-2 focus:ring-[#61d6d1]/20 disabled:opacity-50"
      />

      {busy ? (
        <button
          type="button"
          onClick={onStop}
          className="w-16 shrink-0 rounded-xl border border-[#263443] bg-[#111a26] text-sm font-semibold text-[#f2f5f7] transition hover:bg-[#1b2938] focus-visible:outline-2 focus-visible:outline-[#61d6d1]"
        >
          Stop
        </button>
      ) : (
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="w-16 shrink-0 rounded-xl bg-[#61d6d1] text-sm font-semibold text-[#070b12] transition hover:bg-[#7de4df] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Send
        </button>
      )}
    </form>
  );
}
