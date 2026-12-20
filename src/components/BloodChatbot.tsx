
"use client";

import { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Heart,
  RefreshCw,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function BloodChatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [retryMessage, setRetryMessage] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! Welcome to BloodBridge AI. Ask me anything about blood donation. 🩸",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text },
    ]);

    setRetryMessage("");
    setMessage("");
    setLoading(true);

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 90000);

    try {
      const res = await fetch(`${API}/api/chatbot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (res.status === 429) {
        throw new Error(
          data.message ||
            "Daily AI request limit reached. Please try again after quota resets."
        );
      }

      if (res.status === 503) {
        throw new Error(
          data.message ||
            "AI service is temporarily busy. Please try again later."
        );
      }

      if (!res.ok) {
        throw new Error(
          data.message || `Server error: ${res.status}`
        );
      }

      if (!data.reply) {
        throw new Error("AI returned an empty response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
        },
      ]);
    } catch (error) {
      let errorMessage =
        "Chatbot is temporarily unavailable. Please try again.";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage =
            "Request timed out after 90 seconds. Please try again later.";
        } else if (error.message.includes("Failed to fetch")) {
          errorMessage =
            "Cannot connect to the server. Please check whether your backend is running.";
        } else {
          errorMessage = error.message;
        }
      }

      setRetryMessage(text);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: errorMessage,
        },
      ]);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    sendMessage(text);
  };

  const retryLastQuestion = () => {
    if (retryMessage && !loading) {
      sendMessage(retryMessage);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl transition hover:scale-110 hover:bg-rose-700"
          aria-label="Open BloodBridge AI Chatbot"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[520px] max-h-[80vh] w-[350px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-rose-600 to-red-500 p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <Heart size={22} fill="currentColor" />
              </div>

              <div>
                <h3 className="font-bold">BloodBridge AI</h3>
                <p className="text-xs text-rose-100">
                  Blood Donation Assistant
                </p>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded-full p-2 transition hover:bg-white/20"
            >
              <X size={22} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-rose-50/50 p-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  msg.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                    <Bot size={18} />
                  </div>
                )}

                <div
                  className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-rose-600 text-white"
                      : "rounded-bl-sm border bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                    <User size={18} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 text-white">
                  <Bot size={18} />
                </div>

                <div className="animate-pulse rounded-2xl bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                  AI is typing...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Disclaimer */}
          <div className="border-t bg-amber-50 px-3 py-2 text-center text-[10px] text-amber-800">
            AI-generated general information only. Not medical advice.
            Consult a healthcare professional for medical decisions.
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t bg-white p-3"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about blood donation..."
              disabled={loading}
              maxLength={1000}
              className="min-w-0 flex-1 rounded-full border px-4 py-3 text-sm outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white transition hover:bg-rose-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          {/* Retry only after failed request */}
          {retryMessage && !loading && (
            <button
              type="button"
              onClick={retryLastQuestion}
              className="flex items-center justify-center gap-2 border-t py-2 text-xs text-rose-600 hover:bg-rose-50"
            >
              <RefreshCw size={14} />
              Retry last question
            </button>
          )}
        </div>
      )}
    </>
  );
}
