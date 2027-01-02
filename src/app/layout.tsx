import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#07070f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "AdOrbit | Full-Stack Marketing Platform: From Research to ROAS",
  description:
    "Full-stack marketing platform for agencies and marketers: competitor research, creative planning, Meta, TikTok and Snapchat launches, automation and reporting.",
  keywords:
    "full-stack marketing platform, marketing workflow software, competitor research, price intelligence, creative planning, social media ads automation, Meta ads, TikTok ads, Snapchat ads, marketing reporting, agency marketing software",
  openGraph: {
    title: "AdOrbit | Full-Stack Marketing Platform: From Research to ROAS",
    description:
      "Research competitors, plan the creative, launch on Meta, TikTok and Snapchat, automate budgets and report the results in one workspace.",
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
