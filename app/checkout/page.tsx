import type { Metadata } from "next";
import CheckoutPage from "./checkout-page";

export const metadata: Metadata = {
  title: "Checkout | Fursah",
  description: "Review your pieces and delivery details.",
};

export default function Page() {
  return <CheckoutPage />;
}
