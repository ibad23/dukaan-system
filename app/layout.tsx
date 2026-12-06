import "./globals.css";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dukaan",
  description: "Dukaan system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
