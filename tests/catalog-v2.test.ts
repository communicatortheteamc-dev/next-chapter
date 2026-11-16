import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {initialState,upgradeCatalog,seedProducts,corsetImages,CATALOG_VERSION,rankedProducts,heroVideos,videoPoster} from '../src/lib/catalog';
import {launchReady,launchMissing,productDetails} from '../src/lib/launch';
import {quote,createOrder} from '../src/lib/commerce';
import type {State} from '../src/lib/types';
const address={name:'Test Customer',email:'test@example.com',phone:'9876543210',line1:'12 Example Street',city:'Bengaluru',state:'Karnataka',postcode:'560001'};
const newIds=['wnc-sunflower-01','wnc-printed-set-01','wnc-maroon-01','wnc-block-print-01','wnc-red-brocade-01','wnc-mint-tunic-01'];
// A store as it was before version 2: only the corset, with the first-release photographs.
function versionOneStore():State{
 const state=initialState();delete state.settings.catalogVersion;
 state.products=state.products.filter(p=>p.id==='wnc-corset-01');
 const corset=state.products[0];corset.images=['/images/corset/portrait-close.jpg','/images/corset/studio-back.jpg','https://merchant.example.com/extra.jpg'];delete corset.imageAlts;delete corset.sizeNote;delete corset.headline;delete corset.colour;
 corset.variants.find(v=>v.size==='M')!.stock=1;corset.price=520000;
 const order=createOrder(state,{items:[{variantId:'wnc-emerald-s',quantity:1}],address,payment:'razorpay',requestId:randomUUID()});order.items[0].image='/images/corset/portrait-close.jpg';
 return state;
}

test('a fresh store lists every look, and only the corset can be ordered',()=>{
 const state=initialState();
 assert.deepEqual(rankedProducts(state).map(p=>p.id),['wnc-corset-01',...newIds]);
 assert.equal(state.settings.catalogVersion,CATALOG_VERSION);
 assert.equal(launchReady(state.settings,state.products[0]),true);
 for(const id of newIds){const p=state.products.find(p=>p.id===id)!;assert.equal(launchReady(state.settings,p),false);assert.deepEqual(launchMissing(state.settings,p).slice(0,5),['price','sizes and stock','size measurements','included items','material and care']);}
});

test('every catalogue photograph exists in public/',()=>{
 const files=seedProducts.flatMap(p=>p.images);assert.equal(files.length,85);
 for(const src of files)assert.ok(existsSync(path.join(process.cwd(),'public',src)),src);
});

test('version 2 replaces retired corset photos, adds the new looks and keeps stock, prices and orders',()=>{
 const state=versionOneStore();
 upgradeCatalog(state);
 const corset=state.products.find(p=>p.id==='wnc-corset-01')!;
 assert.deepEqual(corset.images,[...corsetImages,'https://merchant.example.com/extra.jpg']);
 assert.equal(corset.imageAlts,undefined,'captions are only applied when the gallery is exactly the supplied photographs');
 assert.equal(corset.price,520000);assert.equal(corset.variants.find(v=>v.size==='M')!.stock,1);assert.equal(corset.headline,'Emerald Grace');
 assert.equal(state.orders[0].items[0].image,corsetImages[0]);
 assert.deepEqual(state.products.map(p=>p.id),['wnc-corset-01',...newIds]);
 assert.equal(state.settings.catalogVersion,CATALOG_VERSION);
 const once=structuredClone(state);upgradeCatalog(state);assert.deepEqual(state,once);
});

test('version 2 never re-adds or overwrites a look the owner already has',()=>{
 const state=versionOneStore();const mine=structuredClone(seedProducts[1]);mine.price=350000;mine.archived=true;state.products.push(mine);
 upgradeCatalog(state);
 const looks=state.products.filter(p=>p.id==='wnc-sunflower-01');assert.equal(looks.length,1);assert.equal(looks[0].price,350000);assert.equal(looks[0].archived,true);
});

