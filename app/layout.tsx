import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fursah",
  description: "Discover Fursah’s scarves, abayas, tops, dresses and accessories.",
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
