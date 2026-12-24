import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Nursing Pro | Clinical Calculator",
  description: "Nursing-focused clinical calculations, scoring tools, conversions and vaccine date planning."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
