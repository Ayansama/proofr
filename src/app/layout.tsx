import type { Metadata } from "next";
import "./globals.css";
import { SessionGate } from "@/components/session-gate";

export const metadata: Metadata = {
  title: "Proofr — startup outreach",
  description: "Find relevant founders and write thoughtful introductions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SessionGate>{children}</SessionGate>
      </body>
    </html>
  );
}
