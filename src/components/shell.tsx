import Link from "next/link";
import { ResetButton } from "./reset-button";

const links = [
  { href: "/", name: "Overview", mark: "◫" },
  { href: "/profile", name: "Profile", mark: "◉" },
  { href: "/matches", name: "Matches", mark: "≡" },
  { href: "/drafts", name: "Drafts", mark: "✎" },
  { href: "/outreach", name: "Outreach", mark: "▦" },
  { href: "/discover", name: "Directory", mark: "⌕" },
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
        <p className="sidebar-caption">Startup outreach</p>
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "page" : undefined}
              className={`nav-link ${active === link.href ? "active" : ""}`}
            >
              <span className="nav-mark" aria-hidden="true">{link.mark}</span><span>{link.name}</span>
            </Link>
          ))}
        </nav>
        <p className="sidebar-foot">A careful introduction starts with evidence.</p>
      </aside>
      <main className="main">
        <header className="topbar">
          <span>Proofr <span className="breadcrumb-separator">/</span> {title}</span>
          <span className="status"><span className="status-dot" /> Private demo</span>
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
