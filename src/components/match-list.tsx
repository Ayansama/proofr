"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSessionReady } from "./session-gate";

type Match = { slug: string; name: string; founderName: string; founderRole: string; sector: string; city: string | null; score: number; reasons: string[]; founderSource: string; companySource: string };
export function MatchList() {
  const sessionReady = useSessionReady();
  const [results, setResults] = useState<Match[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => { if (!sessionReady) return; fetch("/api/matches", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((data) => setResults(data.results)).catch(() => setError("Matches are unavailable. Please try again.")); }, [sessionReady]);
  const match = results?.[selected];
  return <section className="matches-layout" aria-label="Founder matches">
    <div className="match-list"><h2>Ranked founders</h2><p className="match-help">Scores reflect supported signals, not a probability. Missing evidence earns no points.</p>
      {error && <p role="alert">{error}</p>}{!results && !error && <p role="status">Loading matches…</p>}
      {results?.length === 0 && <p>Save a confirmed profile to see matches. <Link className="text-link" href="/profile">Edit your profile</Link></p>}
      {results?.map((item, index) => <button className={`match-row ${index === selected ? "selected" : ""}`} type="button" key={item.slug} onClick={() => setSelected(index)} aria-pressed={index === selected}><span><strong>{item.founderName}</strong><small>{item.name} · {item.sector}</small></span><b>{item.score}/100</b></button>)}
    </div>
    {match && <article className="match-detail"><div className="match-detail-head"><span>{match.city ?? "Location not listed"}</span><strong>{match.score}/100</strong></div><h2>{match.founderName}</h2><p>{match.founderRole} at {match.name}</p><h3>Why this match</h3>{match.reasons.length ? <ul>{match.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : <p>No supported overlap found in the current records.</p>}<p className="match-help">Sector 30 · Role 25 · Skills 20 · Shared background 15 · City 10</p><div className="match-links"><Link className="primary" href={`/drafts?founder=${encodeURIComponent(match.slug)}`}>Prepare a draft</Link><Link className="text-link" href={`/discover/${match.slug}`}>View founder profile</Link><a href={match.founderSource} target="_blank" rel="noreferrer">Founder source ↗</a><a href={match.companySource} target="_blank" rel="noreferrer">Company source ↗</a></div></article>}
  </section>;
}
