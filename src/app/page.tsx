import Link from "next/link";

const sections = [
  {
    href: "/profile",
    title: "Profile",
    text: "Share your background and the work you want to do.",
    number: "01",
  },
  {
    href: "/discover",
    title: "Discover",
    text: "Find Indian startup founders whose work connects to yours.",
    number: "02",
  },
  {
    href: "/drafts",
    title: "Drafts",
    text: "Review a personal note and check every claim.",
    number: "03",
  },
  {
    href: "/outreach",
    title: "Outreach",
    text: "Keep track of your drafts, tests, and next steps.",
    number: "04",
  },
];

export default function Home() {
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link className="brand" href="/">
          proofr<span>.</span>
        </Link>
        <p className="sidebar-caption">STARTUP OUTREACH</p>
        <nav aria-label="Main navigation">
          <Link className="nav-link active" aria-current="page" href="/">
            Overview
          </Link>
          {sections.map((s) => (
            <Link className="nav-link" href={s.href} key={s.href}>
              {s.title}
            </Link>
          ))}
        </nav>
        <p className="sidebar-foot">
          A thoughtful introduction starts with a real connection.
        </p>
      </aside>
      <main className="main">
        <header className="topbar">
          <span>Workspace</span>
          <span className="status">● &nbsp; Demo workspace</span>
        </header>
        <div className="content">
          <div className="eyebrow">YOUR OUTREACH WORKSPACE</div>
          <h1>
            Find a better way to <em>reach out.</em>
          </h1>
          <p className="lead">
            Start with your story. Discover founders whose work connects to
            yours, then write an introduction you would be proud to send.
          </p>
          <Link href="/profile" className="primary">
            Create your profile ↗
          </Link>
          <div className="section-heading">
            <h2>Your journey</h2>
            <span>Four steps, one clear path</span>
          </div>
          <div className="steps">
            {sections.map((s) => (
              <Link className="step" href={s.href} key={s.href}>
                <span className="step-number">{s.number}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <span aria-hidden="true" className="step-arrow">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
