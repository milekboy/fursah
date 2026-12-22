import type { Metadata } from "next";
import AboutPage from "./about-page";

export const metadata: Metadata = {
  title: "About Fursah | Fursah",
  description: "Discover the story and philosophy behind Fursah.",
};

export default function Page() {
  return <AboutPage />;
}
