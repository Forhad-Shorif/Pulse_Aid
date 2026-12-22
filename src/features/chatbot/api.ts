import { apiFetch } from "@/lib/api/client";

import type { ChatRequestPayload, ChatResponse } from "./types";

// Sends one turn to the public backend chatbot endpoint. Provider key, prompt
// and safety rules stay server-side; the browser only sends the message,
// locale and bounded recent history.
export function sendChatMessage(payload: ChatRequestPayload) {
  return apiFetch<ChatResponse>("/chatbot/messages", {
    method: "POST",
    body: {
      message: payload.message,
      locale: payload.locale,
      history: payload.history,
    },
  });
}
