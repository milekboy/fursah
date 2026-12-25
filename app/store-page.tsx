"use client";

import { useState, type ReactNode } from "react";
import { CartDrawer } from "./shop";
import { SiteHeader, SiteFooter } from "./site-header";

export function StorePage({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <main className="shop-page">
    <SiteHeader onCart={() => setOpen(true)} />
    <section className="service-content">{children}</section>
    <SiteFooter />
    {open && <CartDrawer onClose={() => setOpen(false)} />}
  </main>;
}
