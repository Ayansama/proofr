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
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    fetch("/api/outreach", { cache: "no-store" }).then((response) => {
      if (!response.ok) throw new Error("Outreach records unavailable.");
      return response.json();
    }).then((data) => setItems(data.items)).catch(() => setMessage("Outreach records unavailable.")).finally(() => setLoading(false));
  }, [ready]);
  async function save(item: Item) {
    setSaving(item.id);
    try {
      const response = await fetch("/api/outreach", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ draftId: item.id, note: item.note, status: item.status }) });
      setMessage(response.ok ? `Saved tracking for ${item.founder}.` : "Could not save tracking.");
    } catch { setMessage("Could not save tracking."); }
    finally { setSaving(null); }
  }
  function update(id: string, change: Partial<Item>) { setItems((previous) => previous.map((item) => item.id === id ? { ...item, ...change } : item)); }
  const visible = items.filter((item) => `${item.founder} ${item.company} ${item.note}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="outreach-list" aria-label="Outreach tracking">
    <div className="outreach-toolbar"><div><h2>Manual contact pipeline</h2><p>Move a founder only when you have actually contacted them. Self tests stay separate.</p></div><label>Search tracking<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Founder, company, or note" /></label></div>
    {loading && <p role="status">Loading outreach records…</p>}
    {!loading && !items.length && <div className="empty-panel"><h2>Nothing to track yet</h2><p>Prepare a draft to start tracking outreach.</p><Link className="text-link" href="/matches">Choose a founder</Link></div>}
    {!loading && items.length > 0 && !visible.length && <p>No matching tracking records. Try another search.</p>}
    {visible.length > 0 && <div className="pipeline-scroll"><div className="pipeline-board">{statuses.map((status) => {
      const group = visible.filter((item) => item.status === status);
      return <section className="pipeline-column" key={status} aria-label={labels[status]}><div className="pipeline-heading"><h2>{labels[status]}</h2><span>{group.length}</span></div><div className="pipeline-cards">{group.length ? group.map((item) => <article className="outreach-card" key={item.id}>
        <div className="outreach-person"><span className="avatar" aria-hidden="true">{item.founder.slice(0, 1)}</span><div><h3>{item.founder}</h3><p>{item.company}</p></div></div>
        {item.send ? <div className="test-send-record"><strong>Self test: {item.send.status === "provider_accepted" ? "Accepted by Resend" : item.send.status === "uncertain" ? "Status uncertain" : item.send.status === "failed" ? "Rejected" : "Pending"}</strong><p>{item.send.status === "provider_accepted" ? "Delivery is not confirmed. Founder contact is unchanged." : item.send.status === "uncertain" ? "Check Resend before taking any action." : "This is separate from founder contact."}</p>{item.send.error && <p>{item.send.error}</p>}<details><summary>View exact test message</summary><p>To: {item.send.recipient}</p><strong>{item.send.subject}</strong><pre>{item.send.body}</pre></details></div> : <p className="no-test-send">No self test recorded.</p>}
        <label>Actual founder contact status<select value={item.status} onChange={(event) => update(item.id, { status: event.target.value })}>{statuses.map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select></label>
        <label>Private outreach notes<textarea rows={3} maxLength={4000} value={item.note} onChange={(event) => update(item.id, { note: event.target.value })} placeholder="Your next step or context" /></label>
        <button type="button" className="primary" disabled={saving === item.id} onClick={() => save(item)}>{saving === item.id ? "Saving…" : "Save tracking"}</button>
      </article>) : <p className="pipeline-empty">No founders here</p>}</div></section>;
    })}</div></div>}
    {message && <p role={message.startsWith("Could not") ? "alert" : "status"}>{message}</p>}
  </section>;
}
