'use client';
import {useState} from 'react';
import {signIn,signOut} from 'next-auth/react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {BrandLogo} from './brand-logo';
import {FormMessage} from './ui';

export function StaffLogin({signedInAs}:{signedInAs:string|null}){
 const router=useRouter(),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 return <div className="staff-login">
  <div className="staff-login-card">
   <BrandLogo/>
   <span className="eyebrow">THE STUDIO — STAFF ONLY</span>
   <h1>Staff sign-in</h1>
   {signedInAs
    ?<div className="staff-login-note"><p><strong>{signedInAs}</strong> is a customer account, so it can’t open the admin. Sign out and use your staff email.</p><button className="btn" onClick={()=>signOut({callbackUrl:'/admin/login'})}>Sign out</button></div>
    :<form className="stack-form" onSubmit={async e=>{e.preventDefault();setMessage('');setBusy(true);const f=new FormData(e.currentTarget);
      try{const r=await signIn('credentials',{email:f.get('email'),password:f.get('password'),redirect:false});if(r?.error)throw Error('Email or password is incorrect.');router.refresh();}
      catch(e){setMessage((e as Error).message);setBusy(false);}}}>
     <label className="field">Staff email<input name="email" type="email" autoComplete="username" required/></label>
     <label className="field">Password<input name="password" type="password" autoComplete="current-password" required/></label>
     <button className="btn" disabled={busy}>{busy?'Signing in…':'Sign in to the admin'}</button>
     <FormMessage message={message}/>
    </form>}
   <p className="muted staff-login-foot">Shopping with us? <Link href="/account">Customer sign-in</Link></p>
  </div>
 </div>;
}