test('a look with its own details opens for ordering only once they are complete',()=>{
 const state=initialState();const p=state.products.find(p=>p.id==='wnc-sunflower-01')!;
 Object.assign(p,{price:390000,material:'Cotton',care:'Dry clean',included:'Dress only.',variants:[{id:'sf-s',size:'S',color:'Yellow',hex:'#f1dc6b',stock:2,sku:'SF-S'},{id:'sf-m',size:'M',color:'Yellow',hex:'#f1dc6b',stock:2,sku:'SF-M'}],measurements:[{size:'S',bust:86,waist:71,length:120}]});
 assert.equal(launchReady(state.settings,p),true);
 assert.equal(productDetails(state.settings,p).care,'Dry clean','own details do not fall back to the corset settings');
 assert.equal(quote(state,[{variantId:'sf-s',quantity:1}]).subtotal,390000);
 assert.throws(()=>quote(state,[{variantId:'sf-m',quantity:1}]),/confirm measurements/);
 p.care='';assert.equal(launchReady(state.settings,p),false);
});

test('versions 3 to 5 add the later looks to a version 2 store without touching the corset gallery',()=>{
 const state=initialState();state.settings.catalogVersion=2;state.products=state.products.filter(p=>!['wnc-block-print-01','wnc-red-brocade-01','wnc-mint-tunic-01'].includes(p.id));
 const corset=state.products.find(p=>p.id==='wnc-corset-01')!;corset.images=[corsetImages[2],corsetImages[0]];
 upgradeCatalog(state);
 assert.deepEqual(corset.images,[corsetImages[2],corsetImages[0]]);
 for(const id of ['wnc-block-print-01','wnc-red-brocade-01','wnc-mint-tunic-01'])assert.equal(state.products.filter(p=>p.id===id).length,1,id);
 assert.equal(state.settings.catalogVersion,CATALOG_VERSION);
 const once=structuredClone(state);upgradeCatalog(state);assert.deepEqual(state,once);
});

test('version 5 merges the duplicate lilac corset and printed dress into their looks',()=>{
 const state=initialState();state.settings.catalogVersion=4;
 const printed=state.products.find(p=>p.id==='wnc-printed-set-01')!;printed.images=printed.images.slice(0,13);
 state.products.push({...structuredClone(printed),id:'wnc-printed-dress-01',slug:'blue-print-midi-dress',images:['/images/printed-dress/01.jpg']});
 state.products.push({...structuredClone(printed),id:'wnc-lilac-brocade-01',slug:'lilac-brocade-corset',variants:[{id:'lilac-s',size:'S',color:'Lilac',hex:'#9b8ab8',stock:1,sku:'LILAC-S'}]});
 upgradeCatalog(state);
 assert.equal(state.products.some(p=>p.id==='wnc-printed-dress-01'),false,'an unsold duplicate is removed');
 assert.equal(state.products.find(p=>p.id==='wnc-lilac-brocade-01')?.archived,true,'a duplicate with sizes is archived, not deleted');
 assert.equal(printed.images.length,20);assert.ok(printed.images.includes('/images/printed-dress/07.jpg'));
 const once=structuredClone(state);upgradeCatalog(state);assert.deepEqual(state,once);
});

test('version 6 adds the hero films without replacing one the owner chose, and the files exist',()=>{
 const state=initialState();state.settings.catalogVersion=5;
 for(const p of state.products)delete p.video;
 state.products.find(p=>p.id==='wnc-maroon-01')!.video='/videos/my-own.mp4';
 upgradeCatalog(state);
 assert.equal(state.products.find(p=>p.id==='wnc-corset-01')!.video,'/videos/corset.mp4');
 assert.equal(state.products.find(p=>p.id==='wnc-maroon-01')!.video,'/videos/my-own.mp4');
 assert.equal(state.products.filter(p=>p.video).length,4);
 for(const v of Object.values(heroVideos))for(const f of [v,videoPoster(v)])assert.ok(existsSync(path.join(process.cwd(),'public',f)),f);
});
