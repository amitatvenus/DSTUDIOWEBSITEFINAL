import type { Metadata } from "next";
import { DM_Sans, Montserrat } from "next/font/google";
import "./globals.css";

const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "D'Studio — Creative Department | Venus Remedies",
  description: "D'Studio: the creative, packaging and regulatory intelligence centre of Venus Remedies. Design, packaging, multimedia, regulatory coordination and AI-powered initiatives.",
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${dm.variable} ${montserrat.variable}`}>{children}</body></html>;
}
