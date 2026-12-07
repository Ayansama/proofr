import Link from "next/link";
import { ResetButton } from "./reset-button";

const stages = [
  { href: "/profile", name: "Profile", number: "01" },
  { href: "/matches", name: "Matches", number: "02" },
  { href: "/drafts", name: "Drafts", number: "03" },
  { href: "/outreach", name: "Outreach", number: "04" },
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
    <div className="app-frame">
      <header className="instrument-header">
        <div className="brand-group">
          <Link className="brand" href="/" aria-label="Proofr overview">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M12 2v20M2 12h20" />
              <rect x="8" y="8" width="8" height="8" />
            </svg>
            <span>PROOFR</span>
          </Link>
          <span className="brand-seal">FOUNDER OUTREACH / INDIA</span>
        </div>
        <nav className="utility-nav" aria-label="Workspace utilities">
          <Link href="/" aria-current={active === "/" ? "page" : undefined}>Overview</Link>
          <Link href="/discover" aria-current={active === "/discover" ? "page" : undefined}>Directory</Link>
        </nav>
        <span className="status">PRIVATE DEMO</span>
      </header>
      <nav className="process-nav" aria-label="Main navigation">
        {stages.map((stage) => (
          <Link
            key={stage.href}
            href={stage.href}
            aria-current={active === stage.href ? "page" : undefined}
            className={active === stage.href ? "process-link active" : "process-link"}
          >
            <span className="process-label"><span className="process-led" aria-hidden="true" />[{stage.number} {stage.name}]</span>
            {active === stage.href && <span className="process-state">CURRENT</span>}
          </Link>
        ))}
      </nav>
      <main className="main">
        <div className="content">
          <div className="page-heading">
            <h1>{title}</h1>
            <p className="lead">{subtitle}</p>
          </div>
          {children}
          <ResetButton />
        </div>
      </main>
    </div>
  );
}
