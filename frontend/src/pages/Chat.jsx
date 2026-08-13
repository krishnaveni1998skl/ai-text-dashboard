import { useEffect, useState } from "react";
import axios from "axios";

function Chat() {
  // =========================
  // Chat Input
  // =========================

  const [text, setText] = useState("");

  // =========================
  // Chat Memory
  // =========================

  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem("chatMessages");

    return savedMessages ? JSON.parse(savedMessages) : [];
  });

  // =========================
  // Loading
  // =========================

  const [loading, setLoading] = useState(false);

  // =========================
  // Save Chat History
  // =========================

  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  // =========================
  // Analyze Message
  // =========================

  const analyzeMessage = async () => {
    if (!text.trim() || loading) {
      return;
    }

    const userText = text.trim();

    const userMessage = {
      type: "user",
      text: userText,
    };

    setMessages((prev) => [...prev, userMessage]);

    setText("");
    setLoading(true);

    try {
      // =========================
      // Three Separate API Calls
      // =========================

      const [summaryResponse, classifyResponse, extractResponse] =
        await Promise.all([
          axios.post("http://localhost:5000/api/summarize", {
            text: userText,
          }),

          axios.post("http://localhost:5000/api/classify", {
            text: userText,
          }),

          axios.post("http://localhost:5000/api/extract", {
            text: userText,
          }),
        ]);

      // =========================
      // AI Response
      // =========================

      const aiMessage = {
        type: "ai",
        summary: summaryResponse.data.summary,
        category: classifyResponse.data.category,
        priority: classifyResponse.data.priority,
        confidence: classifyResponse.data.confidence,
        extracted: extractResponse.data,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat analysis error:", error);

      const errorMessage = {
        type: "error",
        text: "Unable to analyze the text. Please check the backend server.",
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // Priority Style
  // =========================

  const getPriorityStyle = (priority) => {
    if (priority === "high") {
      return "border-red-200 bg-red-50 text-red-700";
    }

    if (priority === "medium") {
      return "border-orange-200 bg-orange-50 text-orange-700";
    }

    return "border-green-200 bg-green-50 text-green-700";
  };

  // =========================
  // Priority Icon
  // =========================

  const getPriorityIcon = (priority) => {
    if (priority === "high") {
      return "⚠️";
    }

    if (priority === "medium") {
      return "🟠";
    }

    return "✓";
  };

  // =========================
  // Clear Chat
  // =========================

  const clearChat = () => {
    localStorage.removeItem("chatMessages");
    setMessages([]);
  };

  // =========================
  // UI
  // =========================

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100">
      {/* ================= HEADER ================= */}

      <header className="border-b border-white/20 bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-4 py-6 text-white shadow-lg md:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>

              <h1 className="text-2xl font-bold md:text-3xl">AI Text Chat</h1>
            </div>

            <p className="mt-1 text-sm text-blue-200">
              Chat with AI and analyze your text
            </p>
          </div>

          {/* Clear Chat */}

          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="rounded-xl border border-red-400/30 bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600"
            >
              Clear Chat
            </button>
          )}
        </div>
      </header>

      {/* ================= MAIN ================= */}

      <main className="mx-auto flex min-h-[calc(100vh-180px)] max-w-5xl flex-col px-4 py-8 md:px-6">
        {/* ================= CHAT AREA ================= */}

        <div className="flex-1 space-y-5">
          {/* Empty Chat */}

          {messages.length === 0 && (
            <div className="rounded-3xl border border-white/70 bg-white/80 p-10 text-center shadow-xl backdrop-blur">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl shadow-lg">
                💬
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-800">
                Start a conversation
              </h2>

              <p className="mx-auto mt-2 max-w-md leading-6 text-slate-500">
                Enter a text below and AI will summarize, classify and extract
                important information.
              </p>

              <div className="mx-auto mt-6 grid max-w-lg gap-3 text-left sm:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-3">
                  <p className="text-sm font-semibold text-blue-700">
                    📝 Summary
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-3">
                  <p className="text-sm font-semibold text-indigo-700">
                    📊 Classification
                  </p>
                </div>

                <div className="rounded-xl bg-slate-100 p-3">
                  <p className="text-sm font-semibold text-slate-700">
                    🔍 Extraction
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= MESSAGES ================= */}

          {messages.map((message, index) => (
            <div key={index}>
              {/* ================= USER MESSAGE ================= */}

              {message.type === "user" && (
                <div className="flex justify-end">
                  <div className="max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white shadow-lg">
                    <p className="mb-1 text-xs font-semibold text-blue-100">
                      You
                    </p>

                    <p className="leading-6">{message.text}</p>
                  </div>
                </div>
              )}

              {/* ================= AI MESSAGE ================= */}

              {message.type === "ai" && (
                <div className="flex justify-start">
                  <div className="w-full max-w-[94%] rounded-3xl border border-white/70 bg-white/90 p-5 shadow-xl backdrop-blur md:p-6">
                    {/* AI Label */}

                    <div className="mb-5 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                        🤖
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          AI Analysis
                        </p>

                        <p className="text-xs text-slate-400">
                          Text analysis result
                        </p>
                      </div>
                    </div>

                    {/* ================= CATEGORY / PRIORITY / CONFIDENCE ================= */}

                    <div className="grid gap-4 md:grid-cols-3">
                      {/* Category */}

                      <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-blue-50 p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Category
                        </p>

                        <p className="mt-2 text-lg font-bold capitalize text-slate-800">
                          {message.category}
                        </p>
                      </div>

                      {/* Priority */}

                      <div
                        className={`rounded-2xl border p-5 shadow-sm ${getPriorityStyle(
                          message.priority,
                        )}`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide">
                          Priority
                        </p>

                        <p className="mt-2 text-lg font-bold uppercase">
                          {getPriorityIcon(message.priority)} {message.priority}
                        </p>

                        {message.priority === "high" && (
                          <p className="mt-2 text-xs font-semibold">
                            ⚠️ High priority requires attention
                          </p>
                        )}
                      </div>

                      {/* Confidence */}

                      <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-indigo-50 p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Confidence
                        </p>

                        <p className="mt-2 text-lg font-bold text-slate-800">
                          {(message.confidence * 100).toFixed(0)}%
                        </p>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
                            style={{
                              width: `${message.confidence * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* ================= SUMMARY ================= */}

                    <div className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
                      <p className="mb-2 text-sm font-bold text-slate-700">
                        📝 Summary
                      </p>

                      <p className="leading-7 text-slate-600">
                        {message.summary}
                      </p>
                    </div>

                    {/* ================= EXTRACTED ================= */}

                    <div className="mt-6">
                      <p className="mb-3 text-sm font-bold text-slate-700">
                        🔍 Extracted Information
                      </p>

                      <div className="grid gap-4 md:grid-cols-3">
                        {/* Condition */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Condition
                          </p>

                          <p className="mt-2 font-semibold capitalize text-slate-800">
                            {message.extracted?.condition || "Not available"}
                          </p>
                        </div>

                        {/* Duration */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Duration
                          </p>

                          <p className="mt-2 font-semibold text-slate-800">
                            {message.extracted?.duration || "Not available"}
                          </p>
                        </div>

                        {/* Subject */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Subject
                          </p>

                          <p className="mt-2 font-semibold capitalize text-slate-800">
                            {message.extracted?.subject || "Not available"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= ERROR ================= */}

              {message.type === "error" && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-600 shadow-sm">
                  {message.text}
                </div>
              )}
            </div>
          ))}

          {/* ================= LOADING ================= */}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-white/70 bg-white/90 px-5 py-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>

                  <div>
                    <p className="text-sm font-semibold text-slate-600">
                      AI is analyzing...
                    </p>

                    <p className="text-xs text-slate-400">Please wait</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ================= INPUT AREA ================= */}

        <div className="sticky bottom-4 mt-8 rounded-2xl border border-white/70 bg-white/90 p-3 shadow-2xl backdrop-blur">
          <div className="flex items-end gap-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  analyzeMessage();
                }
              }}
              placeholder="Describe your text or problem..."
              rows={2}
              className="min-h-14 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />

            <button
              onClick={analyzeMessage}
              disabled={loading || !text.trim()}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 font-semibold text-white shadow-md transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-400"
            >
              {loading ? "..." : "Send"}
            </button>
          </div>

          <p className="mt-2 px-1 text-xs text-slate-400">
            Press Enter to send • Shift + Enter for a new line
          </p>
        </div>
      </main>
    </div>
  );
}

export default Chat;
