export type Orientation='landscape'|'portrait';
export type Theme='light'|'dark';
export type Template='single'|'pair'|'framed';
export type Asset={id:string;name:string;url:string;width:number;height:number};
export type Crop={x:number;y:number;width:number;height:number};
export type Placement={assetId:string;scale:number;x:number;y:number;crop:Crop};
export type Palette={background:string;theme:string;accent:string};
export type Variant={enabled:boolean;template:Template;slots:Placement[];colors:Record<Theme,Palette>};
export type Scene=Variant&{id:string;name:string};
export type Preferences={version:3;landscape:Scene[];portrait:Scene[]};
export type LegacySlide={sources:string[];layout:string};
export const storageKey='background-preferences-v3';
export const previousStorageKey='background-preferences-v2';
export const oldStorageKey='background-preferences-v1';
export const copy=<T>(value:T):T=>JSON.parse(JSON.stringify(value));
export const defaultCrop=():Crop=>({x:0,y:0,width:1,height:1});
export const placement=(assetId:string):Placement=>({assetId,scale:1,x:0,y:0,crop:defaultCrop()});
export function palette(theme:Theme):Palette{return theme==='dark'?{background:'#14243c',theme:'#14243c',accent:'#f4a7c9'}:{background:'#ffffff',theme:'#ffffff',accent:'#a83267'};}
export function variant(ids:string[],template:Template):Variant{return {enabled:true,template,slots:[placement(ids[0]),placement(ids[1]||ids[0])],colors:{light:palette('light'),dark:palette('dark')}};}
export function defaults(assets:Asset[],legacy:LegacySlide[]):Preferences{
 const idByName=new Map(assets.map(a=>[a.name,a.id]));
 const p:Preferences={version:3,landscape:[],portrait:[]};
 legacy.forEach((s,i)=>{const ids=s.sources.map(n=>idByName.get(n)!).filter(Boolean);for(const mode of ['landscape','portrait'] as const)p[mode].push({id:`scene-${i+1}`,name:`背景 ${i+1}`,...variant(ids,mode==='landscape'&&s.layout==='pair'?'pair':'single')});});
 return p;
}
const number=(value:unknown,min:number,max:number,fallback:number)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
export function normalizeCrop(raw:Partial<Crop>|undefined):Crop{const x=number(raw?.x,0,.95,0),y=number(raw?.y,0,.95,0);return {x,y,width:number(raw?.width,.05,1-x,1-x),height:number(raw?.height,.05,1-y,1-y)};}
export function normalize(raw:unknown,assets:Asset[]):Preferences{
 if(!raw||typeof raw!=='object')throw Error('请选择有效背景配置');
 const input=raw as any;
 const data=input.version===2&&Array.isArray(input.scenes)?{version:3,...Object.fromEntries(['landscape','portrait'].map(mode=>[mode,input.scenes.map((s:any)=>({...s?.[mode],id:s?.id,name:s?.name,enabled:s?.enabled!==false&&s?.[mode]?.enabled!==false}))]))}:input;
 if(data.version!==3)throw Error('请选择版本1、2或3的背景配置');
 const known=new Set(assets.map(a=>a.id));
 const color=(v:unknown,fallback:string)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():fallback;
 const fixVariant=(v:Variant):Variant=>{
  if(!v||!Array.isArray(v.slots)||!v.slots.length)throw Error('方案中缺少图片');
  const slots=[v.slots[0],v.slots[1]||v.slots[0]].map(s=>{if(!s||!known.has(s.assetId))throw Error('素材库中找不到所选图片');return {assetId:s.assetId,scale:number(s.scale,.3,2,1),x:number(s.x,-40,40,0),y:number(s.y,-40,40,0),crop:normalizeCrop(s.crop)};});
  const colors={} as Record<Theme,Palette>;
  for(const t of ['light','dark'] as const){const d=palette(t),p=v.colors?.[t];colors[t]={background:color(p?.background,d.background),theme:color(p?.theme,d.theme),accent:color(p?.accent,d.accent)};}
  return {enabled:v.enabled!==false,template:['single','pair','framed'].includes(v.template)?v.template:'single',slots,colors};
 };
 const result:Preferences={version:3,landscape:[],portrait:[]};
 for(const mode of ['landscape','portrait'] as const){
  const list=data[mode],seen=new Set<string>();
  if(!Array.isArray(list)||!list.length||list.length>48)throw Error('每套轮播的方案数量应为1至48');
  result[mode]=list.map((s:any)=>{if(!s||typeof s.id!=='string'||!/^[a-z0-9_-]{1,80}$/i.test(s.id)||seen.has(s.id))throw Error('方案标识重复或无效');seen.add(s.id);return {id:s.id,name:typeof s.name==='string'?s.name.slice(0,60):'未命名背景',...fixVariant(s)};});
  if(!result[mode].some(s=>s.enabled))throw Error(`${mode==='landscape'?'横版':'竖版'}至少保留一个启用的方案`);
 }
 return result;
}
export function migrateV1(raw:any,assets:Asset[],legacy:LegacySlide[]):Preferences{
 const p=defaults(assets,legacy),keys=legacy.map(s=>s.sources.join('|'));
 const landscape=new Map(keys.map((k,i)=>[k,p.landscape[i]])),portrait=new Map(keys.map((k,i)=>[k,p.portrait[i]]));
 for(const key of keys){const l=landscape.get(key)!,v=portrait.get(key)!,a=raw.adjustments?.[key];l.enabled=v.enabled=!Array.isArray(raw.enabled)||raw.enabled.includes(key);
  if(a){l.slots.forEach((slot,j)=>{const side=j?'right':'left';slot.scale=a[`${side}Scale`]??1;slot.x=a[`${side}X`]??0;slot.y=a[`${side}Y`]??0;});v.slots[0]=copy(l.slots[a.singleSide==='right'?1:0]);}
 }
 const order=Array.isArray(raw.order)?[...new Set(raw.order)]:[];
 for(const mode of ['landscape','portrait'] as const){const map=mode==='landscape'?landscape:portrait,ordered=order.map(k=>map.get(k as string)).filter(Boolean) as Scene[];p[mode]=[...ordered,...p[mode].filter(s=>!ordered.includes(s))];}
 return normalize(p,assets);
}
export function readPreferences(assets:Asset[],legacy:LegacySlide[]):Preferences{
 try{for(const key of [storageKey,previousStorageKey,oldStorageKey]){const saved=localStorage.getItem(key);if(saved){const raw=JSON.parse(saved);return raw.version===1?migrateV1(raw,assets,legacy):normalize(raw,assets);}}}catch{}
 return defaults(assets,legacy);
}
export const activeScenes=(p:Preferences,mode:Orientation)=>p[mode].filter(s=>s.enabled);
export function chooseOrientationScene(p:Preferences,id:string,mode:Orientation):Scene{return activeScenes(p,mode).find(s=>s.id===id)||activeScenes(p,mode)[0];}

