"use client";

import { useEffect,useRef,useState } from "react";
import { useRouter,useSearchParams } from "next/navigation";
import Link from "next/link";
import { SearchIcon } from "../product-search";
import { CartDrawer,ProductCard,ProductView } from "../shop";
import { SiteFooter,SiteHeader } from "../site-header";
import { collectionName,getShopProducts,products as catalogue,shopCategories,shopSortOptions } from "../products";
import type { Product,ShopCategory,ShopSort } from "../products";

function shopUrl(category:ShopCategory,sort:ShopSort,term:string,productId?:string){
  const params=new URLSearchParams();
  if(category!=="Shop all")params.set("category",category);
  if(sort!=="default")params.set("sort",sort);
  if(term)params.set("q",term);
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
  const query=searchParams.get("q")||"";
  const searchInput=useRef<HTMLInputElement>(null);
  const products=getShopProducts(category,sort,query);

  // Keep the field in sync with header searches and browser navigation.
  useEffect(()=>{
    if(searchInput.current && searchInput.current.value!==query)searchInput.current.value=query;
  },[query]);

  function updateQuery(value:string){
    window.history.replaceState(null,"",shopUrl(category,sort,value));
  }

  function selectProduct(product:Product){
    router.push(shopUrl(category,sort,query,product.id),{scroll:false});
  }
  function closeProduct(){
    router.replace(shopUrl(category,sort,query),{scroll:false});
  }
  return <main className="shop-page">
    <SiteHeader onCart={()=>setCartOpen(true)}/>
    <section className="shop-content">
      <div className="shop-title">
        <h1>{category==="Shop all"?(query.trim()?"Search results":"Shop all"):category==="Collections"?collectionName:category}</h1>
        <div className="shop-search-row">
          <label className="shop-search">
            <SearchIcon/>
            <input type="search" aria-label="Filter products" placeholder="Search products" ref={searchInput}
              defaultValue={query} onChange={event=>updateQuery(event.target.value)} />
          </label>
          <p role="status">{products.length} {products.length===1?"piece":"pieces"}</p>
        </div>
      </div>
      <div className="shop-toolbar">
        <nav className="shop-categories" aria-label="Product categories">
          {shopCategories.map(item=><Link key={item} href={shopUrl(item,sort,query)} scroll={false} aria-current={item===category?"page":undefined} className={item===category?"active":""}>{item}</Link>)}
        </nav>
        <label className="sort-control"><span>Sort by</span><select aria-label="Sort products" value={sort} onChange={event=>router.replace(shopUrl(category,event.target.value as ShopSort,query),{scroll:false})}>
          {shopSortOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select></label>
      </div>
      {products.length===0&&<div className="search-empty">
        <h2>No pieces found</h2>
        <p>Try another name or colour, or search across all categories.</p>
        {category!=="Shop all"&&<Link className="button" href={shopUrl("Shop all",sort,query)}>Search all categories</Link>}
        <Link className="text-action" href="/shop">Reset filters</Link>
      </div>}
      <div className="shop-grid">
        {products.map(product=><ProductCard key={product.id} product={product} onProduct={selectProduct}/>)}
      </div>
    </section>
    <SiteFooter/>
    {selected&&<ProductView key={selected.id} product={selected} onClose={closeProduct} onAdded={()=>{closeProduct();setCartOpen(true);}}/>}
    {cartOpen&&!selected&&<CartDrawer onClose={()=>setCartOpen(false)}/>}
  </main>;
}
