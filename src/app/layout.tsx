import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site";
import { brand } from "@/lib/brand";
import "./globals.css";

const raleway = Raleway({ subsets: ["latin"], variable: "--font-raleway", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000")),
  title: { default: brand.title, template: "%s | VANTRA STUDIO" },
  description: brand.description,
  openGraph: { title: brand.title, description: brand.description, siteName: brand.name, type: "website", images: [{ url: "/branding/social-preview.png", width: 1200, height: 630, alt: "VANTRA STUDIO — Spaces with Intention." }] },
  twitter: { card: "summary_large_image", title: brand.title, description: brand.description, images: ["/branding/social-preview.png"] },
  icons: { icon: "/branding/favicon.svg", apple: "/branding/apple-touch-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={raleway.variable}><body><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader />{children}<SiteFooter /></body></html>;
}
