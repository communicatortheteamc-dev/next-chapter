import Image from 'next/image';
import {brand} from '@/lib/catalog';
export function BrandLogo({mark=false}:{mark?:boolean}){return <span className={mark?'client-brand client-brand--mark':'client-brand'}><Image src="/brand/logo-transparent.png" alt={mark?'Next Chapter — Wear your story':''} width={72} height={72}/>{!mark&&<span className="wnc-wordmark" aria-label={brand}>Next Chapter<small aria-hidden="true">Wear your story</small></span>}</span>;}
