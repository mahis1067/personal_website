import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "The Great Portfolio Heist", description: "A first-person pixel-art museum heist that is also a developer portfolio." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head>
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></head><body>{children}</body></html>);
}
