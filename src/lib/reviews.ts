import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import type {Review,State} from './types';

// Anyone may write a review; every review waits for staff moderation before it is shown.
export const reviewSchema=z.object({
 name:z.string().trim().min(2,'Please add your name.').max(60),
 productId:z.string().max(100).default(''),
 rating:z.number().int().min(1,'Please choose a star rating.').max(5),
 text:z.string().trim().min(10,'Please write at least a sentence (10 characters).').max(1000),
 website:z.string().max(0).optional(), // hidden field: only bots fill it in
});
export type ReviewInput=z.input<typeof reviewSchema>;
export const MAX_PENDING_REVIEWS=200;

// Only the fields a visitor may see; nothing private is stored on a review.
export function publicReviews(state:State):Review[]{
 return state.reviews.filter(r=>r.status==='Published').sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')).map(({id,productId,name,rating,text,status,createdAt,verified})=>({id,productId,name,rating,text,status,createdAt,verified}));
}

export function submitReview(state:State,raw:ReviewInput,user?:{id:string;name:string}|null):Review{
 const input=reviewSchema.parse(raw);
 if(input.productId&&!state.products.some(p=>p.id===input.productId&&!p.archived))throw Error('Please choose a look from the collection.');
 if(state.reviews.filter(r=>r.status==='Pending').length>=MAX_PENDING_REVIEWS)throw Error('We are catching up on reviews. Please try again in a few days.');
 const normal=(t:string)=>t.toLowerCase().replace(/\s+/g,' ').trim();
 if(state.reviews.some(r=>normal(r.text)===normal(input.text)))throw Error('This review has already been received. Thank you.');
 const product=state.products.find(p=>p.id===input.productId);
 const verified=!!(user&&product&&state.orders.some(o=>o.userId===user.id&&o.status==='Delivered'&&o.payment!=='sandbox'&&o.items.some(i=>product.variants.some(v=>v.id===i.variantId))));
 if(user&&input.productId&&state.reviews.some(r=>r.id===`${user.id}:${input.productId}`))throw Error('You have already reviewed this look.');
 const review:Review={id:user&&input.productId?`${user.id}:${input.productId}`:randomUUID(),productId:input.productId,name:input.name,rating:input.rating,text:input.text,status:'Pending',createdAt:new Date().toISOString(),verified};
 state.reviews.push(review);
 return review;
}
