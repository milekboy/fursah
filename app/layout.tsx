import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fursah",
  description: "The art of getting dressed. Explore Fursah’s 2/1 Collection.",
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
