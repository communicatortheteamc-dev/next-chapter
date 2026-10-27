import type {Product,Settings} from './types';
export function launchMissing(settings:Settings,product?:Product):string[]{
 const l=settings.launch;if(!l)return [];
 const missing:string[]=[];
 if(!product||product.price<=0)missing.push('price');
 if(!product?.variants.length)missing.push('sizes and stock');
 if(!product?.variants.some(v=>l.measurements.some(m=>m.size===v.size&&m.bust>0&&m.waist>0&&m.length>0)))missing.push('size measurements');
 if(!l.included.trim())missing.push('included items');
 if(!l.composition.trim()||!l.care.trim())missing.push('material and care');
 if(!l.dispatch.trim()||!l.delivery.trim()||!l.shippingConfirmed)missing.push('shipping and dispatch');
 if(!l.policiesConfirmed)missing.push('approved policies');
 if(!l.supportEmail&&!l.whatsapp)missing.push('customer support contact');
 return missing;
}
export function launchReady(settings:Settings,product?:Product){return !settings.launch||(settings.launch.enabled&&launchMissing(settings,product).length===0);}
export function whatsappUrl(value:string){return 'https://wa.me/'+value.replace(/\D/g,'');}

export function canAddToBag(product?:Product){return !!product&&!product.archived&&product.price>0&&product.variants.some(v=>v.stock>0);}
