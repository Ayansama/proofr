"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSessionReady } from "./session-gate";

type Draft = { id: string; founder: string; company: string; subject: string; stale: boolean };
type Outreach = { id: string; status: string; send: null | { status: string } };

export function Dashboard() {
  const ready = useSessionReady();
  const [state, setState] = useState<{ profile: boolean; drafts: Draft[]; outreach: Outreach[] } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!ready) return;
    Promise.all(["/api/profile", "/api/drafts", "/api/outreach"].map(async (url) => {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error("Workspace unavailable");
      return response.json();
    })).then(([profile, drafts, outreach]) => setState({ profile: Boolean(profile?.facts), drafts: drafts.drafts, outreach: outreach.items })).catch(() => setError(true));
  }, [ready]);
  const pending = state?.drafts.filter((draft) => !draft.stale) ?? [];
  const manualContacts = state?.outreach.filter((item) => item.status !== "not_contacted").length ?? 0;
  const testAttempts = state?.outreach.filter((item) => item.send).length ?? 0;
  return <div className="dashboard">
    {error && <p role="alert" className="dashboard-alert">Workspace data is unavailable. Refresh when the database is reachable.</p>}
    {!state && !error && <p role="status">Loading your workspace…</p>}
    {state && <>
      <section className="dashboard-start" aria-label="Next step">
        <div><span className="dashboard-label">Your next step</span><h2>{!state.profile ? "Add your background" : !state.drafts.length ? "Meet your matches" : "Review your messages"}</h2><p>{!state.profile ? "Confirm the facts a founder should know about you." : !state.drafts.length ? "See ranked founders and the evidence behind each connection." : "Your saved drafts are ready for a careful read and edit."}</p></div>
        <Link className="primary" href={!state.profile ? "/profile" : !state.drafts.length ? "/matches" : "/drafts"}>{!state.profile ? "Create your profile" : !state.drafts.length ? "Explore matches" : "Open drafts"}</Link>
      </section>
      <div className="dashboard-columns">
        <section className="dashboard-panel" aria-label="Saved drafts"><div className="panel-heading"><h2>Ready to review</h2><Link href="/drafts">View drafts</Link></div>
          {pending.length ? pending.slice(0, 3).map((draft) => <Link className="dashboard-draft" href="/drafts" key={draft.id}><span className="avatar" aria-hidden="true">{draft.founder.slice(0, 1)}</span><span><strong>{draft.founder}</strong><small>{draft.company} · {draft.subject}</small></span><span aria-hidden="true">›</span></Link>) : <p className="panel-empty">No drafts yet. Choose a founder from your matches to prepare one.</p>}
        </section>
        <section className="dashboard-panel" aria-label="Workspace progress"><div className="panel-heading"><h2>Workspace progress</h2></div>
          <dl className="progress-list"><div><dt>Profile</dt><dd>{state.profile ? "Confirmed" : "Needs review"}</dd></div><div><dt>Saved drafts</dt><dd>{state.drafts.length}</dd></div><div><dt>Test attempts</dt><dd>{testAttempts}</dd></div><div><dt>Manual contact updates</dt><dd>{manualContacts}</dd></div></dl>
          <p className="panel-note">A test email goes only to your configured inbox. It never marks a founder as contacted.</p>
        </section>
      </div>
      <section className="dashboard-actions" aria-label="Shortcuts"><h2>Keep moving</h2><div><Link href="/profile">Edit profile <span aria-hidden="true">↗</span></Link><Link href="/matches">View ranked founders <span aria-hidden="true">↗</span></Link><Link href="/outreach">Update tracker <span aria-hidden="true">↗</span></Link></div></section>
      <details className="dashboard-guide"><summary>How Proofr works</summary><ol><li>Confirm your background in Profile.</li><li>Review ranked founders and their source links in Matches.</li><li>Edit a draft before any optional self-addressed test send.</li><li>Record real contact and next steps manually in Outreach.</li></ol></details>
    </>}
  </div>;
}
