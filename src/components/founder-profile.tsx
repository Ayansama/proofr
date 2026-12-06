"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Company = { name: string; website: string; sector: string; city: string | null; description: string; reason: string; companySource: string; checkedAt: string; founderName: string; founderRole: string; founderBackground: string | null; founderSource: string; emailStatus: string; email: string | null; emailSource: string | null };

export function FounderProfile({ slug }: { slug: string }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch(`/api/companies/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((response) => { if (!response.ok) throw new Error("Unavailable"); return response.json() as Promise<Company>; })
      .then(setCompany)
      .catch(() => setError(true));
  }, [slug]);
  if (error) return <div className="empty-panel"><h2>Founder record unavailable</h2><p>The record may have moved or the directory may be temporarily unavailable.</p><Link className="text-link" href="/discover">Return to directory</Link></div>;
  if (!company) return <p role="status" className="directory-state">Loading founder record…</p>;
  return <article className="founder-profile">
    <Link className="text-link" href="/discover">← Back to directory</Link>
    <div className="profile-header"><p className="profile-kicker">{company.sector} · {company.city ?? "Location not listed"}</p><h2>{company.founderName}</h2><p>{company.founderRole} at {company.name}</p></div>
    <div className="profile-columns"><div><section className="profile-panel"><h3>Founder background</h3><p>{company.founderBackground ?? "Background beyond the founder role has not been verified for this record."}</p></section><section className="profile-panel"><h3>About {company.name}</h3><p>{company.description}</p><a href={company.website} target="_blank" rel="noopener noreferrer">Visit company website ↗</a></section><section className="profile-panel"><h3>Why it is in the directory</h3><p>{company.reason}</p></section></div>
      <aside className="profile-panel"><h3>Sources and contact status</h3><dl><dt>Founder evidence</dt><dd><a href={company.founderSource} target="_blank" rel="noopener noreferrer">Open founder source ↗</a></dd><dt>Company evidence</dt><dd><a href={company.companySource} target="_blank" rel="noopener noreferrer">Open company source ↗</a></dd><dt>Checked</dt><dd>{company.checkedAt}</dd><dt>Founder email</dt><dd>{company.email ?? "No public founder email recorded"}</dd><dt>Verification</dt><dd>{company.emailStatus === "not_found" ? "Mailbox unverified" : "Published address; mailbox unverified"}</dd>{company.emailSource && <><dt>Email source</dt><dd><a href={company.emailSource} target="_blank" rel="noopener noreferrer">Open email source ↗</a></dd></>}</dl></aside>
    </div>
  </article>;
}
