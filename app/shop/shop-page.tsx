"use client";

import { useState } from "react";
import { useRouter,useSearchParams } from "next/navigation";
import Link from "next/link";
import { CartDrawer,ProductCard,ProductView } from "../shop";
import { SiteFooter,SiteHeader } from "../site-header";
import { collectionName,getShopProducts,products as catalogue,shopCategories,shopSortOptions } from "../products";
import type { Product,ShopCategory,ShopSort } from "../products";

function shopUrl(category:ShopCategory,sort:ShopSort,productId?:string){
  const params=new URLSearchParams();
  if(category!=="Shop all")params.set("category",category);
  if(sort!=="default")params.set("sort",sort);
  if(productId)params.set("product",productId);
  const query=params.toString();
  return query?"/shop?"+query:"/shop";
}

export default function ShopPage(){
  const searchParams=useSearchParams();
  const router=useRouter();
  const selected=catalogue.find(product=>product.id===searchParams.get("product"));
  const [cartOpen,setCartOpen]=useState(false);
  const category=shopCategories.find(value=>value===searchParams.get("category"))||"Shop all";
  const sort=shopSortOptions.find(option=>option.value===searchParams.get("sort"))?.value||"default";
  const products=getShopProducts(category,sort);
  function selectProduct(product:Product){
    router.push(shopUrl(category,sort,product.id),{scroll:false});
  }
  function closeProduct(){
    router.replace(shopUrl(category,sort),{scroll:false});
  }
  return <main className="shop-page">
    <SiteHeader shopPage onCart={()=>setCartOpen(true)}/>
    <section className="shop-content">
      <div className="shop-title">
        <h1>{category==="Shop all"?"Shop all":category==="Collections"?collectionName:category}</h1>
        <p>{products.length} {products.length===1?"piece":"pieces"}</p>
      </div>
      <div className="shop-toolbar">
        <nav className="shop-categories" aria-label="Product categories">
          {shopCategories.map(item=><Link key={item} href={shopUrl(item,sort)} scroll={false} aria-current={item===category?"page":undefined} className={item===category?"active":""}>{item}</Link>)}
        </nav>
        <label className="sort-control"><span>Sort by</span><select aria-label="Sort products" value={sort} onChange={event=>router.replace(shopUrl(category,event.target.value as ShopSort),{scroll:false})}>
          {shopSortOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select></label>
      </div>
      <div className="shop-grid">
        {products.map(product=><ProductCard key={product.id} product={product} onProduct={selectProduct}/>)}
      </div>
    </section>
    <SiteFooter/>
    {selected&&<ProductView key={selected.id} product={selected} onClose={closeProduct} onAdded={()=>{closeProduct();setCartOpen(true);}}/>}
    {cartOpen&&!selected&&<CartDrawer onClose={()=>setCartOpen(false)}/>}
  </main>;
}
