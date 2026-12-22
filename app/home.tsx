"use client";

import { useEffect, useRef, useState } from "react";
import Scarf from "./scarf";
import ScarfVideo from "./scarf-video";
import ScarfFrames from "./scarf-frames";

import { CartDrawer, CollectionCarousel, ProductView } from "./shop";
import { products } from "./products";
import type { Product } from "./products";
import Link from "next/link";
import { SiteHeader, SiteFooter } from "./site-header";

export default function Home({ animationSource, frameCount }: { animationSource?: string; frameCount?: number }){
  const [selectedProduct,setSelectedProduct]=useState<Product|null>(null);
  const [cartOpen,setCartOpen]=useState(false);
  const sequence=useRef<HTMLElement>(null);
  const progress=useRef(0);
  useEffect(()=>{
    const el=sequence.current;
    if(!el)return;
    let frame=0;
    const update=()=>{
      const bounds=el.getBoundingClientRect();
      const p=Math.max(0,Math.min(1,-bounds.top/(el.offsetHeight-window.innerHeight)));
      progress.current=p;
      el.dataset.revealed=String(p>.57);
      el.style.setProperty("--progress",String(p));
      el.style.setProperty("--reveal",String(Math.max(0,Math.min(1,(p-.58)/.19))));
      el.style.setProperty("--intro",String(1-Math.max(0,Math.min(1,(p-.36)/.18))));
      el.style.setProperty("--fabric-tone",String(Math.sin(Math.PI*p)*.72));
      frame=requestAnimationFrame(update);
    };
    frame=requestAnimationFrame(update);
    return()=>cancelAnimationFrame(frame);
  },[]);
  return <main>
    <SiteHeader onCart={()=>setCartOpen(true)}/>
    <section id="top" className={animationSource ? "sequence video-sequence" : "sequence"} ref={sequence}>
      <div className="stage">
        <div className="hero-copy">
          <div className="intro">
            <p className="collection-label">The 2/1 Collection</p>
            <h1>The art of<br/>getting <i>dressed.</i></h1>
            <p>Thoughtful details. Effortless elegance.</p>
            <Link className="button" href="/shop">SHOP NOW</Link>
          </div>
          <div className="product-reveal">
            <p className="collection-label">The 2/1 Collection</p>
            <h2>Meet Dantil.</h2>
            <p>The Dantil Scarf <span className="divider">·</span> ₦5,000</p>
            <button className="button" type="button" onClick={()=>setSelectedProduct(products[0])}>VIEW DANTIL SCARF</button>
          </div>
        </div>
        <div className="visual">
          <div className="cloth">{animationSource && frameCount ? <ScarfFrames source={animationSource} frameCount={frameCount} progress={progress}/> : animationSource ? <ScarfVideo source={animationSource} progress={progress}/> : <Scarf progress={progress}/>}</div>
          <span className="scroll-note">Scroll to wrap · Reverse to unwrap</span>
          <div className="progress" aria-hidden="true"><div/></div>
        </div>
      </div>
    </section>
    <CollectionCarousel onProduct={setSelectedProduct} modalOpen={Boolean(selectedProduct)||cartOpen}/>
    <section id="about" className="about-fursah">
      <h2>About Fursah</h2>
      <div>
        <p>Fursah is a fashion brand rooted in the art of getting dressed and the little details that make it special.</p>
        <p>More than just what you wear, Fursah is about the pleasure of finding something that feels like you.</p>
        <Link className="button button-secondary" href="/about">Read our story</Link>
      </div>
    </section>
    <SiteFooter/>
    {selectedProduct&&<ProductView key={selectedProduct.id} product={selectedProduct} onClose={()=>setSelectedProduct(null)} onAdded={()=>{setSelectedProduct(null);setCartOpen(true);}}/>}
    {cartOpen&&<CartDrawer onClose={()=>setCartOpen(false)}/>}
  </main>;
}
