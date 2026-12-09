// Run after prepare-backgrounds.mjs: node scripts/prepare-edge-backgrounds.mjs <source-directory>
import sharp from 'sharp';import fs from 'node:fs/promises';
const source=process.argv[2];
if(!source) throw new Error('Pass the source image directory.');
const slides=JSON.parse(await fs.readFile('src/data/backgrounds.json','utf8'));
await fs.mkdir('public/images/edge-backgrounds',{recursive:true});
const result=[];
for(const slide of slides){
  if(slide.sources.length===2){
    const images=[];
    for(const file of slide.sources){
      const name=file.replace(/\.JPG$/i,'.webp').toLowerCase();const url='/images/edge-backgrounds/'+name;
      await sharp(source+'/'+file).rotate().resize({height:1600,withoutEnlargement:true}).webp({quality:82}).toFile('public'+url);
      const {width,height}=await sharp('public'+url).metadata();images.push({url,width,height});
    }
    result.push({layout:'pair',images,sources:slide.sources});
  }else result.push({layout:'full',desktop:slide.desktop,mobile:slide.mobile,sources:slide.sources});
}
const first=result.findIndex(s=>s.sources[0]==='IMG_1977.JPG');result.unshift(...result.splice(first,1));
await fs.writeFile('src/data/edge-backgrounds.json',JSON.stringify(result,null,2)+'\n');
console.log(`Prepared ${result.length} homepage backgrounds with separate side images.`);
