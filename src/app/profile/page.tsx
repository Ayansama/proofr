import { Shell } from "@/components/shell";
import { ProfileWorkbench } from "@/components/profile-workbench";
export default function Profile() {
  return <Shell active="/profile" title="Your profile" subtitle="Review the facts that will shape your founder matches."><ProfileWorkbench /></Shell>;
}
