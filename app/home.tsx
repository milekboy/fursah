"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CartDrawer, CollectionCarousel } from "./shop";
import { productUrl } from "./products";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SiteHeader, SiteFooter } from "./site-header";

const slides = [
  {src:"/campaign/scarf-back.jpg", alt:"Back view of a red scarf with a lace border", label:"Red scarf"},
  {src:"/campaign/brown-drape.jpg", alt:"Draped neckline and gathered waist of a chocolate brown top", label:"Brown top"},
  {src:"/campaign/zebra-drape.jpg", alt:"A flowing black and white zebra print abaya", label:"Zebra print abaya"},
];

const slideDuration = 5000;

function CampaignHero({cartOpen}:{cartOpen:boolean}){
  const rail=useRef<HTMLDivElement>(null);
  const touchStart=useRef<{x:number;y:number}|null>(null);
  const [active,setActive]=useState(0);

  useEffect(()=>{
    const track=rail.current;
    if(!track || cartOpen)return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer:number;
    let visible=false;

    function schedule(){
      window.clearTimeout(timer);
      if(visible && !document.hidden && !motion.matches){
        timer=window.setTimeout(()=>setActive((active+1)%slides.length),slideDuration);
      }
    }

    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      schedule();
    });
    observer.observe(track);
    motion.addEventListener("change",schedule);
    document.addEventListener("visibilitychange",schedule);
    return ()=>{
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change",schedule);
      document.removeEventListener("visibilitychange",schedule);
    };
  },[active,cartOpen]);

  return (
    <section className="campaign-hero" aria-labelledby="campaign-title" aria-roledescription="carousel">
      <div
        className="campaign-slides"
        ref={rail}
        onTouchStart={({touches})=>{
          const touch=touches[0];
          touchStart.current=touches.length===1?{x:touch.clientX,y:touch.clientY}:null;
        }}
        onTouchCancel={()=>{touchStart.current=null;}}
        onTouchEnd={({changedTouches})=>{
          const start=touchStart.current;
          touchStart.current=null;
          if(!start)return;
          const dx=changedTouches[0].clientX-start.x;
          const dy=changedTouches[0].clientY-start.y;
          if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){
            setActive(index=>(index+(dx<0?1:-1)+slides.length)%slides.length);
          }
        }}
      >
        {slides.map((slide,index)=>(
          <div key={slide.src} className="campaign-slide" aria-hidden={index!==active}>
            <Image src={slide.src} alt={slide.alt} fill sizes="(max-aspect-ratio:4/5) 80svh, 100vw"
              quality={90} preload={index===0} />
          </div>
        ))}
      </div>
      <div className="campaign-caption">
        <h1 id="campaign-title">The art of getting dressed.</h1>
        <Link className="button" href="/shop">SHOP NOW</Link>
      </div>
      <div className="campaign-switcher" role="group" aria-label="Campaign photographs">
        {slides.map((slide,index)=>(
          <button key={slide.src} type="button" aria-label={`Show ${slide.label}`}
            aria-pressed={active===index} onClick={()=>setActive(index)} />
        ))}
      </div>
    </section>
  );
}

export default function Home(){
  const router=useRouter();
  const [cartOpen,setCartOpen]=useState(false);
  return <main>
    <SiteHeader onCart={()=>setCartOpen(true)}/>
    <CampaignHero cartOpen={cartOpen}/>
    <CollectionCarousel onProduct={product=>router.push(productUrl(product.id))} modalOpen={cartOpen}/>
    <section id="about" className="about-fursah">
      <h2>About Fursah</h2>
      <div>
        <p>Fursah is a fashion brand rooted in the art of getting dressed and the little details that make it special.</p>
        <p>More than just what you wear, Fursah is about the pleasure of finding something that feels like you.</p>
        <Link className="button button-secondary" href="/about">Read our story</Link>
      </div>
    </section>
    <SiteFooter/>
    {cartOpen&&<CartDrawer onClose={()=>setCartOpen(false)}/>}
  </main>;
}
