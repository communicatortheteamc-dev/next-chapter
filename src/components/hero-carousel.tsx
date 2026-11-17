'use client';

import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
import type {Product} from '@/lib/types';
import {money,productPath,videoPoster} from '@/lib/catalog';

// Home hero: the looks' vertical films side by side (a swipeable row on phones).
// Films play muted and looped only while on screen; reduced-motion visitors see the still poster.
function Film({product:p,index,playing}:{product:Product;index:number;playing:boolean}){
 const ref=useRef<HTMLVideoElement>(null),[onScreen,setOnScreen]=useState(false);
 useEffect(()=>{const v=ref.current;if(!v)return;const io=new IntersectionObserver(([e])=>setOnScreen(e.isIntersecting),{threshold:.35});io.observe(v);return()=>io.disconnect();},[]);
 useEffect(()=>{const v=ref.current;if(!v)return;if(playing&&onScreen)v.play().catch(()=>{});else v.pause();},[playing,onScreen]);
 const label=p.headline||p.name;
 return <Link href={productPath(p)} className="film-tile" aria-label={`Look ${index+1}: ${label} — ${p.name}`}>
  <video ref={ref} src={p.video} poster={videoPoster(p.video!)} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}/>
  <span className="film-shade" aria-hidden="true"/>
  <span className="film-label" aria-hidden="true"><span className="film-index">LOOK {String(index+1).padStart(2,'0')}</span><span className="film-name">{label}</span><span className="film-meta">{p.price>0?money(p.price):'Coming soon'}<ArrowUpRight size={15}/></span></span>
 </Link>;
}

export function OutfitHero({products}:{products:Product[]}){
 const films=products.filter(p=>p.video).slice(0,4);
 const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
 useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setReduced(m.matches);f();m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
 const playing=!paused&&!reduced;
 return <section className="film-hero" aria-labelledby="hero-title">
  {films.length>0&&<div className="film-row" data-count={films.length}>
   {films.map((p,i)=><Film key={p.id} product={p} index={i} playing={playing}/>)}
  </div>}
  <div className="film-band">
   <div><span className="eyebrow">NEXT CHAPTER — CHAPTER 01</span><h1 id="hero-title">Wear your <em>story.</em></h1></div>
   <p>{films.length>0?`${films.length} looks, in motion. Choose one to see every photograph, the details and sizing.`:'Our first chapter: looks to make your own.'}</p>
   <div className="film-actions">
    <Link className="btn" href="/shop">Explore the collection<ArrowUpRight size={17}/></Link>
    {/* Pause/play control hidden at the owner's request (November 2026). To restore it, uncomment:
    {films.length>0&&!reduced&&<button className="film-toggle icon-btn" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Play the films':'Pause the films'} aria-pressed={paused}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>} */}
   </div>
  </div>
 </section>;
}
