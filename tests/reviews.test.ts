import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {initialState} from '../src/lib/catalog';
import {createOrder} from '../src/lib/commerce';
import {submitReview,publicReviews,MAX_PENDING_REVIEWS} from '../src/lib/reviews';
const address={name:'Test Customer',email:'test@example.com',phone:'9876543210',line1:'12 Example Street',city:'Bengaluru',state:'Karnataka',postcode:'560001'};
const valid={name:'Asha',productId:'wnc-corset-01',rating:5,text:'Beautiful fabric and a lovely fit.'};

test('anyone can write a review, and it waits for moderation before it is public',()=>{
 const state=initialState();
 const r=submitReview(state,valid,null);
 assert.equal(r.status,'Pending');assert.equal(r.verified,false);assert.ok(r.createdAt);
 assert.deepEqual(publicReviews(state),[]);
 r.status='Published';
 assert.deepEqual(publicReviews(state).map(x=>x.id),[r.id]);
});

test('a general brand review needs no look, but an unknown look is refused',()=>{
 const state=initialState();
 assert.equal(submitReview(state,{...valid,productId:''},null).productId,'');
 assert.throws(()=>submitReview(state,{...valid,productId:'not-a-look',text:'Another honest review here.'},null),/choose a look/);
});

test('reviews are validated: rating, length, and the hidden bot field',()=>{
 const state=initialState();
 assert.throws(()=>submitReview(state,{...valid,rating:0},null));
 assert.throws(()=>submitReview(state,{...valid,rating:6},null));
 assert.throws(()=>submitReview(state,{...valid,text:'Too short'},null));
 assert.throws(()=>submitReview(state,{...valid,text:'x'.repeat(1001)},null));
 assert.throws(()=>submitReview(state,{...valid,name:'A'},null));
 assert.throws(()=>submitReview(state,{...valid,website:'http://spam.example'},null));
 assert.equal(state.reviews.length,0);
});

test('duplicate reviews and a full moderation queue are refused',()=>{
 const state=initialState();
 submitReview(state,valid,null);
 assert.throws(()=>submitReview(state,{...valid,text:'  BEAUTIFUL fabric and a   lovely fit. '},null),/already been received/);
 for(let i=state.reviews.length;i<MAX_PENDING_REVIEWS;i++)state.reviews.push({id:`p${i}`,productId:'',name:'x',rating:4,text:`pending ${i}`,status:'Pending'});
 assert.throws(()=>submitReview(state,{...valid,text:'A new and different review.'},null),/catching up/);
});

test('only a delivered, paid order of that look earns the verified badge',()=>{
 const state=initialState(),user={id:'u1',name:'Asha'};
 const order=createOrder(state,{items:[{variantId:'wnc-emerald-m',quantity:1}],address,payment:'razorpay',requestId:randomUUID()},user.id);
 assert.equal(submitReview(state,valid,user).verified,false,'not yet delivered');
 order.status='Delivered';
 state.reviews=[];
 assert.equal(submitReview(state,valid,user).verified,true);
 assert.throws(()=>submitReview(state,{...valid,text:'Writing a second review now.'},user),/already reviewed/);
});

test('public reviews are newest first and carry only display fields',()=>{
 const state=initialState();
 state.reviews.push({id:'old',productId:'',name:'A',rating:4,text:'Older review text.',status:'Published',createdAt:'2026-11-01T00:00:00.000Z'},{id:'new',productId:'',name:'B',rating:5,text:'Newer review text.',status:'Published',createdAt:'2026-11-10T00:00:00.000Z'},{id:'hidden',productId:'',name:'C',rating:1,text:'Rejected review text.',status:'Rejected'});
 const shown=publicReviews(state);
 assert.deepEqual(shown.map(r=>r.id),['new','old']);
 assert.deepEqual(Object.keys(shown[0]).sort(),['createdAt','id','name','productId','rating','status','text','verified']);
});
