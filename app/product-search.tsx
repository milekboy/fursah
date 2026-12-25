"use client";

import Form from "next/form";
import Link from "next/link";
import { useRef, useState } from "react";
import { formatPrice, getShopProducts, productUrl } from "./products";

export function SearchIcon() {
  return <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor"
    fill="none" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="7.25"/>
    <path d="m16 16 5 5"/>
  </svg>;
}

export function ProductSearch({closeMenu}:{closeMenu:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState("");
  const term = query.trim();
  const results = term ? getShopProducts("Shop all","default",term) : [];

  function openSearch(){
    closeMenu();
    dialog.current?.showModal();
    input.current?.focus();
  }
  function closeSearch(){
    dialog.current?.close();
    setQuery("");
  }

  return <>
    <button className="search-toggle" type="button" aria-label="Search products" aria-haspopup="dialog" onClick={openSearch}>
      <SearchIcon />
    </button>
    <dialog ref={dialog} className="search-panel" aria-labelledby="search-title"
      onClose={()=>setQuery("")} onClick={event=>{if(event.target===event.currentTarget)closeSearch();}}>
      <div className="search-panel-body">
        <div className="search-heading">
          <h2 id="search-title">Search</h2>
          <button aria-label="Close search" type="button" onClick={closeSearch}>×</button>
        </div>
        <Form action="/shop" role="search" onSubmit={closeSearch}>
          <input ref={input} type="search" name="q" aria-label="Search the catalogue"
            placeholder="Name, colour or collection" autoComplete="off"
            value={query} onChange={event=>setQuery(event.target.value)}/>
          <button type="submit" className="button" disabled={!term}>Search</button>
        </Form>
        <div role="status" className="search-status">
          {term && (results.length ? `${results.length} ${results.length===1?"match":"matches"}` : "No matches. Try a different name or colour.")}
        </div>
        {results.slice(0,4).map(product=>
          <Link key={product.id} className="search-match" href={productUrl(product.id)} onClick={closeSearch}>
            <span>{product.name}</span><span className="price">{formatPrice(product.price)}</span>
          </Link>
        )}
        {results.length>4&&<Link className="text-action" href={"/shop?q="+encodeURIComponent(term)} onClick={closeSearch}>
          View all {results.length} results
        </Link>}
      </div>
    </dialog>
  </>;
}
