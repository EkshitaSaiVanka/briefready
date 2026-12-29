// Put this file at: app/page.tsx (replace what is there)
"use client";
import { useState } from "react";

type Point = { label: "Confirmed" | "Unclear" | "Missing"; text: string; quote: string };
const colors = { Confirmed: "#1b7f4b", Unclear: "#a15c00", Missing: "#b3261e" };
const box = { width: "100%", padding: 12, font: "inherit", boxSizing: "border-box" as const };

export default function Home() {
  const [request, setRequest] = useState("");
  const [points, setPoints] = useState<Point[]>([]);
  const [brief, setBrief] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function review() {
    setBusy(true); setMessage(""); setPoints([]); setBrief("");
    try {
      const res = await fetch("/api/review", { method: "POST", body: JSON.stringify({ request }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const list = (a: string[]) => a.map((x) => "- " + x).join("\n") || "- To be confirmed";
      const open = data.points.filter((p: Point) => p.label !== "Confirmed").map((p: Point) => p.text);
      setPoints(data.points);
      setBrief(`Project brief\n\nDeliverables\n${list(data.checklist)}\n\nTo be confirmed\n${list(open)}\n\nQuestions for the client\n${list(data.questions)}`);
    } catch (e) {
      setMessage((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 16, lineHeight: 1.5, fontFamily: "system-ui" }}>
      <h1>BriefReady</h1>
      <p>Paste a client request. Your text is sent to Google Gemini, so remove private details first.</p>
      <textarea aria-label="Client request" rows={5} style={box} value={request}
        onChange={(e) => setRequest(e.target.value)} placeholder="Build a modern website quickly" />
      <button onClick={review} disabled={busy || !request.trim()} style={{ padding: "10px 20px" }}>
        {busy ? "Reviewing..." : "Review request"}
      </button>
      <p role="status">{message}</p>

      {points.map((p, i) => (
        <p key={i}>
          <strong style={{ color: colors[p.label] }}>{p.label}:</strong> {p.text}
          {p.quote && <em> (from your request: “{p.quote}”)</em>}
        </p>
      ))}

      {brief && (
        <>
          <h2>Edit your brief</h2>
          <textarea aria-label="Editable brief" rows={16} style={box} value={brief}
            onChange={(e) => setBrief(e.target.value)} />
          <button style={{ padding: "10px 20px" }}
            onClick={() => navigator.clipboard.writeText(brief).then(() => setMessage("Copied"))}>
            Copy brief
          </button>
          <p role="status">{message}</p>
        </>
      )}
    </main>
  );
}