"use client";

import { useSyncExternalStore } from "react";
import { products } from "./products";

export type CartItem = {
  productId:string;
  colour:string;
  size:string;
  quantity:number;
  measurements?:Record<string,string>;
  unit?:"in"|"cm";
};

const KEY="fursah-cart-v1";
const EMPTY:CartItem[]=[];
let current=EMPTY;
let serialized="";
const listeners=new Set<()=>void>();

// Keep existing carts aligned with the corrected campaign colour names.
const previousColours:Record<string,Record<string,string>>={
  "allure-top":{Chocolate:"Brown",Red:"Wine",Coral:"Peach"},
  "zebra-print-abaya":{"Black & ivory":"Black & white"},
};

function currentColour(item:CartItem){
  const colour=previousColours[item.productId]?.[item.colour];
  return typeof colour==="string"?{...item,colour}:item;
}

function snapshot(){
  if(typeof window==="undefined")return EMPTY;
  try{
    const stored=localStorage.getItem(KEY)||"[]";
    if(stored!==serialized){
      const raw:unknown=JSON.parse(stored);
      current=Array.isArray(raw)?raw.filter((item):item is CartItem=>Boolean(item&&typeof item==="object"&&products.some(product=>product.id===item.productId)&&typeof item.colour==="string"&&typeof item.size==="string"&&Number.isInteger(item.quantity)&&item.quantity>0)).map(currentColour):EMPTY;
      serialized=stored;
    }
  }catch{
    // The in-memory cart remains available when storage is disabled.
  }
  return current;
}
function subscribe(listener:()=>void){
  listeners.add(listener);
  window.addEventListener("storage",listener);
  return()=>{listeners.delete(listener);window.removeEventListener("storage",listener);};
}
function update(items:CartItem[]){
  current=items;
  serialized=JSON.stringify(items);
  try{localStorage.setItem(KEY,serialized);}catch{}
  listeners.forEach(listener=>listener());
}
export function itemKey(item:CartItem){
  return JSON.stringify([item.productId,item.colour,item.size,item.unit||"",Object.entries(item.measurements||{}).sort()]);
}
export function addItem(item:CartItem){
  const items=snapshot();
  const key=itemKey(item);
  const exists=items.some(existing=>itemKey(existing)===key);
  update(exists?items.map(existing=>itemKey(existing)===key?{...existing,quantity:existing.quantity+item.quantity}:existing):[...items,item]);
}
export function changeQuantity(key:string,quantity:number){
  const items=snapshot();
  update(quantity<=0?items.filter(item=>itemKey(item)!==key):items.map(item=>itemKey(item)===key?{...item,quantity}:item));
}
export function useCart(){
  return useSyncExternalStore(subscribe,snapshot,()=>EMPTY);
}

export function getCartRows(cart:CartItem[]){
  return cart.flatMap(item=>{
    const product=products.find(product=>product.id===item.productId);
    return product?[{item,product}]:[];
  });
}
