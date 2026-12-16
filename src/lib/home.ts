import type {HomeFilm,HomeSettings,Product} from './types';
import {featured,groupPhotos} from './catalog';
import {isUploaded,validImage,validVideo} from './media';
// What the home page shows, from the owner's choices in Admin → Home page. A choice that no longer
// fits (an archived look, a look without a film, a removed photo) falls back to the default.
// The film at the top of the home page. `mobile` is a lighter file for phones (the shipped film has one).
export type BrandFilm={video:string;mobile?:string;poster?:string};
export const defaultBrandFilm:Required<BrandFilm>={video:'/videos/home-film.mp4',mobile:'/videos/home-film-720.mp4',poster:'/videos/home-film-poster.jpg'};
const brandFilmFor=(f:HomeFilm|undefined):BrandFilm=>f&&validVideo(f.video)?(f.video===defaultBrandFilm.video?defaultBrandFilm:{video:f.video,poster:f.poster&&validImage(f.poster)?f.poster:undefined}):defaultBrandFilm;
export type HomeLayout={brandFilm:BrandFilm;films:Product[];studyImage:string;editorial:{product:Product;image:string}[];group:string[]};
export const MAX_GROUP_PHOTOS=24;
export const MAX_FILMS=4;
// A chosen photo is kept if it is one of the look's photos or a photo uploaded for this spot.
const usable=(src:string|undefined,within:Product[])=>!!src&&validImage(src)&&(isUploaded(src)||within.some(p=>p.images.includes(src)));
const pick=(p:Product,src:string|undefined)=>usable(src,[p])?src!:p.images[0];
export function homeLayout(products:Product[],home:HomeSettings|undefined):HomeLayout{
 const looks=products.filter(p=>!p.archived),byId=(id:string)=>looks.find(p=>p.id===id);
 const chosen=(home?.heroIds||[]).map(byId).filter((p):p is Product=>!!p&&!!p.video);
 const films=(chosen.length?[...new Set(chosen)]:looks.filter(p=>p.video)).slice(0,MAX_FILMS);
 const corset=byId('wnc-corset-01')||looks[0];
 const studyImage=usable(home?.studyImage,looks)?home!.studyImage!:corset?pick(corset,featured.corset):'';
 const defaults=[{productId:'wnc-sunflower-01',image:featured.sunflower},{productId:'wnc-maroon-01',image:featured.maroon}];
 const editorial=[0,1].map(i=>{const want=home?.editorial?.[i],d=defaults[i];
  const p=(want&&byId(want.productId))||byId(d.productId);return p?{product:p,image:pick(p,want&&want.productId===p.id?want.image:d.image)}:null;})
  .filter((x):x is {product:Product;image:string}=>!!x&&!!x.image);
 // Photographs with more than one person: the owner's list once saved (even if emptied), else the shoot's.
 const group=(home?.groupPhotos??groupPhotos).filter(src=>validImage(src)).slice(0,MAX_GROUP_PHOTOS);
 return {brandFilm:brandFilmFor(home?.brandFilm),films,studyImage,editorial,group};
}
