"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CartButton } from "./shop";

export function SiteHeader({onCart,shopPage=false,aboutPage=false}:{onCart:()=>void;shopPage?:boolean;aboutPage?:boolean}){
  const [menuOpen,setMenuOpen]=useState(false);
  const header=useRef<HTMLElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!menuOpen)return;
    function closeOutside(event:PointerEvent){
      if(event.target instanceof Node&&!header.current?.contains(event.target))setMenuOpen(false);
    }
    function closeOnEscape(event:KeyboardEvent){
      if(event.key==="Escape"){setMenuOpen(false);menuButton.current?.focus();}
    }
    document.addEventListener("pointerdown",closeOutside);
    document.addEventListener("keydown",closeOnEscape);
    return()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeOnEscape);};
  },[menuOpen]);
  const closeMenu=()=>setMenuOpen(false);
  return <header className="header" ref={header}>
    <Link className="wordmark" href="/" onClick={closeMenu}>fursah<span>.</span></Link>
    <nav id="main-navigation" className={menuOpen?"main-nav is-open":"main-nav"} aria-label="Main navigation">
      <Link href="/shop" onClick={closeMenu} aria-current={shopPage?"page":undefined}>Shop</Link>
      {/* <Link href="/shop?category=Collections" onClick={closeMenu}>Collections</Link> */}
      <Link href="/about" onClick={closeMenu} aria-current={aboutPage?"page":undefined}>About</Link>
      <Link className="button button-secondary mobile-menu-cta" href="/shop?category=Collections" onClick={closeMenu}>Shop the collection</Link>
    </nav>
    <div className="header-actions">
      {/* <Link className="button button-secondary header-link" href="/shop?category=Collections">Shop the collection</Link> */}
      <CartButton onClick={()=>{closeMenu();onCart();}}/>
      <button type="button" className="mobile-menu-toggle" ref={menuButton} aria-label={menuOpen?"Close menu":"Open menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={()=>setMenuOpen(open=>!open)}>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          {menuOpen?<path d="m6 6 12 12M18 6 6 18"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}
        </svg>
      </button>
    </div>
  </header>;
}

export function SiteFooter(){
  return <footer><Link className="wordmark" href="/">fursah<span>.</span></Link><p>Fashion rooted in the art of getting dressed.</p><a className="button button-footer" href="mailto:fursahng@gmail.com">Contact Fursah</a></footer>;
}
