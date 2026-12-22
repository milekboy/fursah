import type { Metadata } from "next";
import { Suspense } from "react";
import ShopPage from "./shop-page";

export const metadata:Metadata={
  title:"Shop | Fursah",
  description:"Shop Fursah’s scarves, abayas, tops, accessories and dresses.",
};

export default function Page(){
  return <Suspense fallback={<main className="shop-content"><h1>Shop all</h1></main>}><ShopPage/></Suspense>;
}
