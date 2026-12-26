"use client";

import { useActionState, useState } from "react";
import { submitAccount } from "./actions";

export function AccountForm(){
  const [register,setRegister]=useState(false);
  const [error,action,pending]=useActionState(submitAccount,"");
  return <form className="account-form" action={action}>
    <h1>{register?"Create account":"Sign in"}</h1>
    <input type="hidden" name="mode" value={register?"register":"login"} />
    {register&&<>
      <label>First name<input name="firstName" type="text" autoComplete="given-name" required maxLength={100} /></label>
      <label>Last name<input name="lastName" type="text" autoComplete="family-name" required maxLength={100} /></label>
    </>}
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Password<input name="password" type="password" autoComplete={register?"new-password":"current-password"} minLength={6} maxLength={register?12:128} aria-describedby={register?"password-hint":undefined} required /></label>
    {register&&<p id="password-hint">Use 6–12 characters.</p>}
    {error&&<p role="alert">{error}</p>}
    <button className="button" disabled={pending}>{pending?"Please wait…":register?"Create account":"Sign in"}</button>
    <button className="text-action" type="button" onClick={()=>setRegister(!register)}>
      {register?"Already have an account? Sign in":"New to Fursah? Create account"}
    </button>
  </form>;
}
