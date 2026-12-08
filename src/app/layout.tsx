import type { Metadata } from "next";
import { Noto_Serif_Devanagari, Tiro_Devanagari_Hindi } from "next/font/google";
import "./globals.css";

const tiroHeading = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari", "latin"],
  variable: "--font-heading",
  display: "swap",
});

const notoBody = Noto_Serif_Devanagari({
  weight: ["400", "600", "700"],
  subsets: ["devanagari", "latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shubh Nimantran — Personalized Animated Hindu Wedding Invitations",
  description:
    "Create an animated Hindu wedding invitation with a personal link and WhatsApp preview for every guest.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      className={`${tiroHeading.variable} ${notoBody.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--skin-bg-surface)] text-[var(--skin-text-dark)] font-body">
        {children}
      </body>
    </html>
  );
}
