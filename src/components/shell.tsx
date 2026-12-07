import Link from "next/link";
import { ResetButton } from "./reset-button";

const links = [
  { href: "/", name: "Overview" },
  { href: "/profile", name: "Profile" },
  { href: "/matches", name: "Matches" },
  { href: "/drafts", name: "Drafts" },
  { href: "/outreach", name: "Outreach" },
  { href: "/discover", name: "Directory" },
];

export function Shell({
  active,
  title,
  subtitle,
  children,
}: {
  active: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link className="brand" href="/">
          proofr<span>.</span>
        </Link>
        <p className="sidebar-caption">Applicant workspace</p>
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "page" : undefined}
              className={`nav-link ${active === link.href ? "active" : ""}`}
            >
              {link.name}
            </Link>
          ))}
        </nav>
        <p className="sidebar-foot">Founder research, drafts, and outreach in one place.</p>
      </aside>
      <main className="main">
        <header className="topbar">
          <span>Proofr <span className="breadcrumb-separator">/</span> {title}</span>
          <span className="status">Private demo</span>
        </header>
        <div className="content">
          <h1>{title}</h1>
          <p className="lead">{subtitle}</p>
          {children}
          <ResetButton />
        </div>
      </main>
    </div>
  );
}
