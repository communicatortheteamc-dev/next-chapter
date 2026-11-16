import type {Product,State} from './types';
// The identity is intentionally fixed so an older hosting variable cannot revive the menswear name.
// The brand is Next Chapter; wearnextchapter.com is only the website's address.
export const brand='Next Chapter';
export const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:n%100===0?0:2,maximumFractionDigits:2}).format(n/100);
export const corsetPath='/products/the-green-corset';
export const CATALOG_VERSION=6;
// Hero films from the November 2026 video shoot (public/videos/, see README there).
export const heroVideos:Record<string,string>={'wnc-corset-01':'/videos/corset.mp4','wnc-printed-set-01':'/videos/printed-set.mp4','wnc-sunflower-01':'/videos/sunflower.mp4','wnc-maroon-01':'/videos/maroon.mp4'};
export const videoPoster=(video:string)=>video.replace(/\.mp4$/,'-poster.jpg');
const gallery=(dir:string,count:number)=>Array.from({length:count},(_,i)=>`/images/${dir}/${String(i+1).padStart(2,'0')}.jpg`);
// Photographs supplied in the brand's November 2026 shoot (see public/images/*/README.md).
export const corsetImages=gallery('corset',13);
const printedImages=[...gallery('printed-set',13),...gallery('printed-dress',7)];
export const corsetImageAlts=['Emerald Grace corset with a champagne skirt, three-quarter portrait on a cobbled street', 'Leaning against a red door, side view', 'Side view showing the shaped neckline', 'Full look on a cobbled lane', 'Full look, angled front view', 'Full look against a red garage door', 'In shade beside a red door', 'Front view against a red door', 'Close portrait showing the neckline', 'Side view of the boned bodice and brocade', 'Close view of the brocade and pointed hem', 'Walking past a red garage door', 'Studio photograph: the green corset (right) with a red brocade top (left)'];
const corsetSizeNote='These are body bust and waist measurements. Top length is a garment measurement: 20 inches (50.8 cm).';
export const campaign=corsetImages[0];
export const editorial=corsetImages[3];
// Pieces added after the first release carry their own purchase details. Price, sizes,
// fabric, care and what is included are not yet confirmed, so ordering stays closed until
// the owner enters them in the workspace.
const pending={price:0,taxRate:0,variants:[],included:'',care:'',measurements:[],material:'',fit:'To be confirmed',archived:false,collection:'Chapter 01',createdAt:'2026-11-13T00:00:00.000Z'};
export const seedProducts:Product[]=[
 {id:'wnc-corset-01',slug:'the-green-corset',name:'Emerald Grace Structured Strapless Corset Top',headline:'Emerald Grace',colour:'Green / metallic floral',category:'Corsets',price:490000,taxRate:0,fit:'Structured, minimal stretch',material:'Green Banarasi brocade',description:'A strapless, structured corset top in green Banarasi brocade. Designed with minimal stretch, boning details, a side lace tie-up and a centre-back zipper closure. Top length: 20 inches (50.8 cm).',images:corsetImages,imageAlts:corsetImageAlts,sizeNote:corsetSizeNote,variants:['XS','S','M','L','XL','XXL'].map(size=>({id:'wnc-emerald-'+size.toLowerCase(),size,color:'Emerald green',hex:'#254d3c',stock:3,sku:'WNC-EMERALD-'+size})),createdAt:'2026-10-27T00:00:00.000Z',archived:false,collection:'Chapter 01'},
 {...pending,id:'wnc-sunflower-01',slug:'sunflower-dress',name:'Sunflower Painted Midi Dress',headline:'Sunflower',colour:'Butter yellow',category:'Dresses',description:'A sleeveless butter-yellow midi dress with a painted sunflower motif and a full, flared skirt.',images:gallery('sunflower',17)},
 {...pending,id:'wnc-printed-set-01',slug:'printed-top-and-skirt',name:'Printed Tie Top & Skirt',headline:'Ink & Earth',colour:'Blue-white print',category:'Sets',description:'A sleeveless blue-and-white printed top with a tie detail, shown two ways: with a dark brown flared midi skirt, and with a full skirt in the matching print.',images:printedImages},
 {...pending,id:'wnc-maroon-01',slug:'maroon-embroidered-top',name:'Maroon Embroidered Tie-Belt Top',headline:'Maroon Bloom',colour:'Maroon / floral embroidery',category:'Tops',description:'A sleeveless maroon top with yellow and green floral embroidery and a long tie belt, shown with blue floral trousers.',images:gallery('maroon',19)},
 {...pending,id:'wnc-block-print-01',slug:'block-print-dress',name:'Block-Print Tiered Midi Dress',headline:'Midnight Print',colour:'Black / red and blue block print',category:'Dresses',description:'A sleeveless black midi dress with a red-and-blue floral block print, a printed border and a layered hem with eyelet detailing.',images:gallery('block-print',4),createdAt:'2026-11-14T00:00:00.000Z'},
 {...pending,id:'wnc-red-brocade-01',slug:'red-brocade-corset',name:'Brocade Tie-Strap Corset Top',headline:'Ruby Brocade',colour:'Red or lilac brocade',category:'Corsets',description:'A brocade corset top with a metallic floral weave, a square neckline and a pointed hem. Shown in red, with tie shoulder straps and a lace-up back; the lilac colour appears in the group photograph.',images:gallery('red-brocade',8),createdAt:'2026-11-14T00:00:00.000Z'},
 {...pending,id:'wnc-mint-tunic-01',slug:'mint-tie-side-tunic',name:'Mint Tie-Side Tunic',headline:'Mint Tunic',colour:'Pale mint',category:'Tops',description:'A sleeveless pale mint tunic with a soft sheen, a seamed bodice and a side slit with a drawstring tie, shown with jeans.',images:gallery('mint-tunic',4),createdAt:'2026-11-14T00:00:00.000Z'},
];
// The printed look was photographed in two stylings; both galleries belong to the one product.
export const productPath=(p:Pick<Product,'slug'>)=>`/products/${p.slug}`;
export function initialState():State{const state:State={products:structuredClone(seedProducts).map(p=>heroVideos[p.id]?{...p,video:heroVideos[p.id]}:p),orders:[],customers:[],tickets:[],coupons:[],collections:[],reviews:[],settings:{announcement:'Introducing Chapter 01 — Emerald Grace',freeShipping:0,shippingFee:9900,returnDays:0,cod:false,codPostcodes:[],bannerTitle:'A new shape.\nA first chapter.',bannerText:'Corsets for a wardrobe that feels like you. Introducing our first piece: green, floral, and finished with a lace-up back.',faqs:[{q:'What is included?',a:'The corset top only. Trousers, jewellery and other styling accessories are not included.'},{q:'How do I choose my size?',a:'Use the body measurements in the product size guide. The top is 20 inches long. XS measurements are awaiting confirmation; contact us for help choosing that size.'},{q:'Can I order without an account?',a:'Yes. Guest checkout is available when ordering opens.'}],policies:{shipping:'Orders are dispatched within 5 days. For one corset, the displayed ₹4,999 includes ₹4,900 for the top and ₹99 standard shipping. Shipping is charged once per order. Delivery timing depends on your postcode and carrier; the estimate and tracking details will be shared after dispatch. Cash on delivery is not available.',returns:'We do not accept returns for change of mind. Please check the size chart and product details before purchasing. For a damaged, defective or incorrect item, contact nextchapterwear2026@gmail.com or WhatsApp +91 95421 38373 with your order reference and photographs so we can help. For exchange enquiries, please contact us before ordering.',privacy:'Account details are used for sign-in. Order information is used to process orders and provide support. Enquiry details are stored for customer service. Payment details are handled by the payment provider when enabled. Marketing consent is separate. For privacy questions or requests to access, correct or delete your details, email nextchapterwear2026@gmail.com.',terms:'Emerald Grace is sold as a corset top only. Payment is required online; cash on delivery is not available. For one top, ₹4,999 includes the ₹4,900 item price and ₹99 standard shipping. Orders dispatch within 5 days. Please review size, shipping and return information before purchasing. Photographs show the corset styled with trousers and jewellery; these are not included.'},launch:{enabled:true,included:'Corset top only. Trousers, jewellery and accessories are not included.',composition:'Green Banarasi brocade, structured with boning and minimal stretch.',care:'Hand wash only or dry clean.',dispatch:'Dispatch within 5 days.',delivery:'Delivery timing depends on your postcode and carrier. Your delivery estimate and tracking details will be shared after dispatch.',supportEmail:'nextchapterwear2026@gmail.com',whatsapp:'+919542138373',measurements:[['S',34,28],['M',36,30],['L',38,32],['XL',40,34],['XXL',42,36]].map(([size,bust,waist])=>({size:String(size),bust:Number(bust)*2.54,waist:Number(waist)*2.54,length:50.8})),measurementType:'body',shippingIncludedInDisplay:true,shippingConfirmed:true,policiesConfirmed:true}},audit:[],inventory:[],webhookIds:[],subscribers:[]};state.settings.catalogVersion=CATALOG_VERSION;return state;}
export function rankedProducts(state:State){return state.products.filter(p=>!p.archived).map(p=>({...p,sold:state.orders.filter(o=>o.payment!=='sandbox'&&['Paid','Processing','Shipped','Delivered'].includes(o.status)).reduce((n,o)=>n+o.items.filter(i=>p.variants.some(v=>v.id===i.variantId)).reduce((q,i)=>q+i.quantity,0),0)}));}
// Versioned, non-destructive transition: retain old products for historical orders and staff records.
export function upgradeWearLaunch(state:State):State{
 if(state.settings.launch)return state;
 for(const p of state.products){if(p.id!=='wnc-corset-01')p.archived=true;}
 if(!state.products.some(p=>p.id==='wnc-corset-01'))state.products.push(structuredClone(seedProducts[0]));
 for(const c of state.coupons){if(c.id==='welcome'&&c.code==='WELCOME10')c.ends='2000-01-01';}
 const {catalogVersion,...fresh}=initialState().settings;void catalogVersion;state.settings={...state.settings,...fresh};state.collections=[];
 return state;
}
// The first-release corset photographs that were replaced by the November 2026 shoot.
const retiredCorsetImages=new Set(['portrait-angle','portrait-back','portrait-close','portrait-detail','portrait-front','portrait-full','portrait-standing','studio-back','studio-seated','studio-side','studio-smile'].map(n=>`/images/corset/${n}.jpg`));
// The catalogue version in which each later look was introduced.
const introducedIn:Record<string,number>={'wnc-sunflower-01':2,'wnc-printed-set-01':2,'wnc-maroon-01':2,'wnc-block-print-01':3,'wnc-red-brocade-01':4,'wnc-mint-tunic-01':4};
// Duplicates merged in version 5: the lilac corset is a colour of the brocade corset, and the
// blue-print dress photographs are a second styling of the printed look.
const mergedAway=['wnc-lilac-brocade-01','wnc-printed-dress-01'];
// Each version's steps run once. Version 2: new corset photography and three further looks.
// Version 3: the block-print dress. Version 4: brocade corset and mint tunic. Version 5: merge duplicates. Stock, prices, orders and owner edits are left alone,
// apart from replacing retired photo paths in version 2.
export function upgradeCatalog(state:State):State{
 upgradeWearLaunch(state);
 const from=state.settings.catalogVersion||1;
 if(from>=CATALOG_VERSION)return state;
 if(from<2){const corset=state.products.find(p=>p.id==='wnc-corset-01');
 if(corset){const kept=corset.images.filter(src=>!retiredCorsetImages.has(src)&&!corsetImages.includes(src));corset.images=[...corsetImages,...kept];if(!kept.length)corset.imageAlts=corsetImageAlts;corset.sizeNote??=corsetSizeNote;corset.headline??='Emerald Grace';corset.colour??='Green / metallic floral';}
 for(const order of state.orders)for(const item of order.items)if(retiredCorsetImages.has(item.image))item.image=corsetImages[0];}
 for(const seed of seedProducts)if((introducedIn[seed.id]||0)>from&&!state.products.some(p=>p.id===seed.id))state.products.push(structuredClone(seed));
 if(from<5){
  for(const id of mergedAway){const p=state.products.find(p=>p.id===id);if(!p)continue;const ordered=state.orders.some(o=>o.items.some(i=>p.variants.some(v=>v.id===i.variantId)));if(ordered||p.variants.length)p.archived=true;else state.products=state.products.filter(x=>x.id!==id);}
  const printed=state.products.find(p=>p.id==='wnc-printed-set-01');if(printed)for(const src of printedImages)if(!printed.images.includes(src))printed.images.push(src);
 }
 // Version 6: hero films. A film the owner already set is kept.
 if(from<6)for(const p of state.products)if(heroVideos[p.id]&&!p.video)p.video=heroVideos[p.id];
 state.settings.catalogVersion=CATALOG_VERSION;
 return state;
}
