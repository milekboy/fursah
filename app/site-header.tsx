"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CartButton } from "./shop";
import { ProductSearch } from "./product-search";

function Wordmark(){
  return <span className="brand-logo">
    <Image src="/wordmark.jpeg" width={1254} height={1254} unoptimized alt="FURSAH.NG" />
  </span>;
}

const navigation = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/size-guide", label: "Size guide" },
  { href: "/care", label: "Customer care" },
  { href: "/history", label: "Shopping history" },
];

export function SiteHeader({onCart}:{onCart:()=>void}){
  const pathname = usePathname();
  const currentPage = (href:string) => pathname === href ? "page" : undefined;
  const [menuOpen,setMenuOpen]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/account/status",{signal:controller.signal}).then(response=>response.json())
      .then(data=>setSignedIn(data.signedIn===true)).catch(()=>{});
    return()=>controller.abort();
  },[]);
  const header=useRef<HTMLElement>(null);
  const home = pathname === "/";
  useEffect(()=>{
    const element=header.current;
    if(!home || !element)return;
    const updateHeader=()=>element.toggleAttribute("data-scrolled",window.scrollY>24);
    updateHeader();
    window.addEventListener("scroll",updateHeader,{passive:true});
    return ()=>window.removeEventListener("scroll",updateHeader);
  },[home]);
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
  return <header className={home?"header home-header":"header"} ref={header} data-menu-open={menuOpen}>
    {home&&<svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {/* Use the ivory lettering as an alpha mask over the campaign photos. */}
        <filter id="campaign-wordmark" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1
                                                0 0 0 0 .97
                                                0 0 0 0 .91
                                                0 1.3 0 0 -.22" />
        </filter>
      </defs>
    </svg>}
    <Link className="wordmark" href="/" aria-label="Fursah.ng home" onClick={closeMenu}><Wordmark/></Link>
    <nav id="main-navigation" className={menuOpen?"main-nav is-open":"main-nav"} aria-label="Main navigation">
      {navigation.map(({href,label})=>(
        <Link key={href} href={href} onClick={closeMenu} aria-current={currentPage(href)}>{label}</Link>
      ))}
      <Link className="mobile-account" href="/account" aria-current={currentPage("/account")} onClick={closeMenu}>{signedIn?"My account":"Sign in"}</Link>
    </nav>
    <div className="header-actions">
      <Link className="account-entry" href="/account" aria-current={currentPage("/account")} onClick={closeMenu}>{signedIn?"My account":"Sign in"}</Link>
      <ProductSearch closeMenu={closeMenu}/>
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
  return <footer><Link className="wordmark" href="/" aria-label="Fursah.ng home"><Wordmark/></Link><p>Fashion rooted in the art of getting dressed.</p><div className="footer-support">
    <Link href="/care#faqs">FAQs</Link>
    <Link className="button button-footer" href="/care">Contact Fursah</Link>
  </div></footer>;
}
