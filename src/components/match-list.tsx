"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSessionReady } from "./session-gate";

type Match = { slug: string; name: string; founderName: string; founderRole: string; founderBackground: string | null; sector: string; city: string | null; score: number; reasons: string[]; founderSource: string; companySource: string; description: string };

export function MatchList() {
  const ready = useSessionReady();
  const [results, setResults] = useState<Match[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [view, setView] = useState<"dossier" | "table">("dossier");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!ready) return;
    fetch("/api/matches", { cache: "no-store" }).then((response) => {
      if (!response.ok) throw new Error("Matches unavailable");
      return response.json();
    }).then((data) => { setResults(data.results); setSelected(data.results[0]?.slug ?? null); }).catch(() => setError("Matches are unavailable. Please try again."));
  }, [ready]);
  const cities = useMemo(() => [...new Set(results?.map((item) => item.city).filter((value): value is string => Boolean(value)) ?? [])].sort(), [results]);
  const filtered = useMemo(() => results?.filter((item) => {
    const text = `${item.founderName} ${item.name} ${item.sector}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (!city || item.city === city);
  }) ?? [], [results, query, city]);
  const match = filtered.find((item) => item.slug === selected) ?? filtered[0];
  return <section className="matches" aria-label="Founder matches">
    <div className="match-toolbar"><div><h2>Ranked founders</h2><p>Scores show supported overlap with your confirmed profile, not the chance of a reply.</p></div><div className="view-switch" role="group" aria-label="Match view"><button type="button" aria-pressed={view === "dossier"} onClick={() => setView("dossier")}>Dossier</button><button type="button" aria-pressed={view === "table"} onClick={() => setView("table")}>Table</button></div></div>
    <div className="match-filters"><label>Search founders<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, company, or sector" /></label><label>City<select value={city} onChange={(event) => setCity(event.target.value)}><option value="">All cities</option>{cities.map((name) => <option key={name}>{name}</option>)}</select></label><span>{filtered.length} {filtered.length === 1 ? "founder" : "founders"}</span></div>
    {error && <p role="alert" className="dashboard-alert">{error}</p>}
    {!results && !error && <p role="status" className="match-state">Loading matches…</p>}
    {results?.length === 0 && <div className="empty-panel"><h2>Save a confirmed profile to see matches.</h2><p>Your confirmed interests and skills make the ranking useful.</p><Link className="text-link" href="/profile">Edit your profile</Link></div>}
    {results && results.length > 0 && filtered.length === 0 && <div className="empty-panel"><h2>No matching founders</h2><p>Try another name or city.</p><button type="button" className="text-link" onClick={() => { setQuery(""); setCity(""); }}>Clear filters</button></div>}
    {filtered.length > 0 && <div className={`matches-layout ${view === "table" ? "table-view" : ""}`}>
      <div className="match-list"><div className="match-table-scroll" role="region" aria-label="Ranked founders table" tabIndex={0}><table><caption className="sr-only">Founders ranked by profile evidence</caption><thead><tr><th scope="col">Rank</th><th scope="col">Founder</th><th scope="col">Company</th><th scope="col">City</th><th scope="col">Match</th><th scope="col">Source</th><th scope="col">Action</th></tr></thead><tbody>{filtered.map((item) => <tr className={`match-row ${match?.slug === item.slug ? "selected" : ""}`} key={item.slug}><td>{results!.indexOf(item) + 1}</td><td><button type="button" aria-label={`${item.founderName} ${item.name}`} aria-pressed={match?.slug === item.slug} onClick={() => { setSelected(item.slug); setView("dossier"); }}>{item.founderName}</button><small>{item.founderRole}</small></td><td>{item.name}<small>{item.sector}</small></td><td>{item.city ?? "Not listed"}</td><td><b>{item.score}/100</b><span className="score-bar" aria-hidden="true"><span style={{ width: `${item.score}%` }} /></span></td><td><a className="source-link" href={item.founderSource} target="_blank" rel="noreferrer">Founder source</a></td><td><Link className="table-action" href={`/drafts?founder=${encodeURIComponent(item.slug)}`}>Draft</Link></td></tr>)}</tbody></table></div></div>
      {view === "dossier" && match && <article className="match-detail"><div className="match-detail-head"><span>Founder dossier</span><strong>{match.score}/100 match</strong></div><h2>{match.founderName}</h2><p className="match-role">{match.founderRole} at {match.name} · {match.city ?? "Location not listed"}</p><p>{match.description}</p><div className="match-detail-section"><h3>Why this match</h3>{match.reasons.length ? <ul>{match.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : <p>No supported overlap found in the current records.</p>}<p className="match-help">Sector 30 · Role 25 · Skills 20 · Shared background 15 · City 10</p></div><div className="match-detail-section"><h3>Founder background</h3><p>{match.founderBackground ?? "Background beyond the founder role has not been verified for this record."}</p></div><div className="match-links"><Link className="primary" href={`/drafts?founder=${encodeURIComponent(match.slug)}`}>Prepare a draft</Link><Link className="text-link" href={`/discover/${match.slug}`}>View founder profile</Link><a href={match.founderSource} target="_blank" rel="noreferrer">Founder source ↗</a><a href={match.companySource} target="_blank" rel="noreferrer">Company source ↗</a></div></article>}
    </div>}
  </section>;
}
