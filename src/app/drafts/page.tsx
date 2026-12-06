import { Shell } from "@/components/shell";
import { DraftWorkbench } from "@/components/draft-workbench";
export default function Drafts() {
  return (
    <Shell
      active="/drafts"
      title="Your drafts"
      subtitle="Thoughtful introductions begin with facts you can check."
    >
      <DraftWorkbench />
    </Shell>
  );
}
