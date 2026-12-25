"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, ReactNode } from "react";
import { addItem,changeQuantity,getCartRows,itemKey,useCart } from "./cart";
import type { CartItem } from "./cart";
import { campaignImage,formatPrice,featuredProducts,productUrl } from "./products";
import type { Product } from "./products";
import { SizeChart } from "./size-chart";

export function CartButton({onClick}:{onClick:()=>void}){
  const cart=useCart();
  const count=cart.reduce((total,item)=>total+item.quantity,0);
  return <button type="button" className="cart-button" onClick={onClick} aria-label={`Open shopping cart, ${count} ${count===1?"item":"items"}`}>
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>
    <span>Cart</span><span className="cart-count">{count}</span>
  </button>;
}

export function CollectionCarousel({onProduct,modalOpen}:{onProduct:(product:Product)=>void;modalOpen:boolean}){
  const rail=useRef<HTMLDivElement>(null);
  const group=useRef<HTMLDivElement>(null);
  const paused=useRef(false);
  const modalPaused=useRef(false);
  const interaction=useRef(0);
  useEffect(()=>{modalPaused.current=modalOpen;},[modalOpen]);
  useEffect(()=>{
    const track=rail.current;
    const base=group.current;
    if(!track||!base)return;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,previous=0,position=0,segment=0,visible=false;
    const resize=()=>{
      segment=base.getBoundingClientRect().width;
      if(segment){track.scrollLeft=segment*2;position=track.scrollLeft;}
    };
    const observer=new ResizeObserver(resize);
    observer.observe(base);
    const visibility=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting||false;},{threshold:.1});
    visibility.observe(track);
    resize();
    const tick=(now:number)=>{
      const elapsed=Math.min((now-(previous||now))/1000,.05);
      previous=now;
      if(segment&&visible){
        if(Math.abs(track.scrollLeft-position)>1.5)position=track.scrollLeft;
        if(!reduce.matches&&!paused.current&&!modalPaused.current&&now>interaction.current)position+=elapsed*24;
        if(position>=segment*3)position-=segment;
        if(position<segment*2)position+=segment;
        if(Math.abs(track.scrollLeft-position)>.5)track.scrollLeft=position;
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();};
  },[]);
  function step(direction:number){
    const track=rail.current;
    const first=group.current?.firstElementChild;
    if(!track||!first)return;
    interaction.current=performance.now()+1500;
    track.scrollLeft+=direction*(first.getBoundingClientRect().width+20);
  }
  return <section id="collection" className="collection">
    <div className="section-heading">
      <h2><Link href="/shop">Shop all</Link></h2>
      <div className="carousel-controls"><button type="button" onClick={()=>step(-1)} aria-label="Previous products">Previous</button><button type="button" onClick={()=>step(1)} aria-label="Next products">Next</button></div>
    </div>
    <div className="carousel-rail" ref={rail} aria-label="Browse products" onPointerEnter={()=>{paused.current=true;}} onPointerLeave={()=>{paused.current=false;}} onFocusCapture={()=>{paused.current=true;}} onBlurCapture={()=>{paused.current=false;}} onTouchStart={()=>{interaction.current=performance.now()+4000;}} onWheel={()=>{interaction.current=performance.now()+2000;}}>
      {[0,1,2,3,4].map(copy=><div className="carousel-group" key={copy} ref={copy===2?group:undefined} aria-hidden={copy!==2}>
        {featuredProducts.map(product=><ProductCard key={product.id} product={product} onProduct={onProduct} carousel tabIndex={copy===2?0:-1}/>)}
      </div>)}
    </div>
  </section>;
}

