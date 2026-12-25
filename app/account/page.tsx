import { Suspense } from "react";
import Link from "next/link";
import { StorePage } from "../store-page";
import { currentCustomer } from "./store";
import { signOut } from "./actions";
import { AccountForm } from "./form";

export const metadata={title:"My account | Fursah"};

async function Account(){
  const customer=await currentCustomer();
  if(!customer)return <AccountForm/>;
  const fullName=[customer.firstName,customer.lastName].filter(Boolean).join(" ");
  return <section className="account-form">
    <h1>My account</h1>
    {fullName&&<p>{fullName}</p>}
    <p>{customer.email}</p>
    <Link className="button" href="/history">Shopping history</Link>
    <form action={signOut}><button type="submit" className="text-action">Sign out</button></form>
  </section>;
}

export default function Page(){
  return <StorePage>
    <Suspense fallback={<p role="status">Loading account…</p>}><Account/></Suspense>
  </StorePage>;
}
