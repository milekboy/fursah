"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { getCartRows, itemKey, useCart } from "../cart";
import type { CartItem } from "../cart";
import { formatPrice, productUrl } from "../products";
import { CartDrawer, ProductPhoto } from "../shop";
import { SiteFooter, SiteHeader } from "../site-header";
import { checkoutPolicies } from "./policies";

const states = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Federal Capital Territory", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano",
  "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun",
  "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const emptyDetails = {
  fullName: "", email: "", phone: "", address: "", state: "", city: "",
};
type DeliveryDetails = typeof emptyDetails;
type PaymentMethod = "card" | "transfer";

const subscribeToHydration = () => () => {};
const hydrated = () => true;
const serverRender = () => false;

function OrderSummary({ cart, onEdit }: { cart: CartItem[]; onEdit: () => void }) {
  const rows = getCartRows(cart);
  const subtotal = rows.reduce((total, { item, product }) => total + item.quantity * product.price, 0);

  return (
    <aside className="checkout-summary" aria-labelledby="order-summary">
      <div className="checkout-section-heading">
        <h2 id="order-summary">Order summary</h2>
        <button className="text-action" type="button" onClick={onEdit}>Edit cart</button>
      </div>
      <ul className="checkout-items">
        {rows.map(({ item, product }) => {
          const photo = product.colours.find(option => option.name === item.colour)?.image ?? product.image;
          const measurements = Object.entries(item.measurements ?? {}).filter(([, value]) => value);
          return (
            <li className="checkout-item" key={itemKey(item)}>
              <Link className="checkout-thumbnail" href={productUrl(product.id)} target="_blank" rel="noreferrer" aria-label={`View ${product.name}`}>
                <ProductPhoto product={product} photo={photo} sizes="84px" />
                <span className="checkout-quantity">{item.quantity}</span>
              </Link>
              <div>
                <Link className="checkout-item-name" href={productUrl(product.id)} target="_blank" rel="noreferrer">{product.name}</Link>
                <p>{[item.colour, item.size && `Size ${item.size}`, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}</p>
                {measurements.length > 0 && <p className="checkout-measurements">{measurements.map(([name, value]) => `${name}: ${value} ${item.unit ?? ""}`).join(" · ")}</p>}
              </div>
              <span className="checkout-price">{formatPrice(product.price * item.quantity)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="checkout-totals">
        <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>To be confirmed</dd></div>
        <div className="checkout-total"><dt>Estimated total <small>NGN</small></dt><dd>{formatPrice(subtotal)}</dd></div>
      </dl>
      <p className="checkout-muted">The final total will include the delivery fee once it is confirmed.</p>
      <div className="checkout-delivery-note">
        <h3>Preparation & delivery</h3>
        <p>Standard preparation takes 8–12 working days. Dispatch follows within 1–2 working days. Delivery time depends on your destination.</p>
      </div>
    </aside>
  );
}

function Policies() {
  return <div className="checkout-policies">
    {checkoutPolicies.map(policy => <details key={policy.title}>
      <summary>{policy.title}</summary>
      <div className="checkout-policy-text">
        {policy.text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </details>)}
  </div>;
}

export default function CheckoutPage() {
  const cart = useCart();
  const ready = useSyncExternalStore(subscribeToHydration, hydrated, serverRender);
  const [cartOpen, setCartOpen] = useState(false);
  const [details, setDetails] = useState<DeliveryDetails>(emptyDetails);
  const [step, setStep] = useState<"delivery" | "payment">("delivery");
  const [method, setMethod] = useState<PaymentMethod>("card");

  function update(field: keyof DeliveryDetails, value: string) {
    setDetails(previous => ({ ...previous, [field]: value }));
  }

  function reviewOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!getCartRows(cart).length) return;
    setStep("payment");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function editDelivery() {
    setStep("delivery");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main className="shop-page checkout-page">
      <SiteHeader onCart={() => setCartOpen(true)} />
      <div className={`checkout-content${step === "payment" ? " checkout-payment-step" : ""}`}>
        <div className="checkout-title">
          <div>
            <Link className="checkout-back" href="/shop">Continue shopping</Link>
            <h1>Checkout</h1>
          </div>
          <ol className="checkout-steps" aria-label="Checkout steps">
            <li className={step === "delivery" ? "current" : "complete"} aria-current={step === "delivery" ? "step" : undefined}>1. Delivery</li>
            <li className={step === "payment" ? "current" : ""} aria-current={step === "payment" ? "step" : undefined}>2. Review & payment</li>
          </ol>
        </div>
        {!ready ? <p className="checkout-muted" role="status">Loading your cart…</p> : cart.length === 0 ? (
          <div className="checkout-empty">
            <h2>Your cart is empty.</h2>
            <Link className="button" href="/shop">Shop now</Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-main">
              {step === "delivery" ? (
                <form className="checkout-form" onSubmit={reviewOrder}>
                  <section className="checkout-form-section">
                    <h2>Contact information</h2>
                    <p className="checkout-muted">Order confirmation and delivery updates will be sent to these details after payment.</p>
                    <div className="checkout-fields">
                      <label className="checkout-field checkout-field-full">Full name
                        <input name="fullName" autoComplete="name" required value={details.fullName} onChange={event => update("fullName", event.target.value)} />
                      </label>
                      <label className="checkout-field">Email address
                        <input name="email" type="email" autoComplete="email" required value={details.email} onChange={event => update("email", event.target.value)} />
                      </label>
                      <label className="checkout-field">Phone number
                        <input name="phone" type="tel" autoComplete="tel" minLength={7} required value={details.phone} onChange={event => update("phone", event.target.value)} />
                      </label>
                    </div>
                  </section>
                  <section className="checkout-form-section">
                    <h2>Delivery address</h2>
                    <div className="checkout-fields">
                      <label className="checkout-field checkout-field-full">Country
                        <input value="Nigeria" autoComplete="country-name" readOnly />
                      </label>
                      <label className="checkout-field checkout-field-full">Detailed delivery address
                        <textarea name="address" autoComplete="street-address" required rows={3} placeholder="Street address, building and nearby landmark" value={details.address} onChange={event => update("address", event.target.value)} />
                      </label>
                      <label className="checkout-field">State
                        <select name="state" autoComplete="address-level1" required value={details.state} onChange={event => update("state", event.target.value)}>
                          <option value="">Select state</option>
                          {states.map(state => <option key={state}>{state}</option>)}
                        </select>
                      </label>
                      <label className="checkout-field">City
                        <input name="city" autoComplete="address-level2" required value={details.city} onChange={event => update("city", event.target.value)} />
                      </label>
                    </div>
                  </section>
                  <button className="button checkout-primary" type="submit">Review order</button>
                  <p className="checkout-muted checkout-guest">You can complete checkout as a guest.</p>
                </form>
              ) : (
                <div className="checkout-review">
                  <section className="checkout-form-section">
                    <h2>Payment</h2>
                    <p className="checkout-muted">Select your preferred payment method.</p>
                    <fieldset className="checkout-payment">
                      <legend className="sr-only">Payment method</legend>
                      <label className={method === "card" ? "selected" : ""}><input type="radio" name="payment" value="card" checked={method === "card"} onChange={() => setMethod("card")} /><span>Debit or credit card</span></label>
                      <label className={method === "transfer" ? "selected" : ""}><input type="radio" name="payment" value="transfer" checked={method === "transfer"} onChange={() => setMethod("transfer")} /><span>Bank transfer</span></label>
                    </fieldset>
                    <button className="button checkout-primary" disabled type="button" aria-describedby="payment-status">Proceed to payment</button>
                    <p className="checkout-muted checkout-payment-status" id="payment-status">Payment and delivery pricing are pending integration.</p>
                  </section>
                  <section className="checkout-form-section">
                    <div className="checkout-section-heading">
                      <h2>Delivery details</h2>
                      <button type="button" className="text-action" onClick={editDelivery}>Edit details</button>
                    </div>
                    <address className="checkout-address">
                      <strong>{details.fullName}</strong>
                      <span>{details.email}</span><span>{details.phone}</span>
                      <span className="checkout-address-line">{details.address}</span>
                      <span>{details.city}, {details.state}, Nigeria</span>
                    </address>
                  </section>
                  <section className="checkout-form-section">
                    <h2>Before you pay</h2>
                    <p className="checkout-muted">Please review your items, colours, sizes, quantities and measurements, as well as the delivery fee and the policies below. An order is confirmed only after successful payment.</p>
                    <Policies />
                  </section>
                </div>
              )}
            </div>
            <OrderSummary cart={cart} onEdit={() => setCartOpen(true)} />
          </div>
        )}
      </div>
      <SiteFooter />
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </main>
  );
}
