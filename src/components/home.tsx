'use client';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowUpRight,ArrowRight} from 'lucide-react';
import {Photo,OutfitGrid} from './ui';
import {BrandFilm,OutfitHero} from './hero-carousel';
import {useStore} from './store-provider';
import {ReviewsSection} from './reviews';
import {corsetPath,productPath} from '@/lib/catalog';
import {homeLayout} from '@/lib/home';
const lookWords=['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const lookCount=(n:number)=>lookWords[n]||String(n);
export function Home(){
 const {products,settings}=useStore();
 const looks=products.filter(p=>!p.archived);
 const count=lookCount(looks.length);
 // Films and featured photos follow the owner's choices in Admin → Home page.
 const layout=homeLayout(products,settings.home);
 const [second,third]=layout.editorial;
 const captions=['A BRIGHTER DAY','A CLOSER LOOK'];
 return <div className="boutique-home">
 <BrandFilm film={layout.brandFilm}/>
 <OutfitHero films={layout.films}/>
 <div className="launch-line"><span>Next Chapter</span><span>CHAPTER 01 — {looks.length} LOOKS</span><ArrowUpRight size={16}/></div>
 <section className="outfit-list" id="looks" aria-labelledby="looks-title">
  <div className="outfit-list-heading"><span className="eyebrow">THE CHAPTER 01 EDIT</span><h2 id="looks-title">{count} looks.<br/><em>One new chapter.</em></h2><p>From structured brocade to painted and block-printed florals. Choose a look to see every photograph, the details and sizing.</p></div>
  <OutfitGrid products={looks}/>
  <Link className="text-link" href="/shop">View the collection<ArrowRight size={16}/></Link>
 </section>
 <section className="corset-study" id="the-piece"><div className="study-photo">{layout.studyImage&&<Photo src={layout.studyImage} alt="Emerald Grace, the green brocade corset" sizes="(max-width:700px) 88vw, 40vw"/>}<span>LOOK 01 / EMERALD GRACE</span></div><div className="study-copy"><span className="eyebrow">LOOK 01 — EMERALD GRACE</span><h2>Where our story<br/><em>begins.</em></h2><p>A shaped neckline. A pointed hem. Green Banarasi brocade, with a metallic floral finish.</p><p>Structured with boning and minimal stretch, with a side lace tie-up and centre-back zipper closure.</p><Link className="text-link" href={corsetPath}>A closer look<ArrowRight size={17}/></Link><div className="included-note"><span>THE PIECE, EXPLAINED</span><p>The corset is the piece. The skirt and jewellery are shown for styling and are not included.</p></div></div></section>
 {second&&third&&<section className="wear-editorial"><div className="wear-editorial-heading"><span className="eyebrow">DIFFERENT LOOKS. THE SAME CHAPTER.</span><h2>Make it <em>your own.</em></h2><p>Bright, easy dresses and considered separates.<br/>Start with one look. The rest is you.</p></div><div className="editorial-pair">{[second,third].map((e,i)=><figure key={i}><Link href={productPath(e.product)}><div><Photo src={e.image} alt={e.product.headline||e.product.name} sizes="(max-width:700px) 85vw, 40vw"/></div></Link><figcaption>{(e.product.headline||e.product.name).toUpperCase()} / {captions[i]}</figcaption></figure>)}</div></section>}
 {layout.group.length>0&&<section className="group-gallery" aria-labelledby="group-title"><div className="group-gallery-heading"><span className="eyebrow">TOGETHER</span><h2 id="group-title">Better <em>together.</em></h2><p>Different looks, worn together.</p></div><div className="group-masonry">{layout.group.map((src,i)=><figure key={src}><Image src={src} alt={`Next Chapter looks worn together, photograph ${i+1}`} width={1333} height={2000} sizes="(max-width:700px) 90vw, 700px"/></figure>)}</div></section>}
 <ReviewsSection/>
 <section className="launch-close"><span className="eyebrow">THIS IS WHERE WE BEGIN.</span><h2>{count} looks.<br/><em>Your next chapter.</em></h2><Link className="btn" href="/shop">Explore the collection<ArrowUpRight size={17}/></Link><Link className="text-link" href="/contact">A question about a piece?<ArrowRight size={15}/></Link></section>
 </div>;}
export function Collection(){
 const {products}=useStore();
 const looks=products.filter(p=>!p.archived);
 return <div className="collection-page"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>The collection</span></div><div className="outfit-list-heading"><span className="eyebrow">CHAPTER 01 / {looks.length} LOOKS</span><h1>The <em>collection.</em></h1><p>Every look from our first chapter. Pieces marked “Coming soon” open for ordering once their sizes and details are confirmed.</p></div><OutfitGrid products={looks}/></div>;}
