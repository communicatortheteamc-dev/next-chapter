// Before launch, the public domain shows a "Coming soon" page while every other address
// (the Vercel link, previews, localhost) shows the full store for review.
// COMING_SOON=off opens the store on the public domain; COMING_SOON_HOSTS overrides the list.
// Sign-in (/account) and the admin stay reachable on the public domain so staff can manage the store.
const staffPaths=['/admin','/account'];
const defaultHosts='wearnextchapter.com,www.wearnextchapter.com';
export function comingSoonFor(host:string|null|undefined,path:string|null|undefined,env:Record<string,string|undefined>=process.env):boolean{
 if(path&&staffPaths.some(p=>path===p||path.startsWith(p+'/')))return false;
 if((env.COMING_SOON||'on').trim().toLowerCase()==='off')return false;
 const name=(host||'').trim().toLowerCase().replace(/:\d+$/,'').replace(/\.$/,'');
 if(!name)return false;
 const hosts=(env.COMING_SOON_HOSTS||defaultHosts).split(',').map(h=>h.trim().toLowerCase()).filter(Boolean);
 return hosts.includes(name);
}
