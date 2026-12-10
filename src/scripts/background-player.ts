import assets from '../data/background-library.json';
import legacy from '../data/edge-backgrounds.json';
import {type Orientation,type Theme,type Scene,readPreferences,chooseOrientationScene,activeScenes,renderVariant,applyPalette,storageKey,previousStorageKey,oldStorageKey} from '../lib/background-preferences';
const root=document.querySelector<HTMLElement>('[data-background-player]');
if(root){
 const current=root.querySelector<HTMLElement>('.scene-current')!,incoming=root.querySelector<HTMLElement>('.scene-incoming')!;
 const portrait=matchMedia('(max-aspect-ratio:6/5)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let preferences=readPreferences(assets,legacy),mode:Orientation=portrait.matches?'portrait':'landscape',shownMode=mode;
 let scene=chooseOrientationScene(preferences,'',mode),pending=scene,pendingMode=mode,generation=0,loading=false;
 const remembered:Partial<Record<Orientation,string>>={[mode]:scene.id};
 let timer:ReturnType<typeof setTimeout>|undefined;
 const theme=():Theme=>document.documentElement.dataset.theme==='dark'?'dark':'light';
 function paint(layer:HTMLElement,s:Scene,m:Orientation){renderVariant(layer,s,assets,theme());layer.dataset.sceneId=s.id;layer.dataset.orientation=m;}
 function render(){paint(current,scene,shownMode);if(loading)paint(incoming,pending,pendingMode);applyPalette(document.documentElement,scene.colors[theme()],theme());}
 function schedule(){clearTimeout(timer);if(!document.hidden&&!reduced.matches&&(shownMode!==mode||activeScenes(preferences,mode).length>1))timer=setTimeout(advance,12000);}
 function cancel(){clearTimeout(timer);generation++;loading=false;root!.classList.remove('is-fading');}
 function commit(s:Scene,m:Orientation){scene=s;shownMode=m;remembered[m]=s.id;loading=false;render();root!.classList.remove('is-fading');schedule();}
 async function transition(s:Scene,m:Orientation){
  cancel();const token=generation;pending=s;pendingMode=m;loading=true;paint(incoming,s,m);
  // Flush the reset opacity before a new fade, including rapid orientation reversals.
  void incoming.offsetWidth;
  try{
   await Promise.all([...incoming.querySelectorAll<HTMLElement>('.scene-slot')].filter(s=>!s.hidden).map(s=>s.querySelector('img')!.decode()));
   if(token!==generation)return;
   if(document.hidden||reduced.matches){commit(s,m);return;}
   root!.classList.add('is-fading');
   timer=setTimeout(()=>{if(token===generation)commit(s,m);},1000);
  }catch{if(token===generation){loading=false;schedule();}}
 }
 function advance(){
  const list=activeScenes(preferences,mode),index=list.findIndex(s=>s.id===scene.id);
  return transition(shownMode===mode?list[(index+1)%list.length]:chooseOrientationScene(preferences,remembered[mode]||'',mode),mode);
 }
 function settle(){cancel();commit(chooseOrientationScene(preferences,remembered[mode]||'',mode),mode);}
 portrait.addEventListener('change',()=>{
  mode=portrait.matches?'portrait':'landscape';
  if(shownMode===mode){cancel();render();schedule();}
  else if(document.hidden||reduced.matches)settle();
  else void transition(chooseOrientationScene(preferences,remembered[mode]||'',mode),mode);
 });
 document.addEventListener('visibilitychange',settle);
 reduced.addEventListener('change',settle);
 window.addEventListener('storage',event=>{if(event.key!==null&&![storageKey,previousStorageKey,oldStorageKey].includes(event.key))return;preferences=readPreferences(assets,legacy);settle();});
 new ResizeObserver(()=>render()).observe(root);
 new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 render();schedule();
}
