import { useState } from "react";
import ChatbotApp from "./App.jsx";

function AdminChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const closeChat = () => {
    setIsOpen(false);
    setIsExpanded(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1000]">
      {isOpen && (
        <section
          className={`fixed flex flex-col overflow-hidden border border-white/10 bg-[#0b111b] text-white shadow-2xl transition-all duration-300
            ${
              isExpanded
                ? "inset-3 rounded-2xl"
                : "bottom-24 right-6 h-[min(650px,80vh)] w-[min(440px,calc(100vw-32px))] rounded-2xl"
            }
            max-sm:inset-0 max-sm:bottom-0 max-sm:right-0 max-sm:h-[100dvh] max-sm:w-full max-sm:rounded-none`}
        >
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#111a26] px-4">
            <span className="text-sm font-semibold text-[#61d6d1]">
              MANI AI Assistant
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="hidden rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:block"
                aria-label={isExpanded ? "Restore chatbot" : "Expand chatbot"}
                title={isExpanded ? "Restore" : "Expand"}
              >
                {isExpanded ? "⤡" : "⛶"}
              </button>

              <button
                type="button"
                onClick={closeChat}
                className="rounded-lg px-2 py-1 text-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close chatbot"
              >
                ×
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            <ChatbotApp isExpanded={isExpanded} />
          </div>
        </section>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
          className={`flex h-14 w-14 items-center justify-center rounded-full bg-[#f0a35b] text-lg font-extrabold text-[#07111d] shadow-xl transition hover:scale-105 hover:bg-[#ffb978] ${
            isOpen ? "hidden" : ""
          }`}
        >
          AI
        </button>
      </div>
    </div>
  );
}

export default AdminChatbot;
