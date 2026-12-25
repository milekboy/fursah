import Link from "next/link";
import { StorePage } from "../store-page";
import { Policies } from "../checkout/policy-list";

export const metadata = { title: "Customer care | Fursah" };

export default function CustomerCare() {
  return <StorePage>
    <div className="care-title">
      <h1>Customer care</h1>
      <Link className="text-action" href="#faqs">FAQs</Link>
    </div>
    <div className="care-layout">
      <section>
        <h2 id="contact">Contact Fursah</h2>
        <p>For help with sizing, delivery or an existing order, reach us here.</p>
        <dl className="care-contacts">
          <div><dt>Email</dt><dd><a href="mailto:fursahng@gmail.com">fursahng@gmail.com</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a href="https://wa.me/2349035052468" target="_blank" rel="noreferrer">0903 505 2468</a></dd></div>
          <div><dt>Instagram</dt><dd><a href="https://www.instagram.com/fursah.ng/" target="_blank" rel="noreferrer">@fursah.ng</a></dd></div>
        </dl>
      </section>
      <section>
        <h2>Orders & delivery</h2>
        <p>We prepare your pieces in 5–7 working days. Dispatch follows within 1–2 working days. Delivery time depends on your location.</p>
        <Policies />
      </section>
    </div>
    <section id="faqs" className="care-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      <details>
        <summary>How do I choose my size?</summary>
        <p>Compare your bust, waist and hip measurements with our <Link href="/size-guide">size guide</Link>. Choose the closest size on the product page and enter your desired length. You can add optional measurements for a personalised fit.</p>
      </details>
      <details>
        <summary>Can I order through WhatsApp?</summary>
        <p>Yes. Select your options and quantity, then choose <strong>Order via WhatsApp</strong> on the product or in your cart. Review and send the message to our team. Your order is confirmed once payment is received.</p>
      </details>
      <details>
        <summary>How long will my order take?</summary>
        <p>Allow 5–7 working days for preparation and another 1–2 working days for dispatch. Delivery time depends on your location and the courier.</p>
      </details>
      <details>
        <summary>Does the subtotal include delivery?</summary>
        <p>The subtotal covers your pieces only. Please check the delivery cost with <Link href="#contact">customer care</Link> before paying.</p>
      </details>
      <details>
        <summary>What if I receive a faulty or incorrect item?</summary>
        <p>Contact us within 24 hours of delivery with your order number, a description of the issue and clear photos or a video. Keep the piece unused and in its original condition while we review your request.</p>
      </details>
      <details>
        <summary>When will I receive an approved refund?</summary>
        <p>Once verification and return arrangements are complete, we process approved refunds within 5–7 working days. Your bank or payment provider may take additional time to credit your account.</p>
      </details>
    </section>
  </StorePage>;
}
