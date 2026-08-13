import { useState } from "react";
import axios from "axios";

function App() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [classification, setClassification] = useState(null);
  const [extracted, setExtracted] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeText = async () => {
    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Calling all three APIs separately
      const [summaryResponse, classifyResponse, extractResponse] =
        await Promise.all([
          axios.post("http://localhost:5000/api/summarize", {
            text: text,
          }),

          axios.post("http://localhost:5000/api/classify", {
            text: text,
          }),

          axios.post("http://localhost:5000/api/extract", {
            text: text,
          }),
        ]);

      // Store API responses
      setSummary(summaryResponse.data.summary);
      setClassification(classifyResponse.data);
      setExtracted(extractResponse.data);
    } catch (error) {
      console.error("Analysis error:", error);

      setError("Unable to analyze the text. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  // Priority background and text color
  const getPriorityStyle = (priority) => {
    if (priority === "high") {
      return "bg-red-50 border-red-200 text-red-700";
    }

    if (priority === "medium") {
      return "bg-orange-50 border-orange-200 text-orange-700";
    }

    return "bg-green-50 border-green-200 text-green-700";
  };

  // Priority icon
  const getPriorityIcon = (priority) => {
    if (priority === "high") {
      return "⚠️";
    }

    if (priority === "medium") {
      return "🟠";
    }

    return "✓";
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* ================= HEADER ================= */}
      <header className="bg-slate-900 px-6 py-8 text-center text-white shadow-lg">
        <h1 className="text-3xl font-bold md:text-4xl">AI Text Dashboard</h1>

        <p className="mt-2 text-sm text-slate-300 md:text-base">
          Analyze your text using AI
        </p>
      </header>

      {/* ================= MAIN ================= */}
      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* ================= INPUT SECTION ================= */}
        <section className="rounded-2xl bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-slate-800">
            Enter Text
          </h2>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter your text here..."
            className="min-h-40 w-full resize-y rounded-xl border border-slate-300 p-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {/* Analyze Button */}
          <button
            onClick={analyzeText}
            disabled={loading}
            className="mt-4 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}
        </section>

        {/* ================= LOADING ================= */}
        {loading && (
          <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-md">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-slate-600">AI is analyzing your text...</p>

            <p className="mt-1 text-sm text-slate-400">
              Summarizing, classifying and extracting information
            </p>
          </div>
        )}

        {/* ================= SUMMARY ================= */}
        {summary && !loading && (
          <section className="mt-6 rounded-2xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-2xl">📝</span>

              <h2 className="text-xl font-semibold text-slate-800">Summary</h2>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="leading-7 text-slate-600">{summary}</p>
            </div>
          </section>
        )}

        {/* ================= CLASSIFICATION ================= */}
        {classification && !loading && (
          <section className="mt-6 rounded-2xl bg-white p-6 shadow-md">
            <div className="mb-5 flex items-center gap-2">
              <span className="text-2xl">📊</span>

              <h2 className="text-xl font-semibold text-slate-800">
                Classification
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Category */}
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Category</p>

                <p className="mt-2 text-lg font-semibold capitalize text-slate-800">
                  {classification.category}
                </p>
              </div>

              {/* Priority */}
              <div
                className={`rounded-xl border p-5 ${getPriorityStyle(
                  classification.priority,
                )}`}
              >
                <p className="text-sm font-medium">Priority</p>

                <p className="mt-2 text-lg font-bold uppercase">
                  {getPriorityIcon(classification.priority)}{" "}
                  {classification.priority}
                </p>

                {/* Extra warning for High */}
                {classification.priority === "high" && (
                  <p className="mt-2 text-xs font-medium">
                    ⚠️ High priority requires attention
                  </p>
                )}
              </div>

              {/* Confidence */}
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Confidence</p>

                <p className="mt-2 text-lg font-semibold text-slate-800">
                  {(classification.confidence * 100).toFixed(0)}%
                </p>

                {/* Confidence Progress */}
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${classification.confidence * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= EXTRACTED INFORMATION ================= */}
        {extracted && !loading && (
          <section className="mt-6 rounded-2xl bg-white p-6 shadow-md">
            <div className="mb-5 flex items-center gap-2">
              <span className="text-2xl">🔍</span>

              <h2 className="text-xl font-semibold text-slate-800">
                Extracted Information
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Condition */}
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Condition</p>

                <p className="mt-2 font-semibold capitalize text-slate-800">
                  {extracted.condition || "Not available"}
                </p>
              </div>

              {/* Duration */}
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Duration</p>

                <p className="mt-2 font-semibold text-slate-800">
                  {extracted.duration || "Not available"}
                </p>
              </div>

              {/* Subject */}
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Subject</p>

                <p className="mt-2 font-semibold capitalize text-slate-800">
                  {extracted.subject || "Not available"}
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="mt-10 border-t bg-white px-6 py-5 text-center text-sm text-slate-500">
        AI Text Dashboard • React + Node.js + Groq AI
      </footer>
    </div>
  );
}

export default App;
