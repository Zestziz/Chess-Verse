import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  metadataBase: new URL("https://chess-verse-mu.vercel.app"),
  title: "ChessVerse — Christmas Edition",
  description: "A cozy Christmas chess match against a beginner bot.",
  openGraph: {
    type: "website",
    siteName: "ChessVerse",
    title: "ChessVerse — Christmas Edition",
    description: "A cozy Christmas chess match against a beginner bot.",
    images: [{
      url: "/assets/branding/chessverse-social-preview.png",
      width: 1200,
      height: 630,
      alt: "ChessVerse Christmas Edition",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ChessVerse — Christmas Edition",
    description: "A cozy Christmas chess match against a beginner bot.",
    images: ["/assets/branding/chessverse-social-preview.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
