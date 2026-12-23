import type { Metadata, Viewport } from "next";
import Campaign from "./BlueCampaign";

export const metadata: Metadata = {
  title: "Blue Lock • Campanha",
  description: "A jornada de Lua do ranking 300 até a camisa 9.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/bluelock/" },
  openGraph: { title: "Blue Lock | Futbobo", url: "/bluelock/", images: ["/bluelock/lua.webp"] },
  twitter: { card: "summary_large_image", title: "Blue Lock | Futbobo", images: ["/bluelock/lua.webp"] },
};
export const viewport: Viewport = { themeColor: "#060a18", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function BlueLockPage() {
  return <Campaign />;
}
