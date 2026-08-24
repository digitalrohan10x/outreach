import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Outreach OS — AI Cold Email Coaching",
  description: "Manage leads, generate AI-personalized cold emails, and track outreach campaigns.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
