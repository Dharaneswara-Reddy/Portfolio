import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { profile } from "@/lib/profile";
import { siteUrl } from "@/lib/site";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const title = `${profile.name} — ${profile.role}`;
const description =
  "AI & ML engineer building machine learning systems that are measured before they're trusted — RAG pipelines, MLOps and production ML. B.Tech AI & Data Science, Amrita Vishwa Vidyapeetham.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F6F2" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0D" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s — ${profile.displayName}`,
  },
  description,
  applicationName: profile.displayName,
  manifest: "/manifest.json",
  keywords: [
    profile.name,
    profile.displayName,
    "AI Engineer",
    "Machine Learning Engineer",
    "RAG",
    "MLOps",
    "LLM",
    "LangGraph",
    "PyTorch",
    "Python",
    "Go",
    "Bengaluru",
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: profile.displayName,
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: profile.displayName,
    type: "profile",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      {/*
        Browser extensions (Grammarly and similar) stamp attributes onto
        <body> before React hydrates. This silences that one element; it does
        not hide genuine mismatches in the tree below.
      */}
      <body suppressHydrationWarning className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
