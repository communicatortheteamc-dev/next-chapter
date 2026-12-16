'use client';
import {useState,useRef} from 'react';
import {upload} from '@vercel/blob/client';
import {ArrowLeft,ArrowRight,Star,Trash2,Upload,Film,ImagePlus} from 'lucide-react';
import {FormMessage} from './ui';
import {imageTypes,videoTypes,MAX_IMAGE_BYTES,MAX_VIDEO_BYTES,uploadPath,posterFor} from '@/lib/media';
import {MAX_FILMS,MAX_GROUP_PHOTOS,defaultBrandFilm,homeLayout} from '@/lib/home';
import type {HomeFilm,HomeSettings,Product} from '@/lib/types';

// Files go from the browser straight to Vercel Blob; /api/admin/blob only hands staff a short-lived token.
async function send(file:File,kind:'images'|'videos',progress:(pct:number)=>void){
 const types=kind==='images'?imageTypes:videoTypes,max=kind==='images'?MAX_IMAGE_BYTES:MAX_VIDEO_BYTES;
 if(!types.includes(file.type))throw Error(kind==='images'?`${file.name}: use a JPG, PNG or WebP photo.`:`${file.name}: use an MP4, WebM or MOV film.`);
 if(file.size>max)throw Error(`${file.name} is larger than ${Math.round(max/1024/1024)} MB.`);
 try{const blob=await upload(uploadPath(kind,file.name),file,{access:'public',handleUploadUrl:'/api/admin/blob',contentType:file.type,onUploadProgress:e=>progress(Math.round(e.percentage))});
  return blob.url;}
 catch(e){if(/client token/i.test((e as Error).message))throw Error('Uploads could not start. Make sure a Vercel Blob store is connected to this project and you are signed in as the owner or a manager.');throw e;}
}

function useUploader(kind:'images'|'videos'){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 async function run(files:File[],done:(urls:string[])=>void){
  if(!files.length)return;setBusy(true);setStatus('');const urls:string[]=[];
  try{for(const [i,f] of files.entries()){urls.push(await send(f,kind,pct=>setStatus(`Uploading ${files.length>1?`${i+1} of ${files.length} `:''}— ${pct}%`)));}
   setStatus(`${urls.length} ${kind==='images'?(urls.length===1?'photo':'photos'):'film'} uploaded. Remember to save.`);}
  catch(e){setStatus((e as Error).message);}
  finally{if(urls.length)done(urls);setBusy(false);}
 }
 return {status,busy,run};
}

function FilePick({label,accept,multiple,disabled,onFiles,icon}:{label:string;accept:string;multiple?:boolean;disabled?:boolean;onFiles:(f:File[])=>void;icon:React.ReactNode}){
 const ref=useRef<HTMLInputElement>(null);
 return <><button type="button" className="btn btn-secondary media-pick" disabled={disabled} onClick={()=>ref.current?.click()}>{icon}{label}</button>
  <input ref={ref} type="file" hidden accept={accept} multiple={multiple} onChange={e=>{onFiles([...(e.target.files||[])]);e.target.value='';}}/></>;
}

// A look's photographs: upload, reorder, choose the cover (first photo) and remove.
export function PhotoManager({images,onChange,title='Photos',hint='The first photo is the cover on the collection and home page; the second shows on hover.',cover=true}:{images:string[];onChange:(next:string[])=>void;title?:string;hint?:string;cover?:boolean}){
 const {status,busy,run}=useUploader('images');
 const move=(i:number,to:number)=>{if(to<0||to>=images.length)return;const n=[...images];const [x]=n.splice(i,1);n.splice(to,0,x);onChange(n);};
 return <div className="media-block">
  <div className="media-head"><strong>{title}</strong><span className="muted">{hint}</span></div>
  {images.length===0&&<p className="muted">No photos yet. Upload at least one.</p>}
  <div className="media-grid">{images.map((src,i)=><figure key={src} className={cover&&i===0?'media-item is-cover':'media-item'}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={src} alt={`Photo ${i+1}`} loading="lazy"/>
   <figcaption>{cover&&i===0?<span className="media-badge">Cover</span>:<span className="media-num">{i+1}</span>}
    <span className="media-actions">
     {i>0&&<button type="button" aria-label="Move earlier" onClick={()=>move(i,i-1)}><ArrowLeft size={14}/></button>}
     <button type="button" aria-label="Move later" disabled={i===images.length-1} onClick={()=>move(i,i+1)}><ArrowRight size={14}/></button>
     {cover&&i>0&&<button type="button" aria-label="Make cover" onClick={()=>move(i,0)}><Star size={14}/></button>}
     <button type="button" aria-label="Remove photo" onClick={()=>{if(confirm(cover?'Remove this photo from the look?':'Remove this photo?'))onChange(images.filter((_,j)=>j!==i));}}><Trash2 size={14}/></button>
    </span></figcaption>
  </figure>)}</div>
  <FilePick label={busy?'Uploading…':'Upload photos'} accept={imageTypes.join(',')} multiple disabled={busy} icon={<ImagePlus size={16}/>} onFiles={f=>run(f,urls=>onChange([...images,...urls]))}/>
  <FormMessage message={status}/>
 </div>;
}

