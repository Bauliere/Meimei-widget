// Meimei · Bauliere / @Bauliere_
'use strict';
const sprites=@IMAGES@, words=@STRINGS@;
const {min,max,floor,round,sin,cos,abs,PI:pi}=Math;
const $=id=>document.getElementById(id);
const screenCanvas=$('game'), g=screenCanvas.getContext('2d',{alpha:false});
const prefersQuiet=matchMedia('(prefers-reduced-motion: reduce)');
let lang=new URLSearchParams(location.search).get('lang') || navigator.language.slice(0,2);
if(lang!=='es')lang='en';
const locales={
 es:{
  sub:'Toca su patita para chocar los cinco. Desliza el dedo sobre su cabeza para darle mimos.',
  scene:'Hora del día',scenes:['Amanecer','Día','Atardecer','Noche'],
  mood:'Estado de Meimei',moods:['Feliz','Con hambre','Triste','Enojado','Bailando','Sin pilas','Dormido'],
  install:'Abrir en OmaLauncher',file:'Descargar .owl',how:'Cómo jugar',close:'Cerrar',
  tips:['Cabeza|Acariciar','Patita|Chocar los cinco','Pescado|Dar de comer','Estambre|Jugar','Cabaña|Dormir o despertar','Cielo|Cambiar el clima','Día|Ver cuidados','Corazón|Ajustar movimiento'],
  note:'En el widget cambia de aspecto a las 5 a. m. sin repetirse en cinco días. Aquí puedes probar cada día y estado. Los cuidados de la demo se reinician al recargar.',
  controls:'Toca a Meimei. Pulsa Intro para ver los controles.'
 },
 en:{
  sub:'Tap the raised paw for a high five. Stroke Meimei’s head to make those big eyes close with delight.',
  scene:'Time of day',scenes:['Sunrise','Day','Sunset','Night'],
  mood:'Meimei’s mood',moods:['Happy','Hungry','Sad','Grumpy','Dancing','Low power','Asleep'],
  install:'Open in OmaLauncher',file:'Download .owl',how:'How to play',close:'Close',
  tips:['Head|Pet','Paw|High five','Fish|Feed','Yarn|Play','Cabin|Nap or wake up','Sky|Change weather','Day|Check care stats','Heart|Adjust motion'],
  note:'On your phone, a new look arrives at 5 a.m. each day without repeats for five days. Try each day and mood here. The demo resets when you reload.',
  controls:'Tap Meimei. Press Enter for controls.'
 }
};
function alpha(c,a){return c+round(255*max(0,min(a,1))).toString(16).padStart(2,'0')}
function ink(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function label(text,x,y,size,c){
 g.font='bold '+size*6+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
 g.save();g.scale(1/6,1/6);g.fillText(text,6*x,6*y);g.restore();
}
function blit(name,k,x,y,w,h){
 const s=sprites[name];g.drawImage(s.frames[k],x,y,w??s.w,h??s.h)
}
function rotate(angle,x,y){
 g.save();g.translate(x,y);g.rotate(pi*angle/180);g.translate(-x,-y)
}
const moods=['calm','hungry','sad','angry','dance','tired','sleep'];
const actions=['pet','five','feed','play','nap','sky','stats','motion'];
const state={look:0,sky:0,scene:2,day:1,move:0,side:0,act:'',stamp:-10,mood:'calm',bond:0,
 meals:0,pets:0,games:0,fives:0,fed:-100,reduced:prefersQuiet.matches};
const seconds=()=>performance.now()/1000+1;
function draw(time,s=state){
 const {look,sky,scene,day,move,side,act,stamp,mood,bond,meals,pets,games,fives,reduced}=s;
 const asleep=mood==='sleep',age=time-stamp,active=age>=0&&age<(act==='stats'?4.5:act==='play'?3:2.45);
 const w=words[lang],weather=sky||[2,2,3,1,3][look];
 const dayText=w.day+' '+day,scoreText=bond>999?'999+':String(bond);
 const stats=[w.meals+' '+meals,w.pets+' '+pets,w.games+' '+games,w.fives+' '+fives];
 const statusText=active?(act==='sky'?w.weather[sky]:act==='stats'?stats[min(3,floor(age*.89))]:
  act==='motion'?(reduced?w.quiet:w.lively):w.responses[act][move]):mood==='calm'?w.names[look]:w.moods[mood];
 g.setTransform(6,0,0,6,0,0);g.imageSmoothingEnabled=false;
@SCENE@
}
function action(act,x=80){
 const s=state,t=seconds(),sleeping=s.mood==='sleep';
 if(act==='feed'&&t-s.fed<60)act='full';
 if(act==='nap'&&sleeping)act='wake';
 if(act==='pet'&&sleeping)act='dream';
 if(act==='feed'){s.meals++;s.fed=t;s.bond+=3;s.mood='calm'}
 if(act==='play'){s.games++;s.bond+=2}
 if(act==='five'){s.fives++;s.bond++}
 if(act==='dream'||act==='pet'){s.pets++;s.bond++;s.side=x<80?-1:1}
 if(act==='nap')s.mood='sleep';
 if(['wake','five','play'].includes(act)&&sleeping)s.mood='calm';
 if(act==='motion')s.reduced=!s.reduced;
 if(act==='sky')s.sky=(s.sky+1)%4;
 s.stamp=t;s.act=act;s.move=(s.move+1)%3;
 $('mood').selectedIndex=moods.indexOf(s.mood);
 draw(t);
}
function tap(x,y){
 const act=y>=104?(x<121?'stats':'motion'):
  x>=112&&y>=71?'feed':x<36&&y>=79?'play':x<35&&y>=49?'nap':
  x>=32&&x<73&&y>=56?'five':x<40||x>119||y<10?'sky':'pet';
 action(act,x);
}
function pos(e){
 const b=screenCanvas.getBoundingClientRect();
 return {x:(e.clientX-b.x)*160/b.width,y:(e.clientY-b.y)*120/b.height};
}
let hold;
screenCanvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 hold={...pos(e),drag:false};screenCanvas.setPointerCapture(e.pointerId);
};
screenCanvas.onpointermove=e=>{
 if(!e.isPrimary||!hold)return;
 const {x,y}=pos(e);
 if(x<32||x>126||y<6||y>=74||abs(x-hold.x)<3&&!hold.drag)return;
 if(!hold.drag)action('pet',x);
 hold.drag=true;state.stamp=seconds();state.side=max(-1,min(1,(x-80)/27));
};
screenCanvas.onpointerup=e=>{
 if(!e.isPrimary||!hold)return;
 if(!hold.drag)tap(hold.x,hold.y);hold=null;
};
screenCanvas.onlostpointercapture=()=>{hold=null};
screenCanvas.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();$('guide').showModal()}
};
function logo(){
 const glyphs={
 M:['110000011','111000111','111101111','110111011','110010011','110000011','110000011','110000011','110000011'],
 e:['0000000','0000000','0111110','1100011','1111111','1100000','1100000','1110011','0111110'],
 i:['11','00','11','11','11','11','11','11','11'],
 m:['0000000000','0000000000','1111101110','1100110011','1100110011','1100110011','1100110011','1100110011','1100110011']
 };
 let x=0,d='';
 for(const c of 'Meimei'){
  glyphs[c].forEach((row,y)=>[...row].forEach((bit,j)=>{if(+bit)d+='M'+(x+j)+' '+(y+1)+'h1v1h-1z'}));
  x+=glyphs[c][0].length+1;
 }
 $('title').innerHTML=[['#13122c',3],['#c06a77',2],['#f59578',1],['#fff0ce',0]].map(([color,y])=>
  '<path fill="'+color+'" transform="translate(0 '+y+')" d="'+d+'"/>').join('')+
  '<path fill="#ffcf7a" d="M50 0h1v2h1v1h2v1h-2v1h-1v2h-1V5h-1V4h-2V3h2V2h1zM54 8h1v1h1v1h-1v1h-1v-1h-1V9h1z"/>';
}
function mountains(){
 const c=$('peaks'),ctx=c.getContext('2d'),w=c.width=Math.ceil(innerWidth/4),h=c.height=Math.ceil(innerHeight/4);
 let seed=4747;
 const rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
 for(let n=0;n<w*h/480;n++){
  const x=floor(rand()*w),y=floor(rand()*h);
  ctx.fillStyle=alpha('#ffe4c1',.12+rand()*.47);
  ctx.fillRect(x,y,1,1);
  if(n%12===0){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}
 }
 for(let i=0;i<3;i++){
  ctx.fillStyle=['#47436a','#302e53','#1b1d38'][i];
  let p=0;
  for(let j=0;j<w;j++){
   p=.93*p+rand()*2-1;
   const z=round(h*(.068-i*.019+.014*cos(j*.083+i*3)+.011*sin(j*.036+5*i))+p);
   ctx.fillRect(j,h-z,1,z);
   if(i>0&&rand()<.1){
    const s=floor(2+rand()*4);for(let k=0;k<s;k++)ctx.fillRect(j-k,h-z-2*(s-k),1+2*k,3)
   }
  }
 }
}
const android=/Android/i.test(navigator.userAgent);
const widgetIntent='@LINK@';
async function prepareDownload(){
 const install=$('install');
 if(android){install.href=widgetIntent;return}
 install.download='Meimei.owl';
 install.href='https://raw.githubusercontent.com/Bauliere/Meimei-widget/main/widgets/bauliere/meimei/widget.owl';
 try{
  const data=widgetIntent.split('owl1.')[1].split(';')[0].replace(/-/g,'+').replace(/_/g,'/');
  const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const widget=new Blob([await new Response(stream).arrayBuffer()],{type:'application/octet-stream'});
  install.href=URL.createObjectURL(widget);
 }catch{/* Older browsers can still open the source on GitHub. */}
}
function choose(i){
 state.day=i+1;state.look=i;state.stamp=-10;
 for(const [k,b] of [...$('looks').children].entries())b.setAttribute('aria-pressed',k===i);
 $('counter').textContent=words[lang].day+' 0'+(i+1)+' / 05';
 $('name').textContent=words[lang].names[i];
 draw(seconds());
}
function setLanguage(language){
 lang=language;
 document.documentElement.lang=lang;
 const l=locales[lang];
 for(const k of ['es','en'])$(k).setAttribute('aria-pressed',k===lang);
 $('sub').textContent=l.sub;
 $('download').textContent=android?l.install:l.file;
 $('head').textContent=$('howtext').textContent=l.how;
 $('note').textContent=l.note;
 $('close').setAttribute('aria-label',l.close);
 screenCanvas.setAttribute('aria-label',l.controls);
 for(const k of ['scene','mood']){
  $(k).setAttribute('aria-label',l[k]);
  $(k).replaceChildren(...l[k+'s'].map((text,j)=>new Option(text,String(j))));
  $(k).selectedIndex=k==='scene'?state.scene:moods.indexOf(state.mood);
 }
 $('tips').replaceChildren(...l.tips.map((line,k)=>{
  const b=document.createElement('button'),[obj,doIt]=line.split('|');
  b.innerHTML='<b>'+obj+'</b><span>'+doIt+' ↗</span>';
  b.onclick=()=>{$('guide').close();action(actions[k])};return b;
 }));
 [...$('looks').children].forEach((b,k)=>b.setAttribute('aria-label',b.title=words[lang].names[k]));
 choose(state.look);
}
async function setup(){
 logo();mountains();window.addEventListener('resize',mountains);
 await Promise.all(Object.values(sprites).flatMap(s=>s.frames.map(async(url,i)=>{
  const img=new Image();img.src='data:image/png;base64,'+url;await img.decode();s.frames[i]=img;
 })));
 for(let k=0;k<5;k++){
  const b=document.createElement('button'),thumb=document.createElement('canvas');
  thumb.width=80;thumb.height=74;
  draw(1.6,{...state,look:k,scene:[2,1,3,0,3][k],sky:3});
  const ctx=thumb.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.drawImage(screenCanvas,36*6,0,88*6,81*6,0,0,80,74);
  b.append(thumb);b.onclick=()=>choose(k);$('looks').append(b);
 }
 for(const k of ['es','en'])$(k).onclick=()=>setLanguage(k);
 await prepareDownload();
 $('scene').onchange=e=>{state.scene=Number(e.target.value);draw(seconds())};
 $('mood').onchange=e=>{
  state.mood=moods[Number(e.target.value)];state.stamp=-10;state.fed=-100;draw(seconds());
 };
 $('how').onclick=()=>$('guide').showModal();$('close').onclick=()=>$('guide').close();
 setLanguage(lang);window.ready=true;
 let last=0;
 function tick(){
  const t=seconds(),active=t-state.stamp<4.5;
  const rate=state.reduced?(active?10:4):active?24:state.mood==='dance'?18:state.mood==='sleep'?6:12;
  if(t-last>=1/rate-.002){draw(t);last=t}
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick)
}
setup();
