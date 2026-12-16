'use client';

import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
import type {Product} from '@/lib/types';
import {money,productPath} from '@/lib/catalog';
import {posterFor} from '@/lib/media';
import type {BrandFilm as BrandFilmType} from '@/lib/home';

// Home page films. BrandFilm is the hero: the brand's landscape film, full width, as set in Admin → Home page
// (the lighter 720p file on phones, when the film has one).
// OutfitHero follows it: the looks' vertical films side by side, as chosen in Admin → Home page (a swipeable row on phones).
// Films play muted and looped only while on screen; reduced-motion visitors see the still poster.
function useReducedMotion(){
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setReduced(m.matches);f();m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
 return reduced;
}
export function BrandFilm({film}:{film:BrandFilmType}){
 const ref=useRef<HTMLVideoElement>(null),reduced=useReducedMotion(),[src,setSrc]=useState<string>();
 // Chosen after mount, so a phone never downloads the full-size file.
 useEffect(()=>{setSrc(film.mobile&&window.matchMedia('(max-width:900px)').matches?film.mobile:film.video);},[film.video,film.mobile]);
 const [onScreen,setOnScreen]=useState(true);
 useEffect(()=>{const v=ref.current;if(!v)return;const io=new IntersectionObserver(([e])=>setOnScreen(e.isIntersecting),{threshold:.2});io.observe(v);return()=>io.disconnect();},[]);
 useEffect(()=>{const v=ref.current;if(!v||!src)return;if(onScreen&&!reduced)v.play().catch(()=>{});else v.pause();},[src,onScreen,reduced]);
 return <section className="brand-hero" aria-labelledby="hero-title">
  <video ref={ref} src={reduced?undefined:src} poster={film.poster} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}/>
  <span className="brand-hero-shade" aria-hidden="true"/>
  <div className="brand-hero-copy">
   <span className="eyebrow">NEXT CHAPTER — CHAPTER 01</span>
   <h1 id="hero-title">Wear your <em>story.</em></h1>
   <Link className="btn" href="/shop">Explore the collection<ArrowUpRight size={17}/></Link>
  </div>
 </section>;
}
function Film({product:p,index,playing}:{product:Product;index:number;playing:boolean}){
 const ref=useRef<HTMLVideoElement>(null),[onScreen,setOnScreen]=useState(false);
 useEffect(()=>{const v=ref.current;if(!v)return;const io=new IntersectionObserver(([e])=>setOnScreen(e.isIntersecting),{threshold:.35});io.observe(v);return()=>io.disconnect();},[]);
 useEffect(()=>{const v=ref.current;if(!v)return;if(playing&&onScreen)v.play().catch(()=>{});else v.pause();},[playing,onScreen]);
 const label=p.headline||p.name;
 return <Link href={productPath(p)} className="film-tile" aria-label={`Look ${index+1}: ${label} — ${p.name}`}>
  <video ref={ref} src={p.video} poster={posterFor(p)} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}/>
  <span className="film-shade" aria-hidden="true"/>
  <span className="film-label" aria-hidden="true"><span className="film-index">LOOK {String(index+1).padStart(2,'0')}</span><span className="film-name">{label}</span><span className="film-meta">{p.price>0?money(p.price):'Coming soon'}<ArrowUpRight size={15}/></span></span>
 </Link>;
}

export function OutfitHero({films}:{films:Product[]}){
 const [paused,setPaused]=useState(false),reduced=useReducedMotion();
 const playing=!paused&&!reduced;
 return <section className="film-hero" aria-labelledby="films-title">
  {films.length>0&&<div className="film-row" data-count={films.length}>
   {films.map((p,i)=><Film key={p.id} product={p} index={i} playing={playing}/>)}
  </div>}
  <div className="film-band">
   <div><span className="eyebrow">CHAPTER 01 — IN MOTION</span><h2 id="films-title">See it <em>move.</em></h2></div>
   <p>{films.length>0?`${films.length} looks, in motion. Choose one to see every photograph, the details and sizing.`:'Our first chapter: looks to make your own.'}</p>
   <div className="film-actions">
    <Link className="btn" href="/shop">Explore the collection<ArrowUpRight size={17}/></Link>
    {/* Pause/play control hidden at the owner's request (November 2026). To restore it, uncomment:
    {films.length>0&&!reduced&&<button className="film-toggle icon-btn" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Play the films':'Pause the films'} aria-pressed={paused}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>} */}
   </div>
  </div>
 </section>;
}
