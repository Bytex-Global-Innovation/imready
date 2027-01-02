import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-landing-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-landing-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ImReady — Turn your business problem into a working technology solution",
  description:
    "Get a team of talented students to research, design, validate and build your solution.",
  robots: { index: true, follow: true },
  openGraph: {
    siteName: "ImReady",
    locale: "en_IN",
    type: "website",
    title: "ImReady — Turn your business problem into a working technology solution",
    description:
      "Get a team of talented students to research, design, validate and build your solution.",
  },
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${outfit.variable} ${inter.variable} font-[family-name:var(--font-landing-sans)] antialiased`}
    >
      {children}
    </div>
  );
}
