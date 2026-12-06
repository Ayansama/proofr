import Link from "next/link";
import { Shell } from "@/components/shell";
export default function Profile() {
  return (
    <Shell
      active="/profile"
      title="Your profile"
      subtitle="Start with the experience and interests that shape your next move."
    >
      <div className="empty-panel">
        <h2>Your story starts here</h2>
        <p>
          Profile intake arrives in the next phase. Soon you can upload a CV or
          enter your details and confirm the facts we use to find connections.
        </p>
        <Link className="text-link" href="/discover">
          Explore the workspace ↗
        </Link>
      </div>
    </Shell>
  );
}