// A look's film (plays in the home hero when chosen there) and an optional still shown before it plays.
// `landscape`: the home page film (16:9) rather than a look's vertical film. `reset`: offered instead of removing it.
export function FilmManager({video,poster,onChange,title='Film',hint='A vertical phone video (9:16) works best. Short clips, under 60 seconds, load fastest.',landscape=false,stills=true,reset}:{video?:string;poster?:string;onChange:(v:{video?:string;videoPoster?:string})=>void;title?:string;hint?:string;landscape?:boolean;stills?:boolean;reset?:{label:string;confirm:string;run:()=>void}}){
 const film=useUploader('videos'),still=useUploader('images');
 const shownPoster=posterFor({video,videoPoster:poster});
 return <div className="media-block">
  <div className="media-head"><strong>{title}</strong><span className="muted">{hint}</span></div>
  {video?<div className={landscape?'media-film media-film--wide':'media-film'}><video src={video} poster={shownPoster} controls muted playsInline preload="metadata"/>
   <div className="media-film-actions">
    <FilePick label={film.busy?'Uploading…':'Replace film'} accept={videoTypes.join(',')} disabled={film.busy} icon={<Upload size={16}/>} onFiles={f=>film.run(f.slice(0,1),([url])=>onChange({video:url,videoPoster:undefined}))}/>
    {stills&&<FilePick label={still.busy?'Uploading…':(poster?'Replace still':'Add a still (optional)')} accept={imageTypes.join(',')} disabled={still.busy} icon={<ImagePlus size={16}/>} onFiles={f=>still.run(f.slice(0,1),([url])=>onChange({video,videoPoster:url}))}/>}
    {reset?(reset.label&&<button type="button" className="text-link" onClick={()=>{if(confirm(reset.confirm))reset.run();}}><Trash2 size={14}/>{reset.label}</button>)
     :<button type="button" className="text-link" onClick={()=>{if(confirm('Remove the film from this look? It will also leave the home page films.'))onChange({video:undefined,videoPoster:undefined});}}><Trash2 size={14}/>Remove film</button>}
   </div></div>
  :<FilePick label={film.busy?'Uploading…':'Upload a film'} accept={videoTypes.join(',')} disabled={film.busy} icon={<Film size={16}/>} onFiles={f=>film.run(f.slice(0,1),([url])=>onChange({video:url,videoPoster:undefined}))}/>}
  <FormMessage message={film.status||still.status}/>
 </div>;
}

// Choose a photo: any photo of the given looks, or a new upload.
function PhotoChoice({label,value,options,onChange}:{label:string;value:string;options:string[];onChange:(src:string)=>void}){
 const {status,busy,run}=useUploader('images');
 const all=value&&!options.includes(value)?[value,...options]:options;
 return <div className="media-block">
  <div className="media-head"><strong>{label}</strong></div>
  <div className="media-grid media-grid--choice">{all.map(src=><button type="button" key={src} className={src===value?'media-item is-chosen':'media-item'} onClick={()=>onChange(src)} aria-pressed={src===value}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={src} alt="" loading="lazy"/>{src===value&&<span className="media-badge">Chosen</span>}</button>)}</div>
  <FilePick label={busy?'Uploading…':'Upload a different photo'} accept={imageTypes.join(',')} disabled={busy} icon={<ImagePlus size={16}/>} onFiles={f=>run(f.slice(0,1),([url])=>onChange(url))}/>
  <FormMessage message={status}/>
 </div>;
}