export function ProductPhoto({product,photo,sizes,colour}:{product:Product;photo?:string|null;sizes:string;colour?:string}){
  const variant=product.colours.find(option=>option.name===colour);
  if(variant&&!variant.image&&product.image){
    return <div className="product-placeholder pending-variant" aria-label={`${product.name} in ${variant.name}`}>
      <span className="pending-swatch" style={{background:variant.hex}}/>
      <span>{variant.name}</span>
      <span className="placeholder-note">Photography coming soon</span>
    </div>;
  }
  const image=photo??variant?.image??product.image;
  if(image)return <Image fill sizes={sizes} src={campaignImage(image)} alt={product.name}/>;
  return <div className="product-placeholder" aria-label={`${product.name} product photography pending`}>
    <span className="placeholder-brand">FURSAH.NG</span>
    <span className="placeholder-note">Photography coming soon</span>
  </div>;
}

const homePhotos:Partial<Record<Product["category"],string>>={
  Tops:"top-detail.jpg", Abayas:"abaya-full.jpg", Dresses:"dress-full.jpg",
};

export function ProductCard({product,onProduct,carousel=false,tabIndex=0}:{product:Product;onProduct:(product:Product)=>void;carousel?:boolean;tabIndex?:number}){
  return <article className={carousel?"carousel-card":"shop-card"}>
    <button type="button" className="product-image product-open" onClick={()=>onProduct(product)} tabIndex={tabIndex} aria-label={`View ${product.name}`}>
      <ProductPhoto product={product} photo={carousel?homePhotos[product.category]:undefined} sizes={carousel?"(max-width:720px) 72vw, 26vw":"(max-width:720px) 48vw, 30vw"}/>
      <span className="view-product">View product</span>
    </button>
    <button type="button" className="product-name-row" onClick={()=>onProduct(product)} tabIndex={tabIndex}><span>{product.name}</span><span className="price">{formatPrice(product.price)}</span></button>
    <button type="button" className="product-add" onClick={()=>onProduct(product)} tabIndex={tabIndex}>Add to cart</button>
  </article>;
}

function Modal({children,onClose,label,kind}:{children:ReactNode;onClose:()=>void;label:string;kind:"product"|"cart"}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const element=dialog.current;
    if(!element)return;
    element.showModal();
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{if(element.open)element.close();document.body.style.overflow=oldOverflow;};
  },[]);
  return <dialog ref={dialog} className={kind==="cart"?"shop-dialog cart-drawer":"shop-dialog product-dialog"} aria-label={label} onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <div className="dialog-surface">
      <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">×</button>
      {children}
    </div>
  </dialog>;
}

function whatsappLink(lines:string[]){
  return "https://wa.me/2349035052468?text="+encodeURIComponent(["Hi Fursah, I’d like to enquire about these items:",...lines].join("\n"));
}
const subscribeToOrigin=()=>()=>{};
const serverOrigin=()=>process.env.NEXT_PUBLIC_SITE_URL || "";
const browserOrigin=()=>process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

function useStorefrontOrigin(){
  return useSyncExternalStore(subscribeToOrigin,browserOrigin,serverOrigin);
}

function productSummary(product:Product,item:CartItem,origin:string){
  const measures=Object.entries(item.measurements||{}).filter(([,value])=>value).map(([name,value])=>`${name}: ${value} ${item.unit||""}`).join(", ");
  const details=[product.name,item.colour,item.size&&`Size ${item.size}`,`Qty ${item.quantity}`,formatPrice(product.price*item.quantity),measures].filter(Boolean).join(" · ");
  const url=origin ? new URL(productUrl(product.id),origin).href : productUrl(product.id);
  return `${details}\n${url}`;
}

