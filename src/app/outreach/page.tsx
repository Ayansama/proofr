import { Shell } from "@/components/shell";
import { OutreachWorkbench } from "@/components/outreach-workbench";
export default function Outreach() {
  return (
    <Shell
      active="/outreach"
      title="Outreach"
      subtitle="Keep every introduction and next step in view."
    >
      <OutreachWorkbench />
    </Shell>
  );
}
