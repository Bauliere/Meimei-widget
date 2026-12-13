// Freeze the original pixel layers as lossless PNGs for the OWL bundle.
const { chromium }=require('playwright-core');
const path=require('path'), fs=require('fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try{
    const page=await browser.newPage();
    for(const name of ['landscape.cjs','leopard.js'])await page.addScriptTag({path:path.join(__dirname,name)});
    const images=await page.evaluate(()=>{
      const res={};
      for(const [name,frames] of Object.entries(leopardArt())){
        res[name]={w:frames[0].width,h:frames[0].height,frames:frames.map(canvas=>{
          // Pre-scale small artwork with nearest-neighbour sampling to keep hard edges on Android.
          const out=document.createElement('canvas'),size=name==='alps'?2:4;
          out.width=canvas.width*size;out.height=canvas.height*size;
          const g=out.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,out.width,out.height);
          return out.toDataURL().split(',')[1]
        })};
      }
      return res
    });
    fs.writeFileSync(path.join(__dirname,'sprites.json'),JSON.stringify(images)+'\n');
    console.log(Object.entries(images).map(([k,v])=>k+':'+v.frames.length).join(' '));
  }finally{await browser.close()}
})()
