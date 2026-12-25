import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "ChessVerse — Christmas Edition",
  description: "A cozy Christmas chess match against a beginner bot.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
