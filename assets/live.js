import {revision,art} from './live-config.js';
import config from '../admin/config.js';
import {createSite} from '../lib/render.js';
import {cleanCategory,cleanProduct,cleanService,cleanSettings,safeImage} from './shared.js';
export async function refresh(){
 const base=document.documentElement.dataset.base;
 const get=async suffix=>(await fetch(config.database+suffix,{cache:'no-store',signal:AbortSignal.timeout(18000)})).json();
 const {data,rev}=await get('');
 if(rev){let hidden=false;document.addEventListener('visibilitychange',async()=>{
 if(document.hidden){hidden=true;return}if(!hidden)return;hidden=false;
 try{const latest=await get('');if(latest.rev&&latest.rev!==rev&&!document.querySelector('dialog[open], [data-enquiry], [data-buy]')&&!document.activeElement.matches('input,textarea,select'))location.reload()}catch{}
 });}if(!data||!rev||rev===revision)return;
 const clean=(rows,fn)=>rows.map(fn).filter(x=>!x.errors.length&&x.value.visible).map(x=>x.value);
 const categories=clean(data.categories,cleanCategory),products=clean(data.products,x=>cleanProduct(x,categories)),services=clean(data.services,x=>cleanService(x,categories)),settings=cleanSettings(data.settings).value;
 const site=createSite({base,origin:location.origin,art,products,services,categories,settings});
 let key=location.pathname.slice(base.length+1).replace(/index\.html$/,'');if(key&&!key.endsWith('/'))key+='/';
 const html=Object.hasOwn(site.pages,key)?site.pages[key]:site.notFound;
 const doc=new DOMParser().parseFromString(html,'text/html');
 if(document.querySelector('dialog[open]')||document.activeElement.matches('input,textarea,select')||document.querySelector('#qty')?.value>1)return;
 document.title=doc.title;Object.assign(document.documentElement.dataset,doc.documentElement.dataset);document.body.replaceWith(doc.body);window.shopIndex=site.index;
 const photos=new Map();function photo(url){const p=new URL(url,location.href).pathname.slice(base.length+1);if(!safeImage(p))return; if(!photos.has(p))photos.set(p,get('?image='+encodeURIComponent(p)).then(x=>{if(!x.base64)throw Error();return 'data:image/'+(p.endsWith('webp')?'webp':p.endsWith('png')?'png':'jpeg')+';base64,'+x.base64}));return photos.get(p)}
 document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.src.startsWith(location.origin+base+'/images/'))photo(i.src)?.then(src=>i.src=src).catch(()=>{})},true);
 for(const i of document.images)if(i.complete&&!i.naturalWidth)i.dispatchEvent(new Event('error'));
 await import('./site.js?updated');
}
