import type {Metadata} from 'next';
import localFont from 'next/font/local';
import {headers} from 'next/headers';
import './globals.css';
import {readState} from '@/lib/store';
import {paymentConfigured,paymentProvider} from '@/lib/payments';
import {isDemo} from '@/lib/db';
import {brand,rankedProducts} from '@/lib/catalog';
import {publicReviews} from '@/lib/reviews';
import {StoreProvider} from '@/components/store-provider';
import {Header,Footer} from '@/components/shell';
import {ComingSoon} from '@/components/coming-soon';
import {comingSoonFor} from '@/lib/coming-soon';
import {heroVideos} from '@/lib/catalog';
// Lettering taken from the logo: a high-contrast serif for display, a clean spaced sans for text.
// Self-hosted (SIL Open Font License, Latin subset) so builds and visitors never depend on Google.
const display=localFont({src:[{path:'./fonts/cormorant-garamond.woff2',weight:'300 700',style:'normal'},{path:'./fonts/cormorant-garamond-italic.woff2',weight:'300 700',style:'italic'}],variable:'--font-display',display:'swap'});
const sans=localFont({src:'./fonts/jost.woff2',weight:'300 600',variable:'--font-sans',display:'swap'});
export const dynamic='force-dynamic';
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000'),title:{default:`${brand} — Womenswear. Your next chapter.`,template:`%s · ${brand}`},icons:{icon:[{url:'/brand/logo-transparent.png',type:'image/png'}],shortcut:'/brand/logo-transparent.png'},openGraph:{title:`${brand} — Chapter 01`,siteName:brand,description:'New looks from our first chapter, from a green Banarasi brocade corset to a painted sunflower dress.',images:[{url:'/images/corset/01.jpg',width:1334,height:2000,alt:'Emerald Grace green brocade corset'}],type:'website'},description:`Womenswear from ${brand}. Explore Chapter 01: our first looks, beginning with Emerald Grace, a structured strapless corset in green Banarasi brocade.`};
export default async function RootLayout({children}:{children:React.ReactNode}){
 // The public domain shows only the Coming soon page until launch; other addresses show the store.
 const h=await headers();
 if(comingSoonFor(h.get('host'),h.get('x-nc-path'))){const launch=(await readState()).settings.launch;return <html lang="en" className={`${display.variable} ${sans.variable}`}><body className="soon-body"><main id="main"><ComingSoon email={launch?.supportEmail} whatsapp={launch?.whatsapp} video={heroVideos['wnc-corset-01']}/></main></body></html>;}
 const state=await readState();return <html lang="en" className={`${display.variable} ${sans.variable}`}><body><a className="skip-link" href="#main">Skip to content</a><StoreProvider catalog={{products:rankedProducts(state),settings:state.settings,collections:state.collections,reviews:publicReviews(state),demo:isDemo,paymentsAvailable:paymentConfigured(),paymentProvider:paymentProvider()}}><Header/><main id="main">{children}</main><Footer/></StoreProvider></body></html>;}