export function ProductView({product,onClose,onAdded}:{product:Product;onClose:()=>void;onAdded:()=>void}){
  const origin=useStorefrontOrigin();
  useEffect(()=>{
    try{
      const recent:unknown=JSON.parse(localStorage.getItem("fursah-recent")||"[]");
      const others=Array.isArray(recent)?recent.filter(id=>typeof id==="string"&&id!==product.id):[];
      localStorage.setItem("fursah-recent",JSON.stringify([product.id,...others].slice(0,12)));
    }catch{
      // Browsing still works when the shopper disables storage.
    }
  },[product.id]);
  const [photo,setPhoto]=useState(product.image);
  const [colour,setColour]=useState(product.colours.length===1?product.colours[0].name:"");
  const [size,setSize]=useState("");
  const [quantity,setQuantity]=useState(1);
  const [guide,setGuide]=useState(false);
  const [unit,setUnit]=useState<"in"|"cm">("in");
  const [measurements,setMeasurements]=useState<Record<string,string>>({});
  const [warning,setWarning]=useState("");
  const lengthField=product.measurements.find(name=>name==="Top length"||name==="Full length");
  const item:CartItem={productId:product.id,colour,size,quantity,measurements:Object.fromEntries(Object.entries(measurements).filter(([,v])=>v)),unit};
  function validate(){
    if(product.colours.length&&!colour){setWarning("Please select a colour.");return false;}
    if(product.sizes.length&&!size){setWarning("Please select a size.");return false;}
    setWarning("");
    return true;
  }
  function submit(event:FormEvent){
    event.preventDefault();
    if(!validate())return;
    addItem(item);
    onAdded();
  }
  return <Modal onClose={onClose} label={product.name} kind="product">
    <div className="product-view">
      <div className="product-gallery">
        <div className="gallery-main"><ProductPhoto product={product} photo={photo} colour={colour} sizes="(max-width:720px) 90vw, 48vw"/></div>
        {product.gallery.length>0&&<div className="gallery-thumbs">{product.gallery.map((image,index)=><button key={image} type="button" className={image===photo?"selected":""} aria-label={`View photograph ${index+1}`} aria-pressed={image===photo} onClick={()=>{setPhoto(image);const variant=product.colours.find(option=>option.image===image);if(variant)setColour(variant.name);else if(product.category==="Tops")setColour(product.colours[0].name);else if(product.colours.length>1)setColour("");}}><Image fill sizes="90px" src={campaignImage(image)} alt=""/></button>)}</div>}
      </div>
      <form onSubmit={submit} className="product-details">
        <p className="collection-label">{product.category}</p>
        <h2>{product.name}</h2>
        <p className="detail-price">{formatPrice(product.price)}</p>
        <p className="detail-description">{product.description}</p>
        {product.colours.length>0&&<fieldset><legend>Colour{colour?` — ${colour}`:""}</legend>
          <div className="colour-options">{product.colours.map(option=><button type="button" key={option.name} aria-pressed={option.name===colour} onClick={()=>{setColour(option.name);setWarning("");setPhoto(option.image??product.image);}} className={colour===option.name?"selected":""}><span className="swatch" style={{background:option.hex}}/>{option.name}</button>)}</div>
        </fieldset>}
        {product.sizes.length>0&&<fieldset><legend>Size</legend><div className="size-options">{product.sizes.map(option=><button type="button" key={option} aria-pressed={size===option} className={size===option?"selected":""} onClick={()=>{setSize(option);setWarning("");}}>{option}</button>)}</div>
          <button type="button" className="text-action" aria-expanded={guide} onClick={()=>setGuide(value=>!value)}>Size & measurement guide</button>
          {guide&&<div className="measurement-guide">
            <SizeChart unit={unit} size={size} onChoose={value=>{setSize(value);setWarning("");}}/>
            <p>Choose the closest size. If your measurements differ, add them below.</p>
          </div>}
          <div className="fit-fields">
            <label>Unit
              <select value={unit} onChange={event=>{
                const next=event.target.value as "in"|"cm";
                if(next===unit)return;
                setMeasurements(Object.fromEntries(Object.entries(measurements).map(([key,value])=>
                  [key,value?String(Number((Number(value)*(next==="cm"?2.54:1/2.54)).toFixed(1))):""]
                )));
                setUnit(next);
              }}><option value="in">Inches</option><option value="cm">Centimetres</option></select>
            </label>
            {lengthField&&<label>Desired length<input type="number" min=".1" step=".1" value={measurements[lengthField]||""} onChange={event=>setMeasurements({...measurements,[lengthField]:event.target.value})}/></label>}
          </div>
          <details className="custom-fit">
            <summary>Optional body measurements</summary>
            <p>For a personalised fit, enter any measurements that differ from the guide.</p>
            <div className="measurements">{product.measurements.filter(name=>name!==lengthField).map(name=><label key={name}>{name} ({unit})<input type="number" min=".1" step=".1" value={measurements[name]||""} onChange={event=>setMeasurements({...measurements,[name]:event.target.value})}/></label>)}</div>
          </details>
        </fieldset>}
        <fieldset><legend>Quantity</legend><div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={()=>setQuantity(value=>Math.max(1,value-1))} disabled={quantity<=1}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" onClick={()=>setQuantity(value=>value+1)}>+</button></div></fieldset>
        <p className="delivery-note">Standard preparation period: 5–7 working days.</p>
        {warning&&<p role="alert" className="form-warning">{warning}</p>}
        <button className="button detail-add" type="submit">Add to cart · {formatPrice(product.price*quantity)}</button>
        <a className="button button-outline" href={whatsappLink([productSummary(product,item,origin)])} target="_blank" rel="noreferrer" onClick={event=>{if(!validate())event.preventDefault();}}>Order via WhatsApp</a>
      </form>
    </div>
  </Modal>;
}

