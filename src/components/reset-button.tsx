"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function ResetButton() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <button
      type="button"
      className="reset"
      disabled={busy}
      onClick={async () => {
        if (
          !confirm(
            "Reset this demo workspace? Your profile, drafts, and outreach history will be deleted.",
          )
        )
          return;
        setBusy(true);
        try {
          const response = await fetch("/api/session", { method: "DELETE" });
          if (!response.ok) throw new Error();
          const replacement = await fetch("/api/session", {
            cache: "no-store",
          });
          if (!replacement.ok) throw new Error();
          router.replace("/");
        } catch {
          alert("Could not reset this workspace. Please try again.");
          setBusy(false);
        }
      }}
    >
      {busy ? "Resetting…" : "Reset my demo"}
    </button>
  );
}
