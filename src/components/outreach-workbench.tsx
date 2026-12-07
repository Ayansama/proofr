"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSessionReady } from "./session-gate";

type Item = { id: string; founder: string; company: string; note: string; status: string; send: null | { recipient: string; subject: string; body: string; status: string; providerId: string | null; error: string | null; createdAt: string } };
const statuses = ["not_contacted", "contacted_manually", "follow_up", "replied", "closed"];
const labels: Record<string, string> = { not_contacted: "Not contacted", contacted_manually: "Contacted manually", follow_up: "Follow up", replied: "Replied", closed: "Closed" };
export function OutreachWorkbench() {
  const ready = useSessionReady();
  const [items, setItems] = useState<Item[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { if (ready) fetch("/api/outreach", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error("Outreach records unavailable."); return r.json(); }).then((data) => setItems(data.items)).catch(() => setMessage("Outreach records unavailable.")).finally(() => setLoading(false)); }, [ready]);
  async function save(item: Item) {
    const response = await fetch("/api/outreach", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ draftId: item.id, note: item.note, status: item.status }) });
    setMessage(response.ok ? `Saved tracking for ${item.founder}.` : "Could not save tracking.");
  }
  function update(id: string, change: Partial<Item>) { setItems((previous) => previous.map((item) => item.id === id ? { ...item, ...change } : item)); }
  return <section className="outreach-list" aria-label="Outreach tracking">
    {loading && <p role="status">Loading outreach records…</p>}
    {!loading && !message && !items.length && <div className="empty-panel"><h2>Nothing to track yet</h2><p>Prepare a draft to start tracking outreach.</p><Link className="text-link" href="/drafts">View drafts ↗</Link></div>}
    {items.map((item) => <article className="outreach-card" key={item.id}>
      <h2>{item.founder}</h2><p>{item.company}</p>
      {item.send ? <div className="test-send-record"><strong>Test send to {item.send.recipient}</strong><p>Status: {item.send.status === "provider_accepted" ? "Accepted by Resend; delivery is not confirmed" : item.send.status === "uncertain" ? "Uncertain; check Resend dashboard before any action" : item.send.status === "failed" ? "Rejected by Resend" : "Pending provider response"}</p>{item.send.error && <p>{item.send.error}</p>}<details><summary>View exact test message</summary><strong>{item.send.subject}</strong><pre>{item.send.body}</pre></details></div> : <p>No test send recorded. This does not indicate founder contact.</p>}
      <label>Actual founder contact status<select value={item.status} onChange={(event) => update(item.id, { status: event.target.value })}>{statuses.map((status) => <option key={status} value={status}>{labels[status]}</option>)}</select></label>
      <label>Private outreach notes<textarea rows={4} maxLength={4000} value={item.note} onChange={(event) => update(item.id, { note: event.target.value })} /></label>
      <button className="primary" onClick={() => save(item)}>Save tracking</button>
    </article>)}
    {message && <p role="status">{message}</p>}
  </section>;
}
