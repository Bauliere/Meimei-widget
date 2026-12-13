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
  sub:'Abre el regalo junto a Meimei. Toca su patita para chocar los cinco o acaríciale la cabeza.',
  more:'Toca el plato para elegir un menú. Si duerme, tócale la cabeza dos veces o desliza el dedo para ver sus sueños.',
  scene:'Hora del día',scenes:['Amanecer','Día','Atardecer','Noche'],
  mood:'Estado de Meimei',moods:['Feliz','Con hambre','Triste','Enojado','Bailando','Sin pilas','Dormido','Sin energía'],
  install:'Abrir en OmaLauncher',file:'Descargar .owl',how:'Cómo jugar',close:'Cerrar',
  tips:['Cabeza|Acariciar','Patita|Chocar los cinco','Nariz|Hacer cosquillas','Plato|Elegir comida','Estambre|Jugar','Refugio|Dormir o despertar','Arriba a la izquierda|Cambiar paisaje','Arriba a la derecha|Cambiar efectos','Día|Ver recuerdos','Centro de la barra|Abrir álbum','Corazón|Ajustar movimiento'],
  note:'Recibe 14 regalos, uno al día a las 5 a. m. Cuida a Meimei tres días a la misma hora o repite un plato. Toca Día para ver u olvidar sus recuerdos. En la demo puedes avanzar los días. Recarga para empezar de cero.',
  controls:'Toca a Meimei. Pulsa Intro para ver los controles.',
  next:'Siguiente día',all:'Ver los 14',back:'Volver',preview:'Vista libre',place:'Paisaje',gift:'Abrir regalo',locked:'Por descubrir'
 },
 en:{
  sub:'Open the gift beside Meimei. Tap the raised paw for a high five or stroke that fluffy head.',
  more:'Tap the bowl to pick a dish. During a nap, tap twice to wake Meimei or stroke that fluffy head to see a dream.',
  scene:'Time of day',scenes:['Sunrise','Day','Sunset','Night'],
  mood:'Meimei’s mood',moods:['Happy','Hungry','Sad','Grumpy','Dancing','Low power','Asleep','No energy'],
  install:'Open in OmaLauncher',file:'Download .owl',how:'How to play',close:'Close',
  tips:['Head|Pet','Paw|High five','Nose|Tickle','Bowl|Choose food','Yarn|Play','Shelter|Nap or wake up','Top left|Change scenery','Top right|Change effects','Day|See memories','Middle of bar|Open album','Heart|Adjust motion'],
  note:'Collect 14 gifts, one each day at 5 a.m. Visit at the same time on three days or serve a dish twice. Tap Day to see or erase memories. In the demo you can skip days. Reload to start over.',
  controls:'Tap Meimei. Press Enter for controls.',
  next:'Next day',all:'See all',back:'Back',preview:'Free preview',place:'Scenery',gift:'Open gift',locked:'Locked'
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
const moods=['calm','hungry','sad','angry','dance','tired','sleep','drained'];
const actions=['pet','five','boop','menu','play','nap','place','sky','stats','album','motion'];
// The demo compresses the wait between days. A separate free preview does
// not advance the visitor's album or change the device's saved state.
function blankMemory(){
 return {care:[],tastes:[],visits:[0,0,0,0],latest:[0,0,0,0]};
}
function mostRecentMode(list,minCount,fallback){
 let best=fallback,peak=minCount-1;
 for(const id of list){
  const n=list.filter(k=>k===id).length;
  if(n>peak){best=id;peak=n}
 }
 return best;
}
function remember(s,kind){
 s.care=[kind,...s.care].slice(0,8);
 if(kind===3)s.tastes=[s.dishId,...s.tastes].slice(0,8);
 const i=s.scene;
 if(s.latest[i]<s.day){
  s.visits[i]=s.day-s.latest[i]>7?1:min(7,s.visits[i]+1);
  s.latest[i]=s.day;
 }
}
const state={...blankMemory(),journal:false,confirming:false,deck:[11,12,13,9,10,5,7,6,8,1,2,0,3,4],look:11,oldLook:0,place:0,sky:0,scene:3,day:1,move:0,
 side:0,act:'',stamp:-10,mood:'calm',bond:0,manual:false,unlocked:1,visibleCount:0,
 tray:false,dishId:0,course:0,peekAt:-10,weakUntil:0,album:false,pending:true,meals:0,pets:0,games:0,fives:0,fed:-100,reduced:prefersQuiet.matches};
let saved=null;
const seconds=()=>performance.now()/1000+1;
function draw(time,s=state){
 const {tray,course,dishId,look,oldLook,deck,manual,place,pending,unlocked,visibleCount,album,sky,scene,day,move,side,act,stamp,mood,bond,meals,pets,games,fives,reduced}=s;
 const asleep=mood==='sleep',age=time-stamp,active=age>=0&&age<(act==='peek'?3:act==='stats'?4.5:act==='play'?3:act==='gift'?2.6:2.45);
 const w=words[lang],str=w,weather=sky||[2,3,1,3,3,2,3][(day-1)%7];
 const dayText=w.day+' '+day,scoreText=bond>999?'999+':String(bond);
 const summary=[w.meals+' '+meals,w.pets+' '+pets,w.games+' '+games,w.fives+' '+fives];
 const {journal,confirming}=s;
 const favorite=mostRecentMode(s.tastes,2,-1),trait=mostRecentMode(s.care,3,0);
 const routine=s.visits.map((count,i)=>count>=3&&day-s.latest[i]<=7);
 const familiar=routine[scene],lovesMeal=favorite===dishId;
 const familiarText=w.periods[familiar?scene:routine.indexOf(true)]||w.waiting;
 const favoriteText=w.dishes[favorite]||w.learning;
 const greeting=familiar&&!pending&&mood==='calm'&&!active&&!tray&&!album&&!journal&&time%16<3.6;
 const craving=favorite>=0?favorite:scene*5+(day+meals)%5;
 const skyNames=place===3?w.lunar:place===4?w.water:w.weather;
 const statusText=journal?(confirming?w.erase:w.memories):greeting?w.greet[trait]:tray?w.menus[course]:album?(active&&act==='locked'?(pending?w.open:w.tomorrow):w.album+' '+visibleCount+'/'+deck.length):
  active?(act==='feed'&&age<1.45?w.dishes[dishId]:act==='gift'?w.gift+' '+unlocked+'/'+deck.length:act==='place'?w.places[place]:act==='choose'||act==='close'?'Meimei':
  act==='sky'?skyNames[sky]:act==='erased'?w.erased:act==='feed'&&lovesMeal?w.yummy:
  act==='motion'?(reduced?w.quiet:w.lively):w.responses[act][move]):mood==='calm'?'Meimei':w.moods[mood];
 g.setTransform(6,0,0,6,0,0);g.imageSmoothingEnabled=false;
@SCENE@
}
const busy=()=>state.act==='gift'&&seconds()-state.stamp<1;
function action(act,x=80){
 const s=state,t=seconds(),sleeping=s.mood==='sleep';
 if(busy())return;
 s.journal=['stats','confirm','cancel'].includes(act);
 s.confirming=act==='confirm';
 if(act==='erased')Object.assign(s,blankMemory());
 if(act==='gift'){
  if(!s.pending)return;
  s.pending=false;s.manual=false;s.visibleCount=s.unlocked;s.look=s.deck[s.unlocked-1]
 }
 s.album=act==='album'||act==='locked';
 if(act==='place')s.place=(s.place+1)%5;
 if(act==='menu'){
  if(t-s.fed<60&&!saved)act='full';
  else s.course=s.scene;
 }
 s.tray=act==='menu'||act==='cycle';
 if(act==='cycle')s.course=(s.course+1)%4;
 if(act==='peek'){
  s.side=x<80?-1:1;
  if(t-s.peekAt<3){act='rouse';s.mood='drained';s.weakUntil=t+600}
  s.peekAt=act==='peek'?t:-10;
 }
 if(['nap','wake','dream','feed'].includes(act))s.peekAt=-10;
 if(act==='feed'&&t-s.fed<60&&!saved)act='full';
 if(act==='nap'&&sleeping)act='wake';
 if((act==='pet'||act==='boop')&&sleeping)act='dream';
 if(act==='boop')s.bond++;
 if(act==='feed'){
  s.meals++;s.fed=t;s.bond+=s.dishId===mostRecentMode(s.tastes,2,-1)?4:3;s.mood='calm';
  remember(s,3);
 }
 if(act==='play'||act==='five')remember(s,2);
 if(act==='dream'||act==='pet')remember(s,1);
 if(act==='play'){s.games++;s.bond+=2}
 if(act==='five'){s.fives++;s.bond++}
 if(act==='dream'||act==='pet'){s.pets++;s.bond++;s.side=x<80?-1:1}
 if(act==='nap')s.mood='sleep';
 if(['wake','five','play'].includes(act)&&sleeping)s.mood='calm';
 if(act==='motion')s.reduced=!s.reduced;
 if(act==='sky')s.sky=(s.sky+1)%4;
 s.stamp=t;s.act=act;s.move=(s.move+1)%3;
 refresh();
 $('mood').selectedIndex=moods.indexOf(s.mood);
 draw(t);
}
function tap(x,y){
 if(busy())return;
 if(state.journal){
  const erase=y>=74&&y<102&&x>=86&&x<150;
  action(erase?(state.confirming?'erased':'confirm'):(state.confirming?'cancel':'close'));
  return;
 }
 if(state.tray){
  if(y>=104&&x>=40&&x<123)action('cycle');
  else if(y>=73&&y<104){
   state.dishId=state.course*5+floor(x/32);
   action('feed');
  }else action('close');
  return;
 }
 if(state.album){
  const col=floor(x/32),row=floor((y-9)/31),i=row*5+col;
  if(col<0||col>=5||row<0||row>=3||i>=state.deck.length)action('close');
  else if(i<state.visibleCount)choose(i);
  else action('locked');
  return;
 }
 const act=y>=104?(x<40?'stats':x<123?'album':'motion'):
  state.pending&&x>=122&&y>=38&&y<75?'gift':
  x>=112&&y>=73?'menu':x<36&&y>=79?'play':x<35&&y>=49?'nap':
  state.mood==='sleep'&&x>=36&&x<120&&y>=10?'peek':
  x>=32&&x<73&&y>=56?'five':x>=73&&x<87&&y>=47&&y<58?'boop':
  x<40?'place':x>119||y<10?'sky':'pet';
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
 if(!e.isPrimary||!hold||busy()||state.journal||state.album||state.tray)return;
 const {x,y}=pos(e);
 if(x<32||x>126||y<6||y>=74||abs(x-hold.x)<3&&!hold.drag)return;
 if(!hold.drag)action(state.mood==='sleep'?'dream':'pet',x);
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
 if(busy())return;
 if(i===state.visibleCount&&state.pending){action('gift');return}
 if(i>=state.visibleCount)return;
 state.manual=true;state.look=state.deck[i];state.album=false;action('choose');
}
function advance(){
 const s=state;
 const count=s.deck.length;
 s.day++;s.journal=false;s.fed=-100;s.tray=false;s.manual=false;s.album=false;s.act='';s.stamp=-10;
 s.place=[3,4,0,1,2,1,0,4,2,3][(s.day-1)%10];
 if(s.day<=count){
  s.oldLook=s.deck[s.day-2];s.look=s.deck[s.day-1];
  s.pending=true;s.visibleCount=s.day-1;s.unlocked=s.day;
 }else{
  s.pending=false;s.visibleCount=count;
  if((s.day-count-1)%count===0){
   const last=s.round?s.round[count-1]:s.deck[count-1];
   s.round=[...s.deck];
   for(let i=count-1;i>0;i--){
    const j=floor(Math.random()*(i+1));[s.round[i],s.round[j]]=[s.round[j],s.round[i]];
   }
   if(s.round[0]===last)[s.round[0],s.round[1]]=[s.round[1],s.round[0]];
  }
  s.look=s.round[(s.day-count-1)%count]
 }
 refresh();draw(seconds());
}
function free(){
 if(saved){Object.assign(state,saved);saved=null}
 else{
  saved=structuredClone(state);
  Object.assign(state,{visibleCount:state.deck.length,unlocked:state.deck.length,pending:false,manual:true});
 }
 state.journal=false;state.album=false;state.tray=false;state.stamp=-10;state.act='';refresh();draw(seconds());
}
function refresh(){
 const l=locales[lang],w=words[lang],s=state;
 $('counter').textContent=saved?l.preview:w.day+' '+String(s.day).padStart(2,'0')+' · '+s.visibleCount+'/'+s.deck.length;
 $('next').textContent=l.next+' →';
 $('next').hidden=!!saved;
 $('sub').textContent=s.journal?(lang==='es'?'Meimei aprende con los últimos ocho cuidados y platos. Tras tres días en la misma franja reconoce tus visitas.':'Meimei learns from the last eight care actions and dishes. Visit at the same time of day on three days to build a routine.'):s.tray?(lang==='es'?'Elige un platillo o toca el nombre del menú para cambiar el horario. En vista libre puedes probarlos todos.':'Choose a dish or tap the menu name to change meals. Free preview lets you try them all.'):s.pending?l.sub:l.more;
 $('free').textContent=saved?l.back:l.all;
 $('place').selectedIndex=s.place;
 $('scene').selectedIndex=s.scene;
 $('mood').selectedIndex=moods.indexOf(s.mood);
 for(const [i,b] of [...$('looks').children].entries()){
  if(i>=s.deck.length)continue;
  const revealed=i<s.visibleCount, box=!revealed&&i===s.visibleCount&&s.pending;
  b.disabled=!revealed&&!box;
  b.title=(box?l.gift:revealed?'Meimei':l.locked)+' · '+(i+1);
  b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-pressed',revealed&&s.deck[i]===s.look);
  b.classList.toggle('box',box);
  const ctx=b.firstChild.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.clearRect(0,0,80,68);
  if(revealed){
   ctx.fillStyle=['#735174','#584c80','#415e81'][i%3];ctx.fillRect(0,0,80,68);
   ctx.drawImage(sprites.portrait.frames[s.deck[i]],0,2,80,65);
  }else if(box){
   for(const key of ['giftBox','giftLid'])ctx.drawImage(sprites[key].frames[0],12,5,56,54);
  }else{
   ctx.fillStyle='#948ba9';ctx.fillRect(31,18,18,22);ctx.clearRect(35,22,10,12);
   ctx.fillRect(27,30,26,19);ctx.fillStyle='#c1b2ca';ctx.fillRect(27,30,26,4);
   ctx.clearRect(38,36,4,8);
  }
 }
}
function setLanguage(language){
 lang=language;
 document.documentElement.lang=lang;
 const l=locales[lang];
 for(const k of ['es','en'])$(k).setAttribute('aria-pressed',k===lang);
 $('download').textContent=android?l.install:l.file;
 $('head').textContent=$('howtext').textContent=l.how;
 $('note').textContent=l.note;
 $('close').setAttribute('aria-label',l.close);
 screenCanvas.setAttribute('aria-label',l.controls);
 l.places=words[lang].places;
 for(const k of ['place','scene','mood']){
  $(k).setAttribute('aria-label',l[k]);
  $(k).replaceChildren(...l[k+'s'].map((text,j)=>new Option(text,String(j))));

 }
 $('tips').replaceChildren(...l.tips.map((line,k)=>{
  const b=document.createElement('button'),[obj,doIt]=line.split('|');
  b.innerHTML='<b>'+obj+'</b><span>'+doIt+' ↗</span>';
  b.onclick=()=>{$('guide').close();action(actions[k])};return b;
 }));
 refresh();draw(seconds());
}
async function setup(){
 logo();mountains();window.addEventListener('resize',mountains);
 await Promise.all(Object.values(sprites).flatMap(s=>s.frames.map(async(url,i)=>{
  const img=new Image();img.src='data:image/png;base64,'+url;await img.decode();s.frames[i]=img;
 })));
 for(let k=0;k<state.deck.length;k++){
  const b=document.createElement('button'),thumb=document.createElement('canvas');
  thumb.width=80;thumb.height=68;
  b.append(thumb);b.onclick=()=>choose(k);$('looks').append(b);
 }
 const all=document.createElement('button');all.id='free';all.onclick=free;$('looks').append(all);
 $('next').onclick=()=>saved?free():advance();
 $('place').onchange=e=>{state.place=Number(e.target.value);draw(seconds())};
 for(const k of ['es','en'])$(k).onclick=()=>setLanguage(k);
 await prepareDownload();
 $('scene').onchange=e=>{state.scene=Number(e.target.value);if(state.tray)state.course=state.scene;draw(seconds())};
 $('mood').onchange=e=>{
  state.mood=moods[Number(e.target.value)];state.stamp=-10;state.fed=-100;state.peekAt=-10;
  state.journal=false;state.tray=false;state.album=false;state.weakUntil=0;refresh();draw(seconds());
 };
 $('how').onclick=()=>$('guide').showModal();$('close').onclick=()=>$('guide').close();
 setLanguage(lang);window.ready=true;
 let last=0;
 function tick(){
  const t=seconds(),active=t-state.stamp<4.5;
  if(state.mood==='drained'&&state.weakUntil>0&&t>=state.weakUntil){
   state.mood='calm';state.weakUntil=0;refresh()
  }
  const rate=state.reduced?(active?10:4):active?24:state.mood==='dance'?18:state.mood==='sleep'?6:12;
  if(t-last>=1/rate-.002){draw(t);last=t}
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick)
}
setup();
