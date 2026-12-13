// Smoke test for the standalone page. Pass --art to refresh the project previews.
const {chromium}=require('playwright-core'), fs=require('fs'), path=require('path');
const {pathToFileURL}=require('url'), assert=require('node:assert/strict');
const zlib=require('node:zlib');
const root=path.resolve(__dirname,'..');
const widget=fs.readFileSync(path.join(root,'widgets/bauliere/meimei/widget.owl'));
const url=process.argv.find(arg=>arg.startsWith('https://'))||pathToFileURL(path.join(root,'docs/index.html')).href;
async function art(page,es){
 const result=await page.evaluate(()=>{
  const png=(canvas)=>canvas.toDataURL('image/png').split(',')[1];
  const frame=document.createElement('canvas');
  frame.width=480;frame.height=360;
  const sheet=document.createElement('canvas');
  sheet.width=1624;sheet.height=732;
  const ctx=sheet.getContext('2d'),fg=frame.getContext('2d');
  ctx.imageSmoothingEnabled=fg.imageSmoothingEnabled=false;
  ctx.fillStyle='#131328';ctx.fillRect(0,0,sheet.width,sheet.height);
  draw(1.5,{...state,pending:false,look:12,place:1,scene:2,sky:3});
  fg.drawImage(screenCanvas,0,0,480,360);
  for(let i=0;i<15;i++){
   draw(1.5,{...state,stamp:-10,pending:false,look:[11,12,13,9,10,0,1,2,5,6,7,3,4,8,8][i],
    album:i===14,visibleCount:14,unlocked:14,
    place:[0,1,3,3,4,0,1,2,2,0,1,4,2,3,3][i],scene:[3,2,3,1,1,2,3,1,0,1,2,3,2,3,3][i],
    sky:[2,3,3,1,1,2,2,3,3,3,3,2,3,2,2][i],day:min(14,i+1)});
   ctx.drawImage(screenCanvas,(i%5)*326,floor(i/5)*246,320,240);
  }
  return [png(frame),png(sheet)];
 });
 for(const [i,f] of ['widgets/bauliere/meimei/preview.png',es?'docs/collection-es.png':'docs/collection.png'].entries()){
  if(es&&i===0)continue;
  const bytes=Buffer.from(result[i],'base64');
  if(i===0)assert.ok(bytes.length<300000);
  fs.writeFileSync(path.join(root,f),bytes);
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const errors=[];
 try{
  for(const mobile of [false,true]){
   const p=await browser.newPage(mobile?{
    viewport:{width:360,height:800},locale:'es-MX',userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36',isMobile:true,hasTouch:true
   }:{viewport:{width:1320,height:820},locale:'en-US'});
   p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
   await p.goto(url,{waitUntil:'load',timeout:30000});
   await p.waitForFunction(()=>window.ready,null,{timeout:7000});
   assert.equal(await p.evaluate(()=>lang),mobile?'es':'en');
   if(process.argv.includes('--art'))await art(p,mobile);
   const trigger=async selector=>mobile?p.tap(selector):p.click(selector);
   const link=await p.getAttribute('#install','href');
   if(mobile){
    assert.ok(link.startsWith('intent://')&&link.includes('package=dev.omalauncher;'));
    const compressed=Buffer.from(link.split('owl1.')[1].split(';')[0],'base64url');
    assert.ok(zlib.inflateRawSync(compressed).equals(widget));
   }else{
    const [download]=await Promise.all([p.waitForEvent('download',{timeout:5000}),trigger('#install')]);
    assert.ok(fs.readFileSync(await download.path()).equals(widget));
   }
   const sceneTap=async (x,y)=>{
    const r=await p.locator('#game').boundingBox();
    const xx=r.x+x*r.width/160,yy=r.y+y*r.height/120;
    if(mobile)await p.touchscreen.tap(xx,yy);else await p.mouse.click(xx,yy);
   };
   assert.equal(await p.locator('#looks button:disabled').count(),13);
   await sceneTap(140,56);
   assert.ok(await p.evaluate(()=>state.act==='gift'&&state.visibleCount===1&&!state.pending));
   await trigger('#next');
   assert.ok(await p.evaluate(()=>state.pending&&state.day===2));
   await trigger('#free');
   assert.equal(await p.locator('#looks button:disabled').count(),0);
   for(let i=0;i<14;i++){
    await trigger('#looks button:nth-child('+(i+1)+')');
    assert.ok(await p.evaluate(i=>state.look===state.deck[i],i));
   }
   await trigger(mobile?'#en':'#es');
   assert.equal(await p.locator('#looks button:first-child').getAttribute('title'),'Meimei · 1');
   await trigger('#free');
   assert.ok(await p.evaluate(()=>state.pending&&state.day===2&&state.visibleCount===1));
   for(let i=1;i<14;i++){
    await trigger('#looks button:nth-child('+(i+1)+')');
    assert.equal(await p.evaluate(()=>state.visibleCount),i+1);
    await trigger('#next');
   }
   assert.ok(await p.evaluate(()=>state.day===15&&!state.pending));
   const later=await p.evaluate(()=>{
    const ids=[];
    for(let d=0;d<70;d++){
     if(state.pending||state.visibleCount!==14)throw Error('Extra gift');
     ids.push(state.look);advance();
    }
    return ids
   });
   assert.ok(later.every((v,i)=>i===0||v!==later[i-1]));
   for(let i=0;i<70;i+=14)assert.equal(new Set(later.slice(i,i+14)).size,14);
   for(let i=0;i<5;i++)await p.selectOption('#place',String(i));
   for(let i=0;i<8;i++)await p.selectOption('#mood',String(i));
   await p.selectOption('#mood','0');
   for(let i=0;i<4;i++)await p.selectOption('#scene',String(i));
   await p.locator('#game').scrollIntoViewIfNeeded();
   const b=await p.locator('#game').boundingBox();
   const tx=x=>b.x+x*b.width/160,ty=y=>b.y+y*b.height/120;
   for(const [x,y,act] of [[50,70,'five'],[80,39,'pet'],[128,95,'menu'],[80,112,'cycle'],[128,95,'feed'],[128,95,'full'],
     [18,94,'play'],[24,65,'nap'],[76,50,'peek'],[76,50,'rouse'],[24,65,'nap'],[24,65,'wake'],[145,12,'sky'],
     [12,24,'place'],[80,52,'boop'],[80,112,'album'],[28,20,'choose'],[20,112,'stats'],[40,85,'close'],[140,112,'motion']]){
    if(mobile)await p.touchscreen.tap(tx(x),ty(y));
    else await p.mouse.click(tx(x),ty(y));
    assert.equal(await p.evaluate(()=>state.act),act);
   }
   if(!mobile){
    await p.mouse.move(tx(55),ty(39));await p.mouse.down();
    await p.mouse.move(tx(98),ty(39),{steps:6});await p.mouse.up();
    assert.equal(await p.evaluate(()=>state.pets),2);
   }
   await trigger('#how');await trigger('#tips button:nth-child(2)');
   assert.equal(await p.evaluate(()=>state.act),'five');
   await trigger('#free');
   for(let i=0;i<4;i++){
    await p.selectOption('#scene',String(i));
    for(let j=0;j<5;j++){
     await sceneTap(135,90);
     assert.ok(await p.evaluate(i=>state.tray&&state.course===i,i));
     await sceneTap(16+j*32,90);
     assert.equal(await p.evaluate(()=>state.dishId),5*i+j);
    }
   }
   await p.selectOption('#mood','6');
   await sceneTap(65,40);
   assert.equal(await p.evaluate(()=>state.act),'peek');
   await sceneTap(65,40);
   assert.equal(await p.evaluate(()=>state.mood),'drained');
   await sceneTap(134,90);await sceneTap(16,90);
   assert.equal(await p.evaluate(()=>state.mood),'calm');
   await trigger('#free');
   await p.evaluate(()=>{
    for(let i=0;i<3;i++){advance();tap(130,90);tap(16,90)}
    if(state.visits[state.scene]<3||mostRecentMode(state.tastes,2,-1)!==state.scene*5)throw Error('Memory');
    tap(15,112);tap(116,84);tap(40,84);
    if(!state.journal||state.confirming||!state.care.length)throw Error('Cancel');
    tap(116,84);tap(116,84);
    if(state.journal||state.care.length||state.tastes.length||state.visibleCount!==14)throw Error('Erase');
   });
   const renders=await p.evaluate(()=>{
    let n=0;
    for(let look=0;look<14;look++)for(let place=0;place<5;place++)for(let sky=1;sky<4;sky++)for(const mood of moods){
     for(const act of ['','play','pet','feed','dream','five','boop','gift','peek','rouse']){
      draw(1.55,{...state,look,place,sky,mood,act,stamp:act?1.21:-10,reduced:false});n++;
     }
    }
    return n;
   });
   for(const width of mobile?[320,360,390,425,768]:[801,960,1120,1440]){
    await p.setViewportSize({width,height:800});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
   }
   console.log((mobile?'Android viewport':'Desktop')+' passed · '+renders+' scene combinations');
   await p.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,500));process.exitCode=1});
