"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProfileFacts } from "@/lib/profile";
import { useSessionReady } from "./session-gate";
const emptyProfile: ProfileFacts = { education: [], employers: [], skills: [], interests: [], targetRoles: [], preferredCity: "" };

type Field = Exclude<keyof ProfileFacts, "preferredCity">;
const fields: { key: Field; label: string }[] = [
  { key: "education", label: "Schools" }, { key: "employers", label: "Employers" },
  { key: "skills", label: "Skills" }, { key: "interests", label: "Sectors and interests" },
  { key: "targetRoles", label: "Target roles" },
];

export function ProfileWorkbench() {
  const sessionReady = useSessionReady();
  const [facts, setFacts] = useState<ProfileFacts>(emptyProfile);
  const [sourceText, setSourceText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => { if (!sessionReady) return; fetch("/api/profile", { cache: "no-store" }).then((r) => r.json()).then((data) => {
    if (data?.facts) { setFacts(data.facts); setConfirmed(true); }
    if (data?.sourceText) setSourceText(data.sourceText);
  }).catch(() => setStatus("Could not load your profile.")); }, [sessionReady]);

  async function extract() {
    setBusy(true); setStatus("");
    const form = new FormData();
    if (file) form.append("resume", file); else form.append("text", sourceText);
    try {
      const response = await fetch("/api/profile/extract", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.facts) { setFacts(data.facts); setConfirmed(false); }
      setSourceText(data.sourceText);
      setStatus(data.provider === "manual" ? "Automatic extraction was unavailable. Your text is ready for manual review." : `Suggested facts from ${data.provider}. Review every field before saving.`);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not process profile."); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(facts) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setConfirmed(true); setSourceText(""); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; setStatus("Profile saved. Your matches now use these confirmed facts.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not save profile."); }
    finally { setBusy(false); }
  }

  return <div className="profile-workbench">
    <section className="workbench-panel" aria-label="Import profile">
      <span className="profile-step">1 of 2 · Add your background</span><h2>Start with your experience</h2><p>Upload a text PDF up to 5 MB, paste your background, or enter facts below. You review everything before it shapes a match.</p>
      <div className="upload-field"><label className="file-picker">Resume PDF<span className="file-picker-control">{file?.name ?? "Choose file"}</span><input ref={fileInputRef} className="file-input-hidden" type="file" accept="application/pdf,.pdf" aria-label="Choose a resume PDF" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label><span>PDF is read in memory and is not stored.</span></div>
      <div className="profile-divider"><span>or paste your profile</span></div>
      <label>Profile text<textarea rows={6} value={sourceText} onChange={(event) => { setSourceText(event.target.value); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} placeholder="Paste your education, experience, skills and interests" /></label>
      <button type="button" className="primary" onClick={extract} disabled={busy || (!file && !sourceText.trim())}>{busy ? "Processing…" : "Suggest facts"}</button>
    </section>
    <section className="workbench-panel" aria-label="Review profile facts">
      <span className="profile-step">2 of 2 · Review</span><h2>Confirm your facts</h2><p>Edit any suggestion or start here manually. Leave unknown fields empty. Enter one fact per line.</p>
      <div className="facts-grid">{fields.map(({ key, label }) => <label key={key}>{label}<textarea rows={3} value={facts[key].join("\n")} onChange={(event) => { setConfirmed(false); setFacts({ ...facts, [key]: event.target.value.split("\n").map((part) => part.trim()).filter(Boolean) }); }} /></label>)}</div>
      <label>Preferred city<input value={facts.preferredCity} onChange={(event) => { setConfirmed(false); setFacts({ ...facts, preferredCity: event.target.value }); }} placeholder="e.g. Bengaluru" /></label>
      <div className="workbench-actions"><button type="button" className="primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save confirmed profile"}</button>{confirmed && <Link className="text-link" href="/matches">See founder matches →</Link>}</div>
      {status && <p role="status" className="profile-status">{status}</p>}
    </section>
  </div>;
}
