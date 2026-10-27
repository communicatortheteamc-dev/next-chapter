import type {Metadata} from 'next';
import './globals.css';
import {readState} from '@/lib/store';
import {paymentConfigured} from '@/lib/payments';
import {isDemo} from '@/lib/db';
import {brand,rankedProducts} from '@/lib/catalog';
import {StoreProvider} from '@/components/store-provider';
import {Header,Footer} from '@/components/shell';
export const dynamic='force-dynamic';
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000'),title:{default:`${brand} — Corsets. Your next chapter.`,template:`%s · ${brand}`},icons:{icon:[{url:'/brand/client-logo.png',type:'image/png'}],shortcut:'/brand/client-logo.png'},openGraph:{title:'wearnextchapter — Emerald Grace',description:'A structured strapless corset in green Banarasi brocade. Discover our first release.',images:[{url:'/images/corset/portrait-close.jpg',width:1066,height:1600,alt:'Emerald Grace Structured Strapless Corset Top'}],type:'website'},description:'Womenswear, beginning with corsets. Explore the first wearnextchapter release: Emerald Grace, a structured strapless corset in green Banarasi brocade.'};
export default async function RootLayout({children}:{children:React.ReactNode}){const state=await readState();return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a><StoreProvider catalog={{products:rankedProducts(state),settings:state.settings,collections:state.collections,reviews:state.reviews.filter(r=>r.status==='Published'),demo:isDemo,paymentsAvailable:paymentConfigured()}}><Header/><main id="main">{children}</main><Footer/></StoreProvider></body></html>;}
