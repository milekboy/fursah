import Link from "next/link";
import { StorePage } from "../store-page";
import { SizeTable } from "./size-table";

export const metadata = { title: "Size guide | Fursah" };

export default function SizeGuidePage() {
  return <StorePage>
    <h1>Size guide</h1>
    <div className="guide-layout">
      <SizeTable />
      <section className="guide-instructions">
        <h2>How to measure</h2>
        <p>Keep the tape level and snug, with enough room to breathe comfortably.</p>
        <dl>
          <div><dt>Bust</dt><dd>Measure around the fullest part of your bust, passing the tape under your arms.</dd></div>
          <div><dt>Waist</dt><dd>Measure around your natural waist, just above your belly button.</dd></div>
          <div><dt>Hips</dt><dd>Stand with your feet together and measure around the fullest part of your hips.</dd></div>
          <div><dt>Desired length</dt><dd>Measure from the top of your shoulder to where you want the hem to fall.</dd></div>
        </dl>
        <p>Choose the closest size on the product page. If you fall between sizes, you can add your own measurements under <strong>Optional body measurements</strong>.</p>
        <Link className="button" href="/shop">Shop all</Link>
        <Link className="text-action" href="/care">Get sizing help</Link>
      </section>
    </div>
  </StorePage>;
}
