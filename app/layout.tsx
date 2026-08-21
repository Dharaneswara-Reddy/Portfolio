import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const siteUrl = "https://venkat-portfolio.vercel.app";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: true,
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080B12" },
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
  ],
  colorScheme: "dark light",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Venkata Dharaneswara Reddy - ML Engineer",
    template: "%s | Venkat Portfolio",
  },
  description:
    "ML Engineer specializing in RAG pipelines, MLOps, and production ML systems. B.Tech AI & DS at Amrita Vishwa Vidyapeetham.",
  applicationName: "Venkat Portfolio",
  manifest: "/manifest.json",
  keywords: [
    "Venkata Dharaneswara Reddy",
    "Venkat Portfolio",
    "ML Engineer",
    "RAG",
    "MLOps",
    "LLM",
    "Python",
    "PyTorch",
    "FastAPI",
  ],
  authors: [{ name: "Venkata Dharaneswara Reddy Palle" }],
  creator: "Venkata Dharaneswara Reddy Palle",
  publisher: "Venkata Dharaneswara Reddy Palle",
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
    statusBarStyle: "black-translucent",
    title: "Venkat Portfolio",
  },
  openGraph: {
    title: "Venkata Dharaneswara Reddy - ML Engineer",
    description:
      "ML Engineer specializing in RAG pipelines, MLOps, and production ML systems.",
    url: siteUrl,
    siteName: "Venkat Portfolio",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Venkata Dharaneswara Reddy - ML Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Venkata Dharaneswara Reddy - ML Engineer",
    description:
      "ML Engineer specializing in RAG pipelines, MLOps, and production ML systems.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/*
        Browser extensions (Bitdefender's TrafficLight, Grammarly and similar)
        stamp attributes onto <body> before React hydrates, which otherwise
        reports a hydration mismatch. This silences that one element; it does
        not hide genuine mismatches in the tree below.
      */}
      <body
        suppressHydrationWarning
        className={`${spaceGrotesk.variable} ${jetBrainsMono.variable}`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
