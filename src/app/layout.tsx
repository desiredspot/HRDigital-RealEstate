import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HRDigital-Estates · Real estate for living and investments", template: "%s · HRDigital-Estates" },
  description: "Homes, condos, rentals and commercial property. Search listings, request tours and talk to local agents.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
