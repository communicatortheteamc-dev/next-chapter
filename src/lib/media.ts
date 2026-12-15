import type {Product} from './types';
// Photographs and films the store will show: the ones shipped in public/, and files staff upload
// from the admin to Vercel Blob (public URLs on *.public.blob.vercel-storage.com).
export const blobHostPattern='*.public.blob.vercel-storage.com';
const blobHost=/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/;
export const imageTypes=['image/jpeg','image/png','image/webp'];
export const videoTypes=['video/mp4','video/webm','video/quicktime'];
export const MAX_IMAGE_BYTES=15*1024*1024;
export const MAX_VIDEO_BYTES=200*1024*1024;

function httpsHost(v:string){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.hostname:null;}catch{return null;}}
export function isUploaded(v:string){const h=httpsHost(v);return !!h&&blobHost.test(h);}
// extraHosts: other HTTPS image hosts the deployment allows (Unsplash, a configured S3 bucket).
export function validImage(v:string,extraHosts:string[]=[]):boolean{
 if(/^\/images\/[a-z0-9-]+\/[a-z0-9-]+\.(?:png|jpg|jpeg|webp)$/.test(v))return true;
 const h=httpsHost(v);if(!h)return false;
 return blobHost.test(h)?/\.(?:png|jpe?g|webp)$/i.test(new URL(v).pathname):extraHosts.includes(h);
}
export function validVideo(v:string):boolean{
 if(/^\/videos\/[a-z0-9-]+\.mp4$/.test(v))return true;
 return isUploaded(v)&&/\.(?:mp4|webm|mov)$/i.test(new URL(v).pathname);
}
// The still shown before a film plays: an uploaded poster, or the -poster.jpg beside a shipped film.
export function posterFor(p:Pick<Product,'video'|'videoPoster'>):string|undefined{
 if(p.videoPoster)return p.videoPoster;
 if(p.video&&/^\/videos\/[a-z0-9-]+\.mp4$/.test(p.video))return p.video.replace(/\.mp4$/,'-poster.jpg');
 return undefined;
}
// Upload paths: a folder per kind, a safe file name; Blob adds a random suffix.
export function uploadPath(kind:'images'|'videos',name:string){
 const clean=name.toLowerCase().replace(/[^a-z0-9.]+/g,'-').replace(/^-+|-+$/g,'').slice(-80)||'file';
 return `${kind}/${clean}`;
}
