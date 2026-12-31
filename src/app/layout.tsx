import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#07070f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "AdOrbit | Automate Your Social Ads on Meta, TikTok & Snapchat",
  description:
    "AdOrbit is the B2B platform that automates campaign launches, budget optimization, and creative testing across Meta, TikTok, and Snapchat — from one dashboard.",
  keywords:
    "social media ads automation, Meta ads, TikTok ads, Snapchat ads, B2B ad platform, budget optimization, creative testing",
  openGraph: {
    title: "AdOrbit | Social Ads Automation for Meta, TikTok & Snapchat",
    description:
      "Launch, optimize, and scale paid social campaigns across three platforms from one dashboard.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full bg-background text-foreground">
        {/* Marks JS availability so scroll-reveal styles only hide content when they can also reveal it */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        {children}
      </body>
    </html>
  );
}
