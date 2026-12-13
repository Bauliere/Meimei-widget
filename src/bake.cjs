// Freeze the original pixel layers as lossless indexed PNGs for the OWL bundle.
const {chromium}=require('playwright-core');
const path=require('node:path'), fs=require('node:fs'), {crc32,deflateSync}=require('node:zlib');
function u32(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(kind,bytes){
 const data=Buffer.concat([Buffer.from(kind),bytes]);
 return Buffer.concat([u32(bytes.length),data,u32(crc32(data))])
}
function png(data,w,h,scale){
 const rgba=Buffer.from(data,'base64'), colors=new Map(),palette=[],alpha=[];
 const stride=w*scale+1,out=Buffer.alloc(stride*h*scale);
 for(let y=0;y<h;y++){
  const start=y*stride*scale;
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4, key=rgba.readUInt32BE(i);
   if(!colors.has(key)){
    if(colors.size===256)throw Error('Layer exceeds the indexed palette');
    colors.set(key,colors.size);
    palette.push(rgba[i],rgba[i+1],rgba[i+2]);alpha.push(rgba[i+3])
   }
   const p=start+1+x*scale;
   out.fill(colors.get(key),p,p+scale);
  }
  for(let k=1;k<scale;k++)out.copy(out,start+k*stride,start,start+stride);
 }
 while(alpha.at(-1)===255)alpha.pop();
 return Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([u32(w*scale),u32(h*scale),Buffer.from([8,3,0,0,0])])),
  chunk('PLTE',Buffer.from(palette)),
  ...(alpha.length?[chunk('tRNS',Buffer.from(alpha))]:[]),
  chunk('IDAT',deflateSync(out,{level:9})),
  chunk('IEND',Buffer.alloc(0))
 ]).toString('base64')
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const page=await browser.newPage();
  for(const name of ['landscape.cjs','leopard.js','trinkets.js','portraits.js','kitchen.js','moon.js','ocean.js','headgear.js','costumes.js'])
   await page.addScriptTag({path:path.join(__dirname,name)});
  const images=await page.evaluate(()=>{
   const res={},art={...leopardArt(),...trinketArt(),...kitchenArt(),...headgearArt(),...costumeArt()};
   // A cool, translucent coat at night. Keep eyes and mouth opaque.
   for(const [name,count] of Object.entries({torso:1,face:1,arm:4,tail:3,paw:1,ghostBack:1,ghostFront:1})){
    for(const source of art[name].slice(0,count)){
     const c=source.cloneNode(),ctx=c.getContext('2d');
     ctx.globalAlpha=.72;ctx.drawImage(source,0,0);
     ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.16;
     ctx.fillStyle='#73f6ef';ctx.fillRect(0,0,c.width,c.height);
     art[name].push(c);
    }
   }
   for(const draw of [moonScene,oceanScene]){
    for(let phase=0;phase<4;phase++)art.alps.push(draw(phase));
   }
   art.portrait=portraits(art);
   for(const [name,frames] of Object.entries(art)){
    const {width:w,height:h}=frames[0];
    res[name]={w,h,frames:frames.map(c=>{
     const rgba=c.getContext('2d').getImageData(0,0,w,h).data;
     let s='';
     for(let i=0;i<rgba.length;i+=8192)s+=String.fromCharCode(...rgba.subarray(i,i+8192));
     return btoa(s)
    })};
   }
   return res
  });
  for(const [key,asset] of Object.entries(images)){
   const scale=key==='alps'||key==='portrait'?2:4;
   asset.frames=asset.frames.map(data=>png(data,asset.w,asset.h,scale))
  }
  fs.writeFileSync(path.join(__dirname,'sprites.json'),JSON.stringify(images)+'\n');
  console.log(Object.entries(images).map(([k,v])=>k+':'+v.frames.length).join(' '));
 }finally{await browser.close()}
})()
