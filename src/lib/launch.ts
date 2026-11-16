import type {Measurement,Product,Settings} from './types';
// Product-level purchase details take precedence. The store-wide launch details are the
// fallback, so the first release (the corset) keeps using the owner's existing settings.
export function productDetails(settings:Settings,product?:Product){
 const l=settings.launch;
 // A product either carries its own details (included is set) or uses the launch settings.
 const own=product?.included!==undefined;
 const measurements:Measurement[]=own?product?.measurements||[]:l?.measurements||[];
 return {
  included:((own?product?.included:l?.included)||'').trim(),
  composition:((own?product?.material:l?.composition)||'').trim(),
  care:((own?product?.care:l?.care)||'').trim(),
  measurements,
  sizeNote:product?.sizeNote??'',
  headline:product?.headline||product?.name||'',
  colour:product?.colour||product?.variants[0]?.color||'',
 };
}
export function sizeConfirmed(settings:Settings,product:Product|undefined,size:string){return !settings.launch||productDetails(settings,product).measurements.some(m=>m.size===size&&m.bust>0&&m.waist>0&&m.length>0);}
export function launchMissing(settings:Settings,product?:Product):string[]{
 const l=settings.launch;if(!l)return [];
 const d=productDetails(settings,product);
 const missing:string[]=[];
 if(!product||product.price<=0)missing.push('price');
 if(!product?.variants.length)missing.push('sizes and stock');
 if(!product?.variants.some(v=>sizeConfirmed(settings,product,v.size)))missing.push('size measurements');
 if(!d.included)missing.push('included items');
 if(!d.composition||!d.care)missing.push('material and care');
 if(!l.dispatch.trim()||!l.delivery.trim()||!l.shippingConfirmed)missing.push('shipping and dispatch');
 if(!l.policiesConfirmed)missing.push('approved policies');
 if(!l.supportEmail&&!l.whatsapp)missing.push('customer support contact');
 return missing;
}
export function launchReady(settings:Settings,product?:Product){return !settings.launch||(settings.launch.enabled&&launchMissing(settings,product).length===0);}
export function whatsappUrl(value:string){return 'https://wa.me/'+value.replace(/\D/g,'');}

export function canAddToBag(product?:Product){return !!product&&!product.archived&&product.price>0&&product.variants.some(v=>v.stock>0);}
