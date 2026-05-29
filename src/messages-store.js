export async function getStudentMessages() {
  try {
    const response = await fetch("/api/messages", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.configured) {
      return { messages: data.messages || [], available: true };
    }
  } catch {
    // The public pages show a friendly empty/unavailable state.
  }
  return { messages: [], available: false };
}

export async function getStudentMessage(id) {
  if (!id) return { message: null, available: false };
  try {
    const response = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.configured) {
      return { message: data.message || null, available: true };
    }
  } catch {
    // The letter page shows a friendly not-found/unavailable state.
  }
  return { message: null, available: false };
}

export async function submitStudentMessage(message) {
  const payload = {
    name: String(message.name || "").trim(),
    role: String(message.role || "Student").trim(),
    text: String(message.text || "").trim(),
    photoData: message.photoData || ""
  };

  if (!payload.name || !payload.text) {
    throw new Error("Please include your name and message.");
  }

  const response = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.configured || !data.message) {
    throw new Error(data.error || "We could not create your page right now. Please try again later.");
  }

  return { message: data.message, available: true };
}

export function messageDate(value) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date(value));
  } catch {
    return "";
  }
}
