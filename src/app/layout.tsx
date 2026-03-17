import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Customer Care Prototype",
  description: "Prototype AI-driven customer care automation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-5xl px-4 py-10">{children}</div>
      </body>
    </html>
  );
}

