"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Company = { slug: string; name: string; sector: string; city: string | null; description: string; reason: string; founderName: string };
type DirectoryResponse = { results: Company[]; total: number; sectors: string[]; cities: string[] };

export function Directory({ initialFilters }: { initialFilters: { q: string; sector: string; city: string } }) {
  const [data, setData] = useState<DirectoryResponse | null>(null);
  const [error, setError] = useState(false);
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    const params = new URLSearchParams(initialFilters);
    fetch(`/api/companies?${params.toString()}`, { cache: "no-store" })
      .then((response) => { if (!response.ok) throw new Error("Directory unavailable"); return response.json() as Promise<DirectoryResponse>; })
      .then(setData)
      .catch(() => setError(true));
  }, [initialFilters]);

  return <section className="directory" aria-label="Founder directory">
    <div className="directory-intro"><h2>Explore companies</h2><p>50 sourced Indian technology companies. Founder contact details appear only when a public source supports them.</p></div>
    <search><form action="/discover" method="get" className="directory-filters">
      <label>Search company or founder<input name="q" type="search" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} placeholder="e.g. Razorpay" /></label>
      <label>Sector<select name="sector" value={filters.sector} onChange={(event) => setFilters({ ...filters, sector: event.target.value })}><option value="">All sectors</option>{data?.sectors.map((sector) => <option key={sector}>{sector}</option>)}</select></label>
      <label>City<select name="city" value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })}><option value="">All cities</option>{data?.cities.map((city) => <option key={city}>{city}</option>)}</select></label>
      <button type="submit">Apply filters</button>
    </form></search>
    {error && <p role="alert" className="directory-state">The directory is unavailable. Please try again later.</p>}
    {!data && !error && <p role="status" className="directory-state">Loading companies…</p>}
    {data && <><p className="directory-count" role="status">{data.total} {data.total === 1 ? "company" : "companies"} found</p>
      {data.total === 0 ? <div className="empty-panel"><h2>No matching companies</h2><p>Try another name, sector, or city.</p><Link className="text-link" href="/discover">Clear filters</Link></div> :
      <div className="company-grid"><div className="company-table-head" aria-hidden="true"><span>Company</span><span>Sector / city</span><span>Founder</span><span>Record</span></div>{data.results.map((company) => <article className="company-card" key={company.slug}>
        <div className="company-identity"><h3><Link href={`/discover/${company.slug}`}>{company.name}</Link></h3><p className="company-description">{company.description}</p></div>
        <div className="company-meta"><span>{company.sector}</span><span>{company.city ?? "Location not listed"}</span></div>
        <p className="company-founder">{company.founderName}</p>
        <Link className="company-open" href={`/discover/${company.slug}`}>View sources</Link>
      </article>)}</div>}
    </>}
  </section>;
}
