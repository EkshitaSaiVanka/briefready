"use client";
import { useRef, useState } from "react";

type Point = {
  label: "Confirmed" | "Unclear" | "Missing";
  text: string;
  quote: string;
};

type Filter = "All" | Point["label"];

const SAMPLES = [
  {
    name: "Vague request",
    text: "Need a modern website for my bakery ASAP. Keep it simple and make it look nice on phones.",
  },
  {
    name: "Detailed request",
    text: "Build a 5-page portfolio website (Home, About, Projects, Blog, Contact) with a working contact form, dark mode toggle, and mobile responsive layout. Launch target is next month.",
  },
];

const tone: Record<
  Point["label"],
  { bg: string; text: string; border: string; accent: string }
> = {
  Confirmed: {
    bg: "#f0fdf4",
    text: "#166534",
    border: "#bbf7d0",
    accent: "#16a34a",
  },
  Unclear: {
    bg: "#fffbeb",
    text: "#92400e",
    border: "#fde68a",
    accent: "#d97706",
  },
  Missing: {
    bg: "#fef2f2",
    text: "#991b1b",
    border: "#fecaca",
    accent: "#dc2626",
  },
};

export default function Home() {
  const [request, setRequest] = useState("");
  const [points, setPoints] = useState<Point[]>([]);
  const [brief, setBrief] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function review() {
    if (busy || !request.trim()) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    setCopied(false);
    setFilter("All");
    setPoints([]);
    setBrief("");

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Review failed. Please try again.");
      }

      const confirmed: string[] = Array.isArray(data.confirmed) ? data.confirmed : [];
      const unclear: string[] = Array.isArray(data.unclear) ? data.unclear : [];
      const missing: string[] = Array.isArray(data.missing) ? data.missing : [];
      const questions: string[] = Array.isArray(data.questions) ? data.questions : [];

      const mappedPoints: Point[] = [
        ...confirmed.map((text) => ({ label: "Confirmed" as const, text, quote: "" })),
        ...unclear.map((text) => ({ label: "Unclear" as const, text, quote: "" })),
        ...missing.map((text) => ({ label: "Missing" as const, text, quote: "" })),
      ];

      const list = (items: string[], fallback = "To be confirmed") =>
        items.length ? items.map((x) => "- " + x).join("\n") : `- ${fallback}`;

      const openItems = [...unclear, ...missing];
      const generatedBrief =
        typeof data.brief === "string" && data.brief.trim()
          ? `${data.brief.trim()}\n\nDeliverables\n${list(confirmed)}\n\nTo be confirmed\n${list(openItems)}\n\nQuestions for the client\n${list(questions, "None")}`
          : `Project brief\n\nDeliverables\n${list(confirmed)}\n\nTo be confirmed\n${list(openItems)}\n\nQuestions for the client\n${list(questions, "None")}`;

      setPoints(mappedPoints);
      setBrief(generatedBrief);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (e) {
      setIsError(true);
      setMessage((e as Error).message);
    }
    setBusy(false);
  }

  function clearAll() {
    setRequest("");
    setPoints([]);
    setBrief("");
    setFilter("All");
    setMessage("");
    setIsError(false);
    setCopied(false);
  }

  function copyBrief() {
    navigator.clipboard.writeText(brief).then(() => {
      setCopied(true);
      setIsError(false);
      setMessage("Brief copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function downloadBrief() {
    const blob = new Blob([brief], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefready-project-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
    setIsError(false);
    setMessage("Brief downloaded as briefready-project-brief.txt.");
  }

  const counts = {
    All: points.length,
    Confirmed: points.filter((p) => p.label === "Confirmed").length,
    Unclear: points.filter((p) => p.label === "Unclear").length,
    Missing: points.filter((p) => p.label === "Missing").length,
  };

  const visiblePoints =
    filter === "All" ? points : points.filter((p) => p.label === filter);

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, #eef2ff 0%, #f8fafc 45%, #f1f5f9 100%)",
        color: "#0f172a",
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "44px 16px 72px",
        boxSizing: "border-box",
      }}
    >
      <main style={{ maxWidth: 860, margin: "0 auto" }}>
        {/* Header */}
        <header style={{ textAlign: "center", marginBottom: 32 }}>
          <span
            style={{
              display: "inline-block",
              padding: "5px 12px",
              borderRadius: 999,
              background: "#e0e7ff",
              color: "#3730a3",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.03em",
              marginBottom: 12,
            }}
          >
            AI Scope Reviewer
          </span>
          <h1
            style={{
              fontSize: "clamp(2.1rem, 4.2vw, 2.85rem)",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              margin: "0 0 10px",
              color: "#0f172a",
            }}
          >
            BriefReady
          </h1>
          <p
            style={{
              fontSize: 16,
              color: "#475569",
              maxWidth: 560,
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Turn vague client messages into verified deliverables, flagged risks,
            and a clear, editable project brief.
          </p>
        </header>

        {/* Input Card */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: 18,
            padding: 24,
            boxShadow:
              "0 10px 30px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)",
            border: "1px solid #e2e8f0",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <label
              htmlFor="client-request"
              style={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}
            >
              Client request
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SAMPLES.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  disabled={busy}
                  onClick={() => setRequest(s.text)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    border: "1px solid #cbd5e1",
                    background: "#f8fafc",
                    color: "#334155",
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: busy ? "not-allowed" : "pointer",
                  }}
                >
                  Try: {s.name}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="client-request"
            aria-label="Client request"
            rows={5}
            maxLength={4000}
            disabled={busy}
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                review();
              }
            }}
            placeholder="Paste a client email, chat message, or project request here..."
            style={{
              width: "100%",
              padding: 14,
              font: "inherit",
              fontSize: 15,
              lineHeight: 1.55,
              borderRadius: 12,
              border: "1px solid #cbd5e1",
              background: busy ? "#f1f5f9" : "#f8fafc",
              color: "#0f172a",
              boxSizing: "border-box",
              resize: "vertical",
              outline: "none",
            }}
          />

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={review}
                disabled={busy || !request.trim()}
                style={{
                  padding: "11px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: busy || !request.trim() ? "#94a3b8" : "#2563eb",
                  color: "#ffffff",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: busy || !request.trim() ? "not-allowed" : "pointer",
                }}
              >
                {busy ? "Reviewing..." : "Review request"}
              </button>

              {(request || points.length > 0 || brief) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={clearAll}
                  style={{
                    padding: "11px 16px",
                    borderRadius: 10,
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#334155",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: busy ? "not-allowed" : "pointer",
                  }}
                >
                  Clear
                </button>
              )}

              <span style={{ fontSize: 12, color: "#64748b" }}>
                {request.length} / 4000 · Enter to review (Shift+Enter for new line)
              </span>
            </div>

            {message && (
              <p
                role="status"
                style={{
                  margin: 0,
                  fontSize: 13,
                  fontWeight: 500,
                  color: isError ? "#b91c1c" : "#15803d",
                  background: isError ? "#fef2f2" : "#f0fdf4",
                  border: `1px solid ${isError ? "#fecaca" : "#bbf7d0"}`,
                  padding: "7px 12px",
                  borderRadius: 8,
                }}
              >
                {message}
              </p>
            )}
          </div>

          <p style={{ margin: "12px 0 0", fontSize: 12, color: "#64748b" }}>
            Processed with Google Gemini. Remove private or sensitive details before reviewing.
          </p>
        </section>

        {/* Results */}
        <div ref={resultsRef}>
          {points.length > 0 && (
            <>
              {/* Summary Strip */}
              <section
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                {(["Confirmed", "Unclear", "Missing"] as const).map((label) => (
                  <div
                    key={label}
                    style={{
                      background: "#ffffff",
                      borderRadius: 14,
                      padding: "16px 18px",
                      border: "1px solid #e2e8f0",
                      borderTop: `3px solid ${tone[label].accent}`,
                      boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: tone[label].text,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        marginBottom: 4,
                      }}
                    >
                      {label}
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        color: "#0f172a",
                        lineHeight: 1.1,
                      }}
                    >
                      {counts[label]}
                    </div>
                  </div>
                ))}
              </section>

              {/* Scope Breakdown Card */}
              <section
                style={{
                  background: "#ffffff",
                  borderRadius: 18,
                  padding: 24,
                  boxShadow:
                    "0 10px 30px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)",
                  border: "1px solid #e2e8f0",
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#0f172a",
                    }}
                  >
                    Scope Breakdown
                  </h2>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {(["All", "Confirmed", "Unclear", "Missing"] as const).map(
                      (item) => {
                        const active = filter === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setFilter(item)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: 999,
                              border: active
                                ? "1px solid #2563eb"
                                : "1px solid #cbd5e1",
                              background: active ? "#2563eb" : "#ffffff",
                              color: active ? "#ffffff" : "#334155",
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            {item} ({counts[item]})
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div style={{ display: "grid", gap: 10 }}>
                  {visiblePoints.map((p, i) => {
                    const style = tone[p.label] ?? tone.Unclear;
                    return (
                      <div
                        key={i}
                        style={{
                          padding: "13px 16px",
                          borderRadius: 12,
                          background: style.bg,
                          border: `1px solid ${style.border}`,
                          borderLeft: `4px solid ${style.accent}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            color: style.text,
                            marginBottom: 4,
                          }}
                        >
                          {p.label}
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 15,
                            color: "#0f172a",
                            lineHeight: 1.5,
                          }}
                        >
                          {p.text}
                        </p>
                        {p.quote && (
                          <p
                            style={{
                              margin: "6px 0 0",
                              fontSize: 13,
                              color: "#475569",
                              fontStyle: "italic",
                            }}
                          >
                            From request: “{p.quote}”
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* Editable Brief Card */}
          {brief && (
            <section
              style={{
                background: "#ffffff",
                borderRadius: 18,
                padding: 24,
                boxShadow:
                  "0 10px 30px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#0f172a",
                    }}
                  >
                    Editable Project Brief
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: 13, color: "#64748b" }}>
                    Adjust any wording before sending to your client.
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={downloadBrief}
                    style={{
                      padding: "9px 14px",
                      borderRadius: 9,
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#0f172a",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Download .txt
                  </button>
                  <button
                    type="button"
                    onClick={copyBrief}
                    style={{
                      padding: "9px 16px",
                      borderRadius: 9,
                      border: copied ? "1px solid #16a34a" : "1px solid #cbd5e1",
                      background: copied ? "#f0fdf4" : "#ffffff",
                      color: copied ? "#166534" : "#0f172a",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {copied ? "Copied!" : "Copy brief"}
                  </button>
                </div>
              </div>

              <textarea
                aria-label="Editable brief"
                rows={15}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                style={{
                  width: "100%",
                  padding: 14,
                  font: "inherit",
                  fontSize: 14,
                  lineHeight: 1.65,
                  borderRadius: 12,
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#0f172a",
                  boxSizing: "border-box",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}