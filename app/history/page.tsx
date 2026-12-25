"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { StorePage } from "../store-page";
import { formatPrice, products, productUrl } from "../products";
import { ProductPhoto } from "../shop";

function subscribe(update:()=>void){
  window.addEventListener("storage",update);
  window.addEventListener("pageshow",update);
  return ()=>{
    window.removeEventListener("storage",update);
    window.removeEventListener("pageshow",update);
  };
}
function readRecent(){
  try{return localStorage.getItem("fursah-recent")||"[]";}catch{return "[]";}
}
function readIds(raw:string):string[]{
  try{
    const ids:unknown=JSON.parse(raw);
    return Array.isArray(ids)?ids.filter(id=>typeof id==="string"):[];
  }catch{return [];}
}

export default function History(){
  const raw=useSyncExternalStore(subscribe,readRecent,()=>"[]");
  const viewed=readIds(raw).flatMap(id=>products.filter(product=>product.id===id));
  function clearHistory(){
    localStorage.removeItem("fursah-recent");
    window.dispatchEvent(new Event("storage"));
  }
  return <StorePage>
    <h1>Shopping history</h1>
    <section className="order-history">
      <h2>Orders</h2>
      <p>There are no online orders yet. For help with a WhatsApp order, <Link href="/care">contact Fursah</Link>.</p>
    </section>
    <section>
      <div className="checkout-section-heading">
        <h2>Recently viewed</h2>
        {viewed.length>0&&<button type="button" className="text-action" onClick={clearHistory}>Clear history</button>}
      </div>
      <p>Pieces viewed on this device.</p>
      {viewed.length===0?<Link className="button" href="/shop">Shop all</Link>:
        <div className="shop-grid">
          {viewed.map(product=><Link key={product.id} href={productUrl(product.id)}>
            <div className="product-image"><ProductPhoto product={product} sizes="(max-width:720px) 45vw, 30vw"/></div>
            <div className="product-name-row"><span>{product.name}</span><span className="price">{formatPrice(product.price)}</span></div>
          </Link>)}
        </div>}
    </section>
  </StorePage>;
}
