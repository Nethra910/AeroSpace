import { useState } from "react";
import Chat from "./Chat.jsx";
import Sidebar from "./Sidebar.jsx";

function App({ isExpanded = false }) {
  const [thread, setThread] = useState(() => ({
    id: crypto.randomUUID(),
    isNew: true,
  }));

  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const createThread = () => {
    if (busy) return;

    setThread({
      id: crypto.randomUUID(),
      isNew: true,
    });

    setMenuOpen(false);
  };

  const selectThread = (threadId) => {
    if (busy) return;

    setThread({
      id: threadId,
      isNew: false,
    });

    setMenuOpen(false);
  };

  const handleSaved = () => {
    setThread((prev) => ({
      ...prev,
      isNew: false,
    }));

    setRefreshKey((prev) => prev + 1);
  };

  const handleDeleted = () => {
    setThread({
      id: crypto.randomUUID(),
      isNew: true,
    });

    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="relative flex h-full min-h-0 w-full overflow-hidden bg-[#0b111b] text-[#f2f5f7]">
      {menuOpen && !isExpanded && (
        <button
          type="button"
          aria-label="Close conversation menu"
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 z-30 bg-black/50"
        />
      )}

      <Sidebar
        activeId={thread.id}
        onSelect={selectThread}
        onNew={createThread}
        refreshKey={refreshKey}
        open={menuOpen}
        disabled={busy}
        expanded={isExpanded}
        onClose={() => setMenuOpen(false)}
        onDeleted={handleDeleted}
      />

      <div className="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col">
        <Chat
          key={thread.id}
          threadId={thread.id}
          isNew={thread.isNew}
          onBusyChange={setBusy}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
          onOpenMenu={() => setMenuOpen((prev) => !prev)}
        />
      </div>
    </div>
  );
}

export default App;
