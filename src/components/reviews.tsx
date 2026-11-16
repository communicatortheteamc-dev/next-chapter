'use client';
import {useState} from 'react';
import {Star,BadgeCheck} from 'lucide-react';
import {api,useStore} from './store-provider';
import {FormMessage} from './ui';

const labels=['','Not for me','Could be better','Good','Very good','Love it'];
function Stars({rating,size=15}:{rating:number;size?:number}){return <span className="review-stars" aria-label={`${rating} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={size} fill={n<=rating?'currentColor':'none'} aria-hidden="true"/>)}</span>;}

// Home-page reviews: published reviews from the store, and a form anyone can use.
// New reviews are held for staff moderation (admin → Reviews) before they appear.
export function ReviewsSection(){
 const {reviews,products}=useStore();
 const [rating,setRating]=useState(0),[hover,setHover]=useState(0),[text,setText]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[showAll,setShowAll]=useState(false);
 const looks=products.filter(p=>!p.archived);
 const lookName=(id:string)=>{const p=products.find(p=>p.id===id);return p?(p.headline||p.name):'';};
 const average=reviews.length?reviews.reduce((n,r)=>n+r.rating,0)/reviews.length:0;
 const shown=showAll?reviews:reviews.slice(0,6);
 async function submit(form:HTMLFormElement){
  if(!rating){setMessage('Please choose a star rating.');return;}
  const f=new FormData(form);setBusy(true);setMessage('');
  try{const r=await api('reviews',{name:String(f.get('name')||''),productId:String(f.get('productId')||''),rating,text,website:String(f.get('website')||'')});setMessage(r.message);setSent(true);form.reset();setRating(0);setText('');}
  catch(e){setMessage((e as Error).message);}
  finally{setBusy(false);}
 }
 return <section className="reviews-section" id="reviews" aria-labelledby="reviews-title">
  <div className="reviews-heading">
   <span className="eyebrow">IN YOUR WORDS</span>
   <h2 id="reviews-title">Wear your story.<br/><em>Then tell it.</em></h2>
   {reviews.length>0
    ?<div className="reviews-summary"><span className="reviews-average">{average.toFixed(1)}</span><div><Stars rating={Math.round(average)} size={16}/><p>{reviews.length} {reviews.length===1?'review':'reviews'}</p></div></div>
    :<p>No reviews yet. Wore a Next Chapter look? Be the first to share how it felt.</p>}
  </div>
  <div className="reviews-layout">
   <div className="reviews-list">
    {reviews.length===0&&<div className="reviews-empty"><Stars rating={0} size={18}/><p>Your review could be the first one here.</p></div>}
    {shown.map(r=><article className="review-card" key={r.id}>
     <Stars rating={r.rating}/>
     <blockquote>{r.text}</blockquote>
     <footer><strong>{r.name}</strong>{lookName(r.productId)&&<span> · {lookName(r.productId)}</span>}{r.verified&&<span className="review-verified"><BadgeCheck size={13} aria-hidden="true"/>Verified purchase</span>}</footer>
    </article>)}
    {reviews.length>6&&<button className="text-link" onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer reviews':`Show all ${reviews.length} reviews`}</button>}
   </div>
   <form className="review-form stack-form" onSubmit={e=>{e.preventDefault();submit(e.currentTarget);}}>
    <h3>Write a review</h3>
    <fieldset className="star-input" onMouseLeave={()=>setHover(0)}>
     <legend>Your rating{(hover||rating)>0&&<span> — {labels[hover||rating]}</span>}</legend>
     {[1,2,3,4,5].map(n=><label key={n} onMouseEnter={()=>setHover(n)} className={n<=(hover||rating)?'on':''}><input type="radio" name="rating" value={n} checked={rating===n} onChange={()=>{setRating(n);setMessage('');}}/><Star size={26} fill={n<=(hover||rating)?'currentColor':'none'} aria-hidden="true"/><span className="sr-only">{n} {n===1?'star':'stars'}</span></label>)}
    </fieldset>
    <label className="field">Your name<input name="name" autoComplete="given-name" required minLength={2} maxLength={60}/></label>
    <label className="field"><span>Which look? <span className="muted">(optional)</span></span><select name="productId" defaultValue=""><option value="">Next Chapter in general</option>{looks.map(p=><option key={p.id} value={p.id}>{p.headline||p.name}</option>)}</select></label>
    <label className="field">Your review<textarea name="text" rows={5} required minLength={10} maxLength={1000} value={text} onChange={e=>setText(e.target.value)} placeholder="How did it fit, feel and look?"/><span className="review-count">{text.length}/1000</span></label>
    <label className="review-trap" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="btn" disabled={busy}>{busy?'Sending…':sent?'Send another review':'Submit review'}</button>
    <FormMessage message={message}/>
    <p className="muted review-note">Reviews are read by our team before they appear. Please don’t include personal contact details.</p>
   </form>
  </div>
 </section>;
}