// Admin → Home page: the film at the top, the looks' films and the featured photographs.
export function HomeEditor({products,home,save,busy}:{products:Product[];home?:HomeSettings;save:(h:HomeSettings)=>void;busy:boolean}){
 const looks=products.filter(p=>!p.archived),current=homeLayout(products,home);
 const [brand,setBrand]=useState<HomeFilm|undefined>(home?.brandFilm&&current.brandFilm!==defaultBrandFilm?{video:current.brandFilm.video,poster:current.brandFilm.poster}:undefined);
 const [hero,setHero]=useState<string[]>(current.films.map(p=>p.id));
 const [study,setStudy]=useState(current.studyImage);
 const [editorial,setEditorial]=useState(current.editorial.map(e=>({productId:e.product.id,image:e.image})));
 const [group,setGroup]=useState<string[]>(current.group);
 const withFilm=looks.filter(p=>p.video),name=(p:Product)=>p.headline||p.name;
 const corset=looks.find(p=>p.id==='wnc-corset-01')||looks[0];
 const slots=Array.from({length:MAX_FILMS},(_,i)=>hero[i]||'');
 const setSlot=(i:number,id:string)=>setHero(()=>{const n=[...slots];n[i]=id;return n.filter(Boolean);});
 return <form className="stack-form home-editor" onSubmit={e=>{e.preventDefault();save({brandFilm:brand,heroIds:[...new Set(hero)],studyImage:study||undefined,editorial,groupPhotos:group});}}>
  <section className="panel"><h3>Home page film</h3>
   <p className="muted">The film across the top of the home page, under “Wear your story.” It plays on a loop without sound.{brand?'':' The original Next Chapter film is showing.'}</p>
   <FilmManager title={brand?'Your film':'Original film'} hint="A landscape video (16:9) works best. Keep it short and under about 25 MB, so it starts quickly on phones." landscape stills={!!brand}
    video={brand?.video??defaultBrandFilm.video} poster={brand?brand.poster:defaultBrandFilm.poster}
    onChange={v=>setBrand(v.video&&v.video!==defaultBrandFilm.video?{video:v.video,poster:v.videoPoster}:undefined)}
    reset={{label:brand?'Use the original film':'',confirm:'Go back to the original Next Chapter film? Your uploaded film stays in storage but will no longer show.',run:()=>setBrand(undefined)}}/>
  </section>
  <section className="panel"><h3>Look films</h3>
   <p className="muted">The looks’ films in the section below it, left to right. Only looks with a film are listed; add or change a look’s film in Products.</p>
   <div className="hero-slots">{slots.map((id,i)=>{const p=looks.find(p=>p.id===id);return <label className="field" key={i}>Film {i+1}
    <select value={id} onChange={e=>setSlot(i,e.target.value)}><option value="">— None —</option>{withFilm.map(p=><option key={p.id} value={p.id} disabled={slots.includes(p.id)&&p.id!==id}>{name(p)}</option>)}</select>
    {p?.video&&<video src={p.video} poster={posterFor(p)} muted playsInline preload="metadata" className="hero-slot-preview"/>}
   </label>;})}</div>
   {withFilm.length===0&&<p className="muted">No look has a film yet.</p>}
  </section>
  {corset&&<section className="panel"><h3>“Where our story begins” photo</h3>
   <PhotoChoice label={`Choose from ${name(corset)} or upload`} value={study} options={corset.images} onChange={setStudy}/>
  </section>}
  <section className="panel"><h3>“Make it your own” pair</h3>
   <p className="muted">Two looks shown side by side further down the home page.</p>
   <div className="editorial-slots">{[0,1].map(i=>{const e=editorial[i],p=looks.find(p=>p.id===e?.productId);return <div key={i}>
    <label className="field">Look {i+1}<select value={e?.productId||''} onChange={ev=>{const q=looks.find(p=>p.id===ev.target.value);if(!q)return;setEditorial(all=>{const n=[...all];n[i]={productId:q.id,image:q.images[0]};return n;});}}>
     {!e&&<option value="">Choose a look</option>}{looks.map(p=><option key={p.id} value={p.id}>{name(p)}</option>)}</select></label>
    {p&&<PhotoChoice label="Photo" value={e.image} options={p.images} onChange={src=>setEditorial(all=>{const n=[...all];n[i]={...n[i],image:src};return n;})}/>}
   </div>;})}</div>
  </section>
  <section className="panel"><h3>Group photographs</h3>
   <p className="muted">Photos with more than one person appear here, on the home page, and not on a look’s own page. Up to {MAX_GROUP_PHOTOS}.</p>
   <PhotoManager images={group} onChange={n=>setGroup(n.slice(0,MAX_GROUP_PHOTOS))} title="Together" hint="Shown in this order. Use the arrows to reorder." cover={false}/>
  </section>
  <button className="btn" disabled={busy}>{busy?'Saving…':'Save home page'}</button>
 </form>;
}
