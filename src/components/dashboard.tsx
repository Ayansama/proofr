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
      <section className="dashboard-start instrument-panel" aria-label="Next step">
        <div className="panel-header"><div><span className="panel-index">01 / PROFILE SPECIFICATION</span><h2>Sender profile</h2></div><span className="panel-state">{state.profile ? "CONFIRMED" : "UNCONFIRMED"}</span></div>
        <div className="panel-body">
          <dl className="profile-ledger"><div><dt>PROFILE</dt><dd>{state.profile ? "READY FOR MATCHING" : "NEEDS REVIEW"}</dd></div><div><dt>NEXT ACTION</dt><dd>{!state.profile ? "ADD BACKGROUND" : !state.drafts.length ? "REVIEW MATCHES" : "REVIEW DRAFTS"}</dd></div></dl>
          <h3>{!state.profile ? "Add your background" : !state.drafts.length ? "Review your matches" : "Review your drafts"}</h3>
          <p>{!state.profile ? "Confirm the facts a founder should know about you." : !state.drafts.length ? "See ranked founders and the evidence behind each connection." : "Read and edit your saved messages before any test send."}</p>
          <Link className="primary" href={!state.profile ? "/profile" : !state.drafts.length ? "/matches" : "/drafts"}>{!state.profile ? "Create your profile" : !state.drafts.length ? "Explore matches" : "Open drafts"}</Link>
        </div>
      </section>
      <section className="dashboard-board instrument-panel" aria-label="Workspace progress">
        <div className="panel-header"><div><span className="panel-index">02 / APPLICATION WORKSPACE</span><h2>Workspace register</h2></div><Link className="panel-header-link" href="/discover">Explore directory</Link></div>
        <div className="register-wrap"><table className="register-table"><caption className="sr-only">Workspace progress</caption><thead><tr><th scope="col">Stage</th><th scope="col">Current state</th><th scope="col">Next</th></tr></thead><tbody>
          <tr><th scope="row">Profile</th><td>{state.profile ? "Confirmed" : "Needs review"}</td><td><Link href="/profile">Edit profile</Link></td></tr>
          <tr><th scope="row">Founder matches</th><td>{state.profile ? "Ready to review" : "Add profile facts"}</td><td><Link href="/matches">View ranked founders</Link></td></tr>
          <tr><th scope="row">Saved drafts</th><td>{state.drafts.length} saved</td><td><Link href="/drafts">View drafts</Link></td></tr>
          <tr><th scope="row">Outreach tracker</th><td>{manualContacts} contact updates · {testAttempts} self tests</td><td><Link href="/outreach">Update tracker</Link></td></tr>
        </tbody></table></div>
        <section className="dashboard-saved" aria-label="Saved drafts"><div className="panel-heading"><h3>Ready to review</h3><Link href="/drafts">All drafts</Link></div>
          {pending.length ? pending.slice(0, 3).map((draft) => <Link className="dashboard-draft" href="/drafts" key={draft.id}><span><strong>{draft.founder}</strong><small>{draft.company} · {draft.subject}</small></span><span className="row-action">Review</span></Link>) : <p className="panel-empty">No drafts yet. Choose a founder from your matches to prepare one.</p>}
        </section>
        <p className="panel-note">Test emails go only to your configured inbox. Founder contact is recorded separately.</p>
      </section>
      <details className="dashboard-guide"><summary>How Proofr works</summary><ol><li>Confirm your background in Profile.</li><li>Review ranked founders and their source links in Matches.</li><li>Edit a draft before any optional self-addressed test send.</li><li>Record real contact and next steps manually in Outreach.</li></ol></details>
    </>}
  </div>;
}
