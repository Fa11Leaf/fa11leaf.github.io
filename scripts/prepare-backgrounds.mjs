// Deterministic image composition. Originals are never modified.
// Run: node scripts/prepare-backgrounds.mjs <source-directory>
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
const source=process.argv[2];
if(!source) throw new Error('Pass the source image directory.');
const groups=[['1779'],['1837'],['1863'],['1977','3299'],['1978'],['1727','2061'],['2060','3063'],['2526'],['2460'],['2525'],['2527'],['3250','3251']];
const output='public/images/backgrounds';
const transparent={r:0,g:0,b:0,alpha:0};
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
await fs.mkdir(output,{recursive:true});
async function sidePanel(file,w,h,side) {
  const normalized=await sharp(file).rotate().toBuffer();
  const sample=await sharp(normalized).resize(64,64,{fit:'fill'}).extract({left:side==='left'?56:0,top:0,width:8,height:64}).stats();
  const color={...sample.dominant,alpha:1};
  const {data:photo,info}=await sharp(normalized).resize(w,h,{fit:'inside'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const offsetX=Math.round((w-info.width)/2),offsetY=Math.round((h-info.height)/2);
  // Photograph blends into its sampled edge color before the color fades to transparency.
  for(let y=0;y<info.height;y++) for(let x=0;x<info.width;x++) {
    const inner=side==='left'?info.width-1-x:x;
    const blend=smooth(inner/(info.width*.28));
    const vertical=info.height<h?smooth(y/(info.height*.08))*smooth((info.height-1-y)/(info.height*.08)):1;
    photo[(y*info.width+x)*4+3]=Math.round(255*blend*vertical);
  }
  const photograph=await sharp(photo,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
  const {data}=await sharp({create:{width:w,height:h,channels:4,background:color}}).composite([{input:photograph,left:offsetX,top:offsetY}]).raw().toBuffer({resolveWithObject:true});
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const inner=side==='left'?w-1-x:x;
    data[(y*w+x)*4+3]=Math.round(255*smooth(inner/(w*.30)));
  }
  return {buffer:await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer(),color:sample.dominant};
}
const manifest=[];
for(const [i,group] of groups.entries()) {
  const id=`split-${String(i+1).padStart(2,'0')}`;
  const inputs=group.map(n=>path.join(source,`IMG_${n}.JPG`));
  let colors=[];
  if(inputs.length===2) {
    for(const [suffix,w,h] of [['',1920,1080],['-mobile',900,1600]]) {
      const third=w/3;
      const panels=await Promise.all(inputs.map((file,j)=>sidePanel(file,third,h,j===0?'left':'right')));
      if(!suffix) colors=panels.map(p=>p.color);
      await sharp({create:{width:w,height:h,channels:4,background:transparent}}).composite(panels.map((p,j)=>({input:p.buffer,left:j===0?0:third*2,top:0}))).webp({quality:80,alphaQuality:95,effort:5}).toFile(`${output}/${id}${suffix}.webp`);
    }
  } else {
    await sharp(inputs[0]).rotate().resize(1920,1080,{fit:'cover',position:sharp.strategy.attention}).webp({quality:78,effort:5}).toFile(`${output}/${id}.webp`);
    await sharp(inputs[0]).rotate().resize(900,1600,{fit:'cover',position:sharp.strategy.attention}).webp({quality:76,effort:5}).toFile(`${output}/${id}-mobile.webp`);
  }
  manifest.push({desktop:`/images/backgrounds/${id}.webp`,mobile:`/images/backgrounds/${id}-mobile.webp`,sources:group.map(n=>`IMG_${n}.JPG`),layout:inputs.length===2?'split':'full',edgeColors:colors});
}
await fs.writeFile('src/data/backgrounds.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Prepared ${manifest.length} slides with sampled edge-color gradients.`);
