import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResPredict — Urban Dining Availability",
  description:
    "Aggregates restaurant availability across zip codes, analyzes reservation demand patterns, and recommends optimal booking times by party size and cuisine.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
