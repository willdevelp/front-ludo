import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ludo",
  description: "Ludo multijoueur en temps réel",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body
        className="min-h-full flex flex-col"
        style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
