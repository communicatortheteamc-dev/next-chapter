import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,upgradeWearLaunch,rankedProducts} from '../src/lib/catalog';
import {initialState as oldState} from './fixtures/legacy-catalog';
import {quote,createOrder} from '../src/lib/commerce';
import {launchReady} from '../src/lib/launch';
import {randomUUID} from 'node:crypto';
const address={name:'Test Customer',email:'qa@example.com',phone:'9876543210',line1:'12 Example Street',city:'Bengaluru',state:'Karnataka',postcode:'560001'};
test('single corset release replaces the visible catalogue without changing historical data',()=>{
 const state=oldState();createOrder(state,{items:[{variantId:'v1-0-0',quantity:1}],address,payment:'sandbox',requestId:randomUUID()});
 const orders=structuredClone(state.orders),customers=structuredClone(state.customers),stock=state.products.map(p=>p.variants.map(v=>v.stock));
 upgradeWearLaunch(state);assert.deepEqual(rankedProducts(state).map(p=>p.id),['wnc-corset-01']);assert.equal(state.coupons.find(c=>c.code==='WELCOME10')?.ends,'2000-01-01');assert.deepEqual(state.orders,orders);assert.deepEqual(state.customers,customers);assert.deepEqual(state.products.slice(0,12).map(p=>p.variants.map(v=>v.stock)),stock);
 const once=structuredClone(state);upgradeWearLaunch(state);assert.deepEqual(state,once);
});
test('one top costs 4999 including 99 shipping; shipping is charged once per order',()=>{
 const state=initialState();assert.equal(launchReady(state.settings,state.products[0]),true);const q=quote(state,[{variantId:'wnc-emerald-m',quantity:1}]);assert.equal(q.subtotal,490000);assert.equal(q.shipping,9900);assert.equal(q.total,499900);assert.equal(q.tax,0);assert.equal(quote(state,[{variantId:'wnc-emerald-m',quantity:2}]).total,989900);
});
test('unconfirmed XS fit, out of stock sizes and disabled launch cannot be ordered',()=>{
 const state=initialState();assert.throws(()=>quote(state,[{variantId:'wnc-emerald-xs',quantity:1}]),/confirm measurements/);state.products[0].variants.find(v=>v.size==='M')!.stock=0;assert.throws(()=>quote(state,[{variantId:'wnc-emerald-m',quantity:1}]),/only 0 available/);state.settings.launch!.enabled=false;assert.throws(()=>quote(state,[{variantId:'wnc-emerald-s',quantity:1}]),/not open/);
});
test('stock is reserved once and COD stays disabled',()=>{
 const state=initialState(),input={items:[{variantId:'wnc-emerald-s',quantity:1}],address,payment:'razorpay' as const,requestId:randomUUID()};const order=createOrder(state,input);assert.equal(order.total,499900);assert.equal(state.products[0].variants.find(v=>v.size==='S')!.stock,2);createOrder(state,input);assert.equal(state.products[0].variants.find(v=>v.size==='S')!.stock,2);assert.throws(()=>createOrder(state,{...input,requestId:randomUUID(),payment:'cod'}),/unavailable/);
});