export function CartDrawer({onClose}:{onClose:()=>void}){
  const cart=useCart();
  const origin=useStorefrontOrigin();
  const rows=getCartRows(cart);
  const subtotal=rows.reduce((total,{item,product})=>total+item.quantity*product.price,0);
  const itemCount=cart.reduce((sum,item)=>sum+item.quantity,0);
  return <Modal onClose={onClose} label="Shopping cart" kind="cart">
    <div className="drawer-header"><h2>Your cart</h2><p>{itemCount} {itemCount===1?"item":"items"}</p></div>
    {rows.length===0?<div className="empty-cart"><p>Your cart is empty.</p><button className="button" type="button" onClick={onClose}>Continue shopping</button></div>:<>
      <div className="cart-items">{rows.map(({item,product})=>{
        const key=itemKey(item);
        return <article key={key} className="cart-row"><div className="cart-thumb"><ProductPhoto product={product} colour={item.colour} sizes="90px"/></div><div className="cart-row-info"><h3>{product.name}</h3><p>{[item.colour,item.size?`Size ${item.size}`:""].filter(Boolean).join(" · ")}</p>{Object.keys(item.measurements??{}).length>0&&<p>{Object.entries(item.measurements??{}).map(([name,value])=>`${name}: ${value} ${item.unit??"in"}`).join(" · ")}</p>}<p className="price">{formatPrice(product.price*item.quantity)}</p><div className="cart-row-actions"><div className="quantity-control"><button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={()=>changeQuantity(key,item.quantity-1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${product.name} quantity`} onClick={()=>changeQuantity(key,item.quantity+1)}>+</button></div><button type="button" className="text-action" onClick={()=>changeQuantity(key,0)}>Remove</button></div></div></article>;
      })}</div>
      <div className="drawer-footer"><div className="subtotal"><strong>Subtotal</strong><strong className="price">{formatPrice(subtotal)}</strong></div><p>Subtotal excludes delivery.</p><Link className="button detail-add" href="/checkout" onClick={onClose}>Proceed to checkout</Link><a className="button button-outline" href={whatsappLink([...rows.map(({item,product})=>productSummary(product,item,origin)),`Subtotal: ${formatPrice(subtotal)}`])} target="_blank" rel="noreferrer">Order via WhatsApp</a><button type="button" className="button button-outline" onClick={onClose}>Continue shopping</button></div>
    </>}
  </Modal>;
}
