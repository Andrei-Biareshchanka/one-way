import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "One Way",
  description: "Online board game for 2 or 4 players",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
