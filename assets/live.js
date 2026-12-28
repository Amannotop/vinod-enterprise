import {revision,art} from './live-config.js';
import config from '../admin/config.js';
import {createSite} from '../lib/render.js';
import {cleanCategory,cleanProduct,cleanService,cleanSettings,safeImage} from './shared.js';
export async function refresh(){
 const base=document.documentElement.dataset.base;
 const get=async suffix=>(await fetch(config.database+suffix,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(18000)})).json();
 const cacheKey=`ve-catalogue:${base}:${revision}`;
 let cached,shown=revision,pending=false;
 try{cached=JSON.parse(localStorage.getItem(cacheKey))}catch{}
 async function check(){
   if(pending||document.hidden)return;
   pending=true;
   try{
     const fresh=await get('');if(!fresh.data?.settings||!fresh.rev)return;
     let stored=false;
     try{localStorage.setItem(cacheKey,JSON.stringify(fresh));stored=true}catch{}
     if(fresh.rev===shown)return;
     if(document.querySelector('dialog[open], [data-enquiry] textarea:not(:placeholder-shown)')||document.activeElement.matches('input,textarea,select')||Number(document.querySelector('#qty')?.value)>1)return;
     if(shown===revision&&fresh.rev!==revision)await display(fresh);
     else if(stored)location.reload();
   }catch{}finally{pending=false}
 }
 document.addEventListener('visibilitychange',check);
 if(cached?.data&&cached.rev!==revision)try{await display(cached)}catch{}
 check();
 async function display({data,rev}){
 const clean=(rows,fn)=>rows.map(fn).filter(x=>!x.errors.length&&x.value.visible).map(x=>x.value);
 const categories=clean(data.categories,cleanCategory),products=clean(data.products,x=>cleanProduct(x,categories)),services=clean(data.services,x=>cleanService(x,categories)),settings=cleanSettings(data.settings).value;
 let key=location.pathname.slice(base.length+1).replace(/index\.html$/,'');if(key&&!key.endsWith('/'))key+='/';
 const site=createSite({only:key,base,origin:location.origin,art,products,services,categories,settings});
 const html=Object.hasOwn(site.pages,key)?site.pages[key]:site.notFound;
 const doc=new DOMParser().parseFromString(html,'text/html');
 if(document.querySelector('dialog[open]')||document.activeElement.matches('input,textarea,select')||document.querySelector('#qty')?.value>1)return;
 document.title=doc.title;Object.assign(document.documentElement.dataset,doc.documentElement.dataset);document.body.replaceWith(doc.body);window.shopIndex=site.index;
 async function loadPhoto(p){
   const key=base+'/'+p;let cache;
   try{cache=await caches.open('ve-images-v1');const hit=await cache.match(key);if(hit)return await hit.json()}catch{}
   const result=await get('?image='+encodeURIComponent(p));
   if(cache&&result.base64)cache.put(key,new Response(JSON.stringify(result))).catch(()=>{});
   return result;
 }
 const photos=new Map();function photo(url){const p=new URL(url,location.href).pathname.slice(base.length+1);if(!safeImage(p))return; if(!photos.has(p))photos.set(p,loadPhoto(p).then(x=>{if(!x.base64)throw Error();return 'data:image/'+(p.endsWith('webp')?'webp':p.endsWith('png')?'png':'jpeg')+';base64,'+x.base64}));return photos.get(p)}
 document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.src.startsWith(location.origin+base+'/images/'))photo(i.src)?.then(src=>i.src=src).catch(()=>{})},true);
 for(const i of document.images)if(i.complete&&!i.naturalWidth)i.dispatchEvent(new Event('error'));
 shown=rev;await import('./site.js?updated');
 }
}
