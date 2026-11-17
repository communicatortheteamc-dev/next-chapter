'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {ArrowRight,Mail,MessageCircle} from 'lucide-react';

// Shown on the public domain until launch (see src/lib/coming-soon.ts).
export function ComingSoon({email,whatsapp,video}:{email?:string;whatsapp?:string;video?:string}){
 const film=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)film.current?.pause();},[]);
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
 async function submit(form:HTMLFormElement){
  const f=new FormData(form);setBusy(true);setMessage('');
  try{const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:String(f.get('email')||''),consent:f.get('consent')==='on'})});
   if(!r.ok)throw new Error('Please check your email address and tick the box.');
   setDone(true);form.reset();}
  catch(e){setMessage((e as Error).message);}
  finally{setBusy(false);}
 }
 return <div className="soon">
  <div className="soon-copy">
   <Image className="soon-logo" src="/brand/logo-transparent.png" alt="Next Chapter — Wear your story" width={132} height={132} priority/>
   <span className="eyebrow">NEXT CHAPTER — CHAPTER 01</span>
   <h1>Coming <em>soon.</em></h1>
   <p>Womenswear for the story you’re writing. Our first collection is almost here.</p>
   {done
    ?<p className="soon-done" role="status">Thank you. We’ll let you know when we open.</p>
    :<form className="soon-form" onSubmit={e=>{e.preventDefault();submit(e.currentTarget);}}>
     <label className="sr-only" htmlFor="soon-email">Email address</label>
     <div className="soon-field"><input id="soon-email" name="email" type="email" required autoComplete="email" placeholder="Your email address"/><button className="btn" disabled={busy}>{busy?'Sending…':'Notify me'}<ArrowRight size={16}/></button></div>
     <label className="soon-consent"><input type="checkbox" name="consent" required/>Email me when Next Chapter opens.</label>
     {message&&<p className="soon-error" role="alert">{message}</p>}
    </form>}
   {(email||whatsapp)&&<div className="soon-contact">
    {email&&<a href={`mailto:${email}`}><Mail size={15} aria-hidden="true"/>{email}</a>}
    {whatsapp&&<a href={`https://wa.me/${whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle size={15} aria-hidden="true"/>WhatsApp</a>}
   </div>}
  </div>
  {video&&<div className="soon-film" aria-hidden="true"><video ref={film} src={video} poster={video.replace(/\.mp4$/,'-poster.jpg')} autoPlay muted loop playsInline preload="metadata"/></div>}
 </div>;
}
