import api from "./api.js";

function handleUnauthorized() {
  localStorage.removeItem("admin_token");
  window.location.href = "/admin/login?session=expired";
  throw new Error("Your admin session has expired.");
}

async function streamRequest(url, body, { signal, onEvent } = {}) {
  const baseURL = api.defaults.baseURL.replace(/\/$/, "");

  const response = await fetch(`${baseURL}${url}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (response.status === 401) {
    handleUnauthorized();
  }

  if (!response.ok) {
    throw new Error(`Chat request failed (${response.status}).`);
  }

  if (!response.body) {
    throw new Error("Streaming is not supported by this response.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let answer = "";
  let result = null;

  const processEvent = (rawEvent) => {
    const data = rawEvent
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("\n");

    if (!data) return;

    let event;

    try {
      event = JSON.parse(data);
    } catch {
      throw new Error("Invalid response from chatbot.");
    }

    if (event.type === "token") {
      answer += event.text || "";
    }

    if (event.type === "done") {
      result = {
        answer: event.answer ?? answer,
        ...event,
      };
    }

    if (event.type === "approval_required") {
      result = {
        ...event,
        status: "approval_required",
      };
    }

    if (event.type === "error") {
      const error = new Error(event.message || "Something went wrong.");
      error.delivered = true;
      throw error;
    }

    onEvent?.(event);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();

      buffer += decoder.decode(value || new Uint8Array(), {
        stream: !done,
      });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";

      for (const event of events) {
        processEvent(event);
      }

      if (done) break;
    }

    if (buffer.trim()) {
      processEvent(buffer);
    }

    return result || { answer };
  } finally {
    reader.releaseLock();
  }
}

export function streamAdminChat(options) {
  return streamRequest(
    "/admin/chat/stream",
    {
      message: options.message,
      thread_id: options.threadId,
    },
    options,
  );
}

export function sendMessage(message, threadId, options = {}) {
  return streamAdminChat({
    message,
    threadId,
    ...options,
  });
}

export function chatApproval(approved, threadId, options = {}) {
  return streamRequest(
    "/admin/chat/approve/stream",
    {
      thread_id: threadId,
      approved,
    },
    options,
  );
}

export async function getHistory(threadId) {
  const response = await api.get(
    `/admin/chat/history/${encodeURIComponent(threadId)}`,
  );

  return response.data;
}

export async function listThreads() {
  const response = await api.get("/admin/chat/threads");

  return response.data;
}

export async function deleteThread(threadId) {
  const response = await api.delete(
    `/admin/chat/threads/${encodeURIComponent(threadId)}`,
  );

  return response.data;
}