function rgb(hex:string){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
export function applyPalette(element:HTMLElement,p:Palette,theme:Theme){
 if(element===document.documentElement&&element.dataset.atmosphere==='storm')p=theme==='dark'?{background:'#111d2b',theme:'#1c2a3a',accent:'#d7a8bb'}:{background:'#aec3d7',theme:'#d2e1ef',accent:'#86475f'};
 const c=rgb(p.theme),a=rgb(p.accent),dark=c[0]*.2126+c[1]*.7152+c[2]*.0722<140;
 const values:Record<string,string>={'--scene-background':p.background,'--glass-tint':'rgba('+c+',.1)','--theme-surface':p.theme,'--color-bg':p.background,'--color-border':p.theme,'--color-accent':p.accent,'--panel-surface':`rgba(${c},.86)`,'--profile-surface':`rgba(${c},.76)`,'--reading-surface':`rgba(${c},.97)`,'--header-surface':`rgba(${c},.88)`,'--soft-surface':`rgba(${a},.15)`,'--color-text':dark?'#edf2fa':'#182b49','--color-text-muted':dark?'#b8c6d9':'#53657e','--color-surface':dark?'#20334d':'#edf1f6','--color-code-text':dark?'#d4e0f0':'#263b56'};
 for(const [key,value]of Object.entries(values))element.style.setProperty(key,value);
}
// Geometry shared by homepage and editor, including real normalized source cropping.
export function geometry(asset:Asset,p:Placement,template:Template,index:number,W:number,H:number){
 const cw=asset.width*p.crop.width,ch=asset.height*p.crop.height,ratio=cw/ch;
 let w=W,h=H,left=0,top=0;
 if(template==='pair'){w=Math.min(W*.48,H*p.scale*ratio);h=w/ratio;left=index===0?p.x*W/100:W-w-p.x*W/100;top=(H-h)/2+p.y*H/100;}
 if(template==='framed'){w=W*.84;h=H*.84;left=W*.08;top=H*.08;}
 const fit=template==='framed'?Math.min(w/cw,h/ch):Math.max(w/cw,h/ch),scale=fit*(template==='pair'?1:p.scale);
 return {slot:{left,top,width:w,height:h},crop:{width:cw*scale,height:ch*scale,left:(w-cw*scale)/2+(template==='pair'?0:p.x*W/100),top:(h-ch*scale)/2+(template==='pair'?0:p.y*H/100)},image:{width:asset.width*scale,height:asset.height*scale,left:-p.crop.x*asset.width*scale,top:-p.crop.y*asset.height*scale}};
}
export function renderVariant(layer:HTMLElement,v:Variant,assets:Asset[],theme:Theme){
 layer.dataset.template=v.template;layer.style.background=v.colors[theme].background;
 const W=layer.clientWidth,H=layer.clientHeight;
 const elements=layer.querySelectorAll<HTMLElement>('.scene-slot');
 elements.forEach((slot,i)=>{const shown=i===0||v.template==='pair';slot.hidden=!shown;if(!shown)return;
 const p=v.slots[i],asset=assets.find(a=>a.id===p.assetId)!;const img=slot.querySelector('img')!;
 if(img.dataset.assetId!==asset.id){img.src=asset.url;img.dataset.assetId=asset.id;}
 let crop=slot.querySelector<HTMLElement>('.scene-crop');if(!crop){crop=document.createElement('div');crop.className='scene-crop';slot.append(crop);crop.append(img);}
 const g=geometry(asset,p,v.template,i,W,H);for(const [key,val]of Object.entries(g.crop))crop.style.setProperty(key,String(val)+'px');for(const [key,val]of Object.entries(g.slot))slot.style.setProperty(key,`${val}px`);for(const [key,val]of Object.entries(g.image))img.style.setProperty(key,`${val}px`);
 });
}
