import Link from "next/link";
import { Shell } from "@/components/shell";
export default function Drafts() {
  return (
    <Shell
      active="/drafts"
      title="Your drafts"
      subtitle="Thoughtful introductions begin with facts you can check."
    >
      <div className="empty-panel">
        <h2>No drafts yet</h2>
        <p>
          Once you choose a founder, your draft will appear here for review and
          editing.
        </p>
        <Link className="text-link" href="/discover">
          Explore founders ↗
        </Link>
      </div>
    </Shell>
  );
}
