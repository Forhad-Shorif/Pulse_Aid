// Chatbot request/response contracts from backend Docs 03 (API routes) and 02
// (data & contracts). History is bounded browser session history; the backend
// stores no transcript.

export type ChatLocale = "en" | "bn";

export type ChatRole = "user" | "assistant";

export type ChatHistoryItem = {
  role: ChatRole;
  content: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type ChatRequestPayload = {
  message: string;
  locale: ChatLocale;
  history: ChatHistoryItem[];
};

export type ChatResponse = {
  message: { role: "assistant"; content: string };
  requestId: string;
};
