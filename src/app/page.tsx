import { Shell } from "@/components/shell";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return <Shell active="/" title="Overview" subtitle="Your profile, founder matches, drafts, and outreach at a glance."><Dashboard /></Shell>;
}
