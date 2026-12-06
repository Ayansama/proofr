import Link from "next/link";
import { Shell } from "@/components/shell";
export default function Discover() {
  return (
    <Shell
      active="/discover"
      title="Discover founders"
      subtitle="Relevant people, with a clear reason for every recommendation."
    >
      <div className="empty-panel">
        <h2>Founders are on their way</h2>
        <p>
          The researched Indian startup directory will appear here. Each profile
          will include the source behind its details.
        </p>
        <Link className="text-link" href="/profile">
          Begin with your profile ↗
        </Link>
      </div>
    </Shell>
  );
}
