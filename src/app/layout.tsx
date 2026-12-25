import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GATE CBT MOCK TEST — Official-Style Full-Length Simulator (DA & EC)",
  description:
    "Experience the real GATE Computer Based Test (CBT) for Data Science & Artificial Intelligence (DA) and Electronics & Communication Engineering (EC). Full-length 180-minute, 65-question, 100-mark mock examinations with scientific calculator, accurate marking, and downloadable PDF reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#F3F4F6] text-[#222222] antialiased">
        {children}
      </body>
    </html>
  );
}
