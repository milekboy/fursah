"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CartDrawer } from "../shop";
import { SiteFooter, SiteHeader } from "../site-header";

export default function AboutPage() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <main className="shop-page">
      <SiteHeader aboutPage onCart={() => setCartOpen(true)} />
      <section className="about-page-content" aria-labelledby="about-title">
        <div className="about-page-copy">
          <h1 id="about-title">About Fursah<span>.</span></h1>
          <p className="about-page-lead">
            Fursah is a fashion brand rooted in the art of getting dressed and the little details that make it special.
          </p>
          <p>
            We believe getting dressed should be an experience of its own — one that allows you to explore your personal style, express yourself and find beauty in the things you choose to wear.
          </p>
          <p>
            From everyday essentials to distinctive statement pieces, we bring together thoughtful details, feminine appeal and effortless elegance to create pieces that feel as good as they look.
          </p>
          <p>
            More than just what you wear, Fursah is about the pleasure of finding something that feels like you.
          </p>
          <Link className="button" href="/shop">Shop Fursah</Link>
        </div>
        <div className="about-page-photo">
          <Image
            src="/campaign/scarf-duo.jpg"
            alt="Two models wearing Fursah's crimson and orange lace scarves"
            fill
            sizes="(max-width: 760px) 90vw, 44vw"
            priority
          />
        </div>
      </section>
      <SiteFooter />
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </main>
  );
}
