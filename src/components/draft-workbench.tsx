"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSessionReady } from "./session-gate";

type Fact = { id: string; label: string; value: string; source?: string };
type Draft = { id: string; slug: string; company: string; founder: string; subject: string; body: string; provider: string; evidenceIds: string[]; edited: string; stale: boolean; facts: Fact[]; updatedAt: string };
type Preview = { id: string; subject: string; body: string; provider: string; evidenceIds: string[]; evidenceFacts: Fact[] };
export function DraftWorkbench() {
  const ready = useSessionReady();
  const [items, setItems] = useState<Draft[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [sendConfig, setSendConfig] = useState<{ recipient: string; configured: boolean; attemptedDraftIds: string[] } | null>(null);
  const [confirmSend, setConfirmSend] = useState(false);
  const current = items.find((item) => item.id === selected);
  const dirty = !!current && (subject !== current.subject || body !== current.body);
  async function load(selectId?: string) {
    const response = await fetch("/api/drafts", { cache: "no-store" });
    if (!response.ok) throw new Error("Drafts unavailable. Try refreshing.");
    const data = await response.json() as { drafts: Draft[] };
    setItems(data.drafts);
    const chosen = data.drafts.find((item) => item.id === (selectId ?? selected)) ?? data.drafts[0];
    setSelected(chosen?.id ?? null);
    setSubject(chosen?.subject ?? "");
    setBody(chosen?.body ?? "");
  }
  useEffect(() => {
    if (!ready) return;
    fetch("/api/test-send", { cache: "no-store" }).then((response) => response.json()).then(setSendConfig).catch(() => setSendConfig(null));
    const slug = new URLSearchParams(location.search).get("founder");
    fetch("/api/drafts", { cache: "no-store" }).then((response) => {
      if (!response.ok) throw new Error("Drafts unavailable. Try refreshing.");
      return response.json();
    }).then((data: { drafts: Draft[] }) => {
      setItems(data.drafts);
      const first = data.drafts[0];
      setSelected(first?.id ?? null);
      setSubject(first?.subject ?? "");
      setBody(first?.body ?? "");
      setPendingSlug(slug);
    }).catch((error) => setMessage(error.message));
  }, [ready]);
  function choose(item: Draft) { if (dirty && !window.confirm("Discard unsaved changes to this draft?")) return; setPreview(null); setConfirmSend(false); setSelected(item.id); setSubject(item.subject); setBody(item.body); }
  async function generate(slug: string, replace = false, expectedUpdatedAt?: string) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/drafts/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, replace, expectedUpdatedAt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not prepare the draft");
      if (data.preview) { setPreview(data.preview); setMessage("New draft preview ready. Your saved draft is unchanged until you replace it."); return; }
      await load(data.draft.id);
      setPendingSlug(null);
      if (location.search) history.replaceState(null, "", "/drafts");
      setMessage(data.cached ? "Opened your existing draft. Your edits were preserved." : data.draft.provider === "template" ? "A template draft was prepared because the writing providers were unavailable. Review and edit it." : "Draft prepared. Review its facts and wording before using it.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not prepare the draft"); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!current) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/drafts/${current.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, body }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save your edits");
      await load(current.id);
      setMessage("Changes saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save your edits"); }
    finally { setBusy(false); }
  }
  async function sendTest() {
    if (!current || dirty || !sendConfig?.configured) return;
    setBusy(true); setConfirmSend(false); setMessage("");
    try {
      const response = await fetch("/api/test-send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ draftId: current.id, subject: current.subject, body: current.body, updatedAt: current.updatedAt }) });
      const data = await response.json();
      if (!response.ok && !data.status) throw new Error(data.error ?? "Could not start test send");
      setSendConfig((previous) => previous ? { ...previous, attemptedDraftIds: [...previous.attemptedDraftIds, current.id] } : previous);
      setMessage(data.status === "provider_accepted" ? "Resend accepted the test message. Delivery is not confirmed. See Outreach for the saved record." : data.status === "uncertain" ? "Provider response is uncertain. Check the Resend dashboard; this draft will not be sent again." : "Resend rejected the test message. See Outreach for the saved record.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not start test send"); }
    finally { setBusy(false); }
  }
  function replace() {
    if (!current) return;
    if (dirty) { setMessage("Save your changes before preparing a replacement."); return; }
    generate(current.slug, true, current.updatedAt);
  }
  async function applyPreview() {
    if (!preview) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/drafts/replace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ previewId: preview.id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not replace the saved draft");
      setPreview(null);
      await load(data.draft.id);
      setMessage("Saved draft replaced with the reviewed preview.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not replace the saved draft"); }
    finally { setBusy(false); }
  }
  return <section className="drafts-workbench" aria-label="Draft editor">
    <div className="drafts-list"><h2>Saved drafts</h2><p>Review each message before any test send.</p>
      {pendingSlug && <button className="primary" disabled={busy} onClick={() => generate(pendingSlug)}>Prepare draft for selected founder</button>}
      {!items.length && !pendingSlug && <p>No drafts yet. <Link className="text-link" href="/matches">Choose a founder from Matches</Link>.</p>}
      {items.map((item) => <button key={item.id} type="button" className={`drafts-row ${selected === item.id ? "selected" : ""}`} onClick={() => choose(item)} aria-pressed={selected === item.id}><strong>{item.founder}</strong><span>{item.company}</span>{item.stale && <small>Facts changed</small>}</button>)}
    </div>
    {current && <div className="drafts-main"><div className="drafts-editor"><div className="drafts-header"><div><h2>{current.founder}</h2><p>{current.company} · {current.provider === "template" ? "Template fallback" : `Generated with ${current.provider}`}{current.edited === "true" ? " · Edited" : ""}</p></div><button type="button" className="drafts-replace" disabled={busy} onClick={replace}>Preview a new draft</button></div>
      {current.stale && <p className="drafts-warning">The profile or founder facts have changed. Review the evidence and replace this draft if needed.</p>}
      <label>Subject<input value={subject} maxLength={180} onChange={(event) => setSubject(event.target.value)} /></label>
      <label>Message<textarea value={body} rows={13} maxLength={4000} onChange={(event) => setBody(event.target.value)} /></label>
      <div className="drafts-actions"><button className="primary" type="button" disabled={busy || !dirty} onClick={save}>Save changes</button><button type="button" className="drafts-replace" disabled={busy || dirty || !sendConfig?.configured || sendConfig.attemptedDraftIds.includes(current.id)} onClick={() => setConfirmSend(true)}>Review test send</button><span>{sendConfig?.attemptedDraftIds.includes(current.id) ? "This draft already has a test attempt. See Outreach for its status." : dirty ? "Save edits before test sending." : sendConfig?.configured ? `Test recipient: ${sendConfig.recipient}` : "Test sending needs server configuration."}</span></div>
      {confirmSend && <section className="drafts-preview" role="dialog" aria-modal="true" aria-label="Confirm test send"><h3>Confirm test send</h3><p>This sends only to the configured test address. It does not contact {current.founder}.</p><p><strong>To: {sendConfig?.recipient}</strong></p><p>Exact saved message:</p><strong>{current.subject}</strong><pre>{current.body}</pre><div className="drafts-actions"><button type="button" className="primary" disabled={busy} onClick={sendTest}>Send test to {sendConfig?.recipient}</button><button type="button" className="drafts-replace" onClick={() => setConfirmSend(false)}>Cancel</button></div></section>}
      {preview && <section className="drafts-preview" aria-label="New draft preview"><h3>New draft preview</h3><p>Prepared with {preview.provider === "template" ? "the template fallback" : preview.provider}. Your saved draft is still available above.</p><strong>{preview.subject}</strong><pre>{preview.body}</pre><p>Referenced facts: {preview.evidenceFacts.filter((fact) => preview.evidenceIds.includes(fact.id)).map((fact) => `${fact.label}: ${fact.value}`).join("; ")}</p><div className="drafts-actions"><button type="button" className="primary" disabled={busy} onClick={applyPreview}>Replace saved draft</button><button type="button" className="drafts-replace" onClick={() => { setPreview(null); setMessage("Saved draft kept."); }}>Keep saved draft</button></div></section>}
    </div><aside className="drafts-evidence"><h3>Facts to check</h3><p>These are the facts supplied when this draft was created. Open source links to verify founder and company details.</p>{current.facts.map((fact) => <div key={fact.id}><strong>{fact.label}</strong><span>{fact.value}</span>{fact.source && <a href={fact.source} target="_blank" rel="noreferrer">View source ↗</a>}{current.evidenceIds.includes(fact.id) && <small>Referenced</small>}</div>)}</aside></div>}
    {message && <p className="drafts-message" role="status">{message}</p>}
  </section>;
}
