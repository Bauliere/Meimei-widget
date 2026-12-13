// The little chalet at the far end of the lake. Each phase of light
// uses the same geometry, so trees and windows stay put when the sky changes.
function landscape(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 120;
  const g = canvas.getContext('2d');
  const colors = [
    // Sky, cloud, sun, rock, mountain snow, forest, water, foreground snow.
    '625f9f 9489c7 e4a5bf ffc4a6 ffdfbb  b398c4 f4adaf ffd2b1 ffefbf  64568c 8d77ae af94c0 f99c95 ffceaa ffe7be  756798 584e80 3a3c69 242b51 141e41  6664a2 b887b2 ffbea5  787eb5 99a2d3 c1c5e5 ffe0cf',
    '456fa5 74a1cf 9bc8e4 bfdeef e8f4ff  95b9dc c9ddf3 f4faff fff9da  385d8f 5279aa 759dcb a9d1e4 ddeeef fffdfa  5d86a7 426688 2b4c71 163753 102640  4286aa 7cb9ce b6e3ed  6995bd 9dc0da d2e4f0 fffdf8',
    '58478f 8d68ad d484a1 ff9979 ffd096  a66699 f38a8b ffbb8c fff2aa  463d7c 695592 9f6699 e47b7f ff9d68 ffdb94  755184 514273 312f61 211f48 101732  89528d dd7e8c ffb67b  67508c 936fb5 b8a1d1 ffb899',
    '0e163d 1c2b60 334480 5861a2 888dc5  243670 394882 5e609d fef2bb  232856 343f72 4d6094 6d80b3 889dd2 b3d8ed  354379 253566 172453 0c1836 080f29  243268 3f569b 7291c2  263c77 395794 5276b1 8baedb'
  ][kind].trim().split(/ +/).map(v => '#'+v);
  const [zenith, sky, horizon, glow, mist, cloud, veil, cloudTop, sun,
    rock, slope, glacier, ice, light, crest, distant, woods, pine, spruce, ink,
    deep, blue, shimmer, drift, shade, snow, rim] = colors;
  const night = kind===3;
  let n = 29187;
  function rand(a=1) { n=(Math.imul(n,1664525)+1013904223)>>>0; return (n/4294967296)*a; }
  function mix(a,b,t) {
    let s='#';
    for (let i=1;i<7;i+=2) s+=Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0');
    return s;
  }
  function rect(x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));
  }
  const dot = (x,y,c) => rect(x,y,1,1,c);
  function line(x,y,x1,y1,c) {
    const m=Math.max(1,Math.abs(x-x1),Math.abs(y-y1));
    for(let i=0;i<=m;i++) dot(Math.round(x+(x1-x)*i/m),Math.round(y+(y1-y)*i/m),c);
  }
  function path(points,x) {
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      if (x<=x1) return Math.round(y0+(y1-y0)*(x-x0)/(x1-x0));
    }
    return points[points.length-1][1];
  }
  // Pixel scanlines avoid outlines from subpixel triangle edges.
  function shape(pts,c) {
    const points=pts.map(([x,y])=>[Math.round(x),Math.round(y)]);
    const ys=points.map(p=>p[1]);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const xs=[];
      for(let k=0;k<points.length;k++){
        const [x0,y0]=points[k], [x1,y1]=points[(k+1)%points.length];
        if((y0<=y&&y<y1)||(y1<=y&&y<y0)) xs.push(x0+(x1-x0)*(y-y0)/(y1-y0));
      }
      xs.sort((a,b)=>a-b);
      for(let j=1;j<xs.length;j+=2){
        const x=Math.round(xs[j-1]);
        rect(x,y,Math.round(xs[j])-x+1,1,c);
      }
    }
  }
  const skyAt = [];
  for(let y=0;y<66;y++){
    const colors=[zenith,sky,horizon,glow,mist];
    const pos=Math.min(3.999,Math.floor(y/2)/7.5),k=Math.floor(pos);
    skyAt[y]=mix(colors[k],colors[k+1],pos-k);
    rect(0,y,160,1,skyAt[y]);
  }
  if(night || kind===0){
    for(let i=0;i<(night?84:21);i++){
      const x=rand(160)|0,y=rand(night?43:22)|0;
      dot(x,y,mix(skyAt[y],crest,.25+rand(.68)));
    }
    for(const [x,y] of (night?[[15,20],[48,7],[66,27],[108,16],[142,10],[152,29]]:[[13,19],[91,8]])){
      line(x-1,y,x+1,y,glacier); line(x,y-1,x,y+1,glacier); dot(x,y,sun);
    }
  }
  const sy=kind===1?23:kind===2?32:28;
  for(let y=Math.max(0,sy-23);y<=sy+23;y++)for(let x=100;x<=146;x++){
    const u=x-123,v=y-sy,d=Math.hypot(u,v);
    if(d<22){
      const strength=Math.floor(8*Math.pow(1-d/22,1.7))/8;
      if(strength>0)dot(x,y,mix(skyAt[y],night?ice:sun,strength*(night ? .28 : .72)));
    }
    if(d<(night?7.2:7.6) && (!night||Math.hypot(u-3,v+2)>6.9))dot(x,y,sun);
  }
  // Scattered lenticular cloud banks, broken into steps and wind streaks.
  n=71;
  function clouds(left,cy,count,scale){
    const lobes=[];
    let x=left;
    for(let j=0;j<count;j++){
      const w=Math.max(2,Math.round(rand(7)*scale+2));
      const h=Math.round((2+rand(6))*scale*(kind===1?1.5:1));
      lobes.push([x,w,h]);x+=Math.max(2,w+rand(4)-1);
    }
    for(let p=Math.floor(left)-10;p<x+10;p++){
      let height=0;
      for(const [cx,w,h] of lobes){
        const r=(p-cx)/w;
        if(Math.abs(r)<1)height=Math.max(height,h*Math.sqrt(1-r*r));
      }
      if(height<.01)continue;
      const a=Math.round(height);
      for(let i=0;i<a;i++){
        const c=i>=a-2?cloudTop:i>=a*.4?veil:cloud;
        rect(p,cy-i,1,1,mix(skyAt[Math.max(0,cy-i)],c,night ? .55 : .85));
      }
    }
    for(let i=0;i<count*2;i++){
      const u=left+rand(x-left+10)-6,v=cy+Math.round(rand(4));
      rect(u,v,2+rand(12),1,mix(skyAt[v],i%2?cloudTop:veil,.64));
    }
  }
  clouds(-3,26,5,1.03); clouds(40,19,6,.69); clouds(78,36,5,1.05);
  clouds(140,24,4,.72); clouds(110,sy+5,3,.32); clouds(7,39,4,.52);
  // Broken slopes at the far, misty end of the lake.
  const back=[[0,45],[14,36],[24,42],[48,34],[66,48],[91,38],[107,48],[116,40],[128,46],[147,36],[160,41]];
  for(let x=0;x<160;x++){
    let y=path(back,x)+(rand(3)|0);
    rect(x,y,1,74-y,mix(mist,glacier,.67));
    rect(x,y,1,rand(3)+1,mix(mist,crest,.53));
  }
  function summit(cx,cy,span,rise) {
    // Right-facing snow and indigo rock on the shadow side.
    function face(c,pts) {shape(pts.map(([x,y])=>[cx+x*span/36,cy+y*rise/34]),c)}
    const outline=[[-36,34],[-23,23],[-22,20],[-16,18],[-13,12],[-10,12],[-6,8],[-5,5],[-3,5],[0,0],[4,5],[6,6],[10,12],[13,12],[18,19],[22,21],[24,25],[29,27],[36,34]];
    face(rock,outline);
    face(slope,outline.slice(0,10).concat([[1,9],[-5,14],[-11,27],[-8,18],[-13,21],[-18,23],[-25,32],[-20,30],[-24,34]]));
    face(glacier,[[-24,25],[-16,18],[-13,12],[-10,12],[-6,8],[-5,5],[-3,5],[0,0],[3,7],[-4,10],[-10,18],[-8,13],[-14,16],[-13,14]]);
    face(ice,outline.slice(9).concat([[18,33],[12,26],[14,32],[6,28],[4,31],[-1,23],[-5,26],[0,16],[-3,16],[2,8]]));
    face(light,[[0,0],[4,5],[6,6],[10,12],[13,12],[18,19],[15,17],[18,22],[12,16],[10,16],[14,23],[8,16],[10,22],[4,12],[7,15],[3,7],[2,9]]);
    face(crest,[[-5,7],[-3,5],[0,0],[4,5],[6,6],[10,13],[4,8],[2,5],[2,8],[-1,3]]);
    face(slope,[[6,11],[14,22],[21,27],[22,30],[29,35],[15,34],[13,26],[10,21],[13,23]]);
    face(glacier,[[2,12],[6,18],[6,21],[10,28],[7,28],[5,23],[3,25],[4,19],[2,17],[-2,21]]);
    face(slope,[[0,20],[2,22],[4,30],[2,27],[-2,34],[-6,34],[-3,29]]);
    face(rock,[[-9,21],[-8,19],[-10,30],[-15,34],[-13,27]]);
    face(light,[[17,20],[21,22],[23,25],[27,27],[25,27],[23,26],[24,30],[20,25]]);
    face(ice,[[-18,21],[-13,14],[-11,14],[-14,16]]);
  }
  summit(58,38,40,31);summit(102,42,37,29);summit(28,28,41,37);
  summit(140,32,36,35);summit(-4,41,38,29);
  // Three forest layers. A silver shoreline breaks in front of the foothills.
  function ridge(points,c,h) {
    for(let x=0;x<160;x++){
      const y=path(points,x)-(rand(h)|0);
      rect(x,y,1,79-y,c);
      if(x%4===0)rect(x,y-1,1,3,c);
    }
  }
  ridge([[0,49],[17,56],[44,63],[71,66],[106,56],[114,55],[138,63],[160,48]],distant,3);
  ridge([[0,56],[13,61],[48,69],[72,71],[124,64],[143,59],[160,57]],woods,4);
  ridge([[0,68],[21,71],[51,74],[91,75],[131,69],[151,66],[160,64]],pine,5);
  function fir(x,base,h,scale,bark,leaf,cap){
    const top=base-h;
    rect(x,top,1,h,bark);
    if(h>23)rect(x-1,top+7,2,h-7,bark);
    const step=h>23?5:3;
    for(let j=1;j<h-3;j+=step){
      const y=top+j,w=1+Math.floor(scale*(.45+j/h)*h*.135);
      for(let dir of [-1,1]){
        const wide=w+(rand(3)|0)-1;
        const t=rand(2)|0;
        for(let k=0;k<=wide;k++){
          const py=y+Math.floor(k*.69)+t;
          const px=x+dir*k;
          rect(px,py,1,step+(rand(2)|0)-Math.floor(k*.38),bark);
          rect(px,py,1,Math.max(1,step-2),leaf);
          if(cap && (k<wide||rand(1)<.35)){
            rect(px,py,1,h>27?2:1,cap);
            if(k===wide-1||k===1)dot(px,py-1,cap);
          }
          if(k===wide)dot(px+dir,py+1,leaf);
        }
      }
    }
    dot(x,top,cap||leaf);
  }
  for(let x=1;x<160;x+=4+(rand(5)|0)){
    const h=6+Math.floor(rand(7)+Math.abs(x-80)/10);
    fir(x,78,h,.95,pine,woods,null);
  }
  // Ripples with tree silhouettes and a low stripe of reflected light.
  for(let y=78;y<97;y++){
    rect(0,y,160,1,mix(blue,deep,(y-78)/20));
    for(let i=0;i<32;i++)rect(rand(160),y,1+rand(9),1,i%4?blue:shimmer);
    if(y<84)for(let i=0;i<21;i++)rect(rand(160),y,rand(9),1,mix(deep,pine,.47));
    rect(119+rand(7),y,2+rand(6),1,shimmer);
    if(y%3!==0)rect(120+rand(6),y,1+rand(5),1,mix(shimmer,sun,night ? .4 : .7));
  }
  shape([[0,73],[27,74],[44,72],[54,77],[64,79],[40,80],[12,80],[0,79]],shade);
  rect(0,78,48,1,woods);rect(2,79,34,1,pine);
  fir(43,77,26,1.02,spruce,pine,drift);
  fir(13,76,22,.85,spruce,pine,drift);
  // Lantern house. Chimney top (30,61), offset from the roof's snowy crest.
  const ember=night?'#ffc369':'#ffd782',wood=night?'#552d45':'#925155',plank=night?'#74393d':'#b75d4c';
  if(night||kind===2)for(let i=0;i<10;i++)rect(17+rand(16),80+rand(6),1+rand(3),1,mix(blue,ember,.31));
  rect(17,68,18,9,ink);rect(18,69,8,7,plank);rect(27,69,7,7,wood);
  rect(17,76,18,1,ink);
  for(let j of [70,73,75])rect(18,j,16,1,mix(ink,wood,.66));
  rect(19,71,4,4,ink);rect(20,72,2,2,ember);rect(20,72,1,1,sun);
  rect(24,71,2,5,ink);dot(24,73,ember);
  rect(28,71,5,4,ink);rect(29,72,3,2,ember);line(30,72,30,73,plank);
  shape([[15,70],[22,63],[31,63],[37,70]],ink);
  shape([[17,70],[22,65],[27,70]],wood);
  shape([[22,63],[31,63],[36,69],[28,69]],drift);
  shape([[21,64],[31,64],[35,68],[26,68]],snow);
  line(15,69,21,63,snow);line(16,69,22,63,rim);
  line(22,63,28,69,rim);line(22,63,31,63,rim);line(27,68,35,68,snow);
  rect(29,61,3,5,ink);rect(30,62,1,3,wood);rect(29,61,3,1,rim);
  rect(21,68,2,1,ember);
  rect(18,77,9,1,mix(snow,ember,.74));rect(30,77,5,1,snow);
  if(night || kind===2) {
    for(let i=0; i<5; i++){
      const x=i%2?20:29;
      rect(x+(rand(4)|0)-1,80+i,2,1,mix(blue,ember,.6));
    }
  }
  // Flanking spruces in front of the lake.
  n=2589;
  fir(141,90,25,1.02,spruce,pine,drift);
  fir(155,92,48,.88,ink,spruce,drift);
  fir(147,95,32,.96,ink,spruce,shade);
  fir(3,95,49,.92,ink,spruce,drift);
  fir(10,94,23,.9,ink,pine,shade);
  fir(159,94,25,1.24,ink,pine,shade);
  // Snowbank. Dark contours run toward the two lower corners.
  const bank=[[0,84],[14,89],[23,90],[36,92],[64,93],[87,91],[116,93],[139,88],[145,86],[160,85]];
  for(let x=0;x<160;x++){
    const y=path(bank,x);
    rect(x,y,1,120-y,shade);rect(x,y,1,4,snow);dot(x,y,rim);
  }
  shape([[0,90],[21,95],[16,95],[50,99],[81,103],[135,92],[160,90],[160,120],[0,120]],snow);
  shape([[0,95],[33,100],[10,100],[31,107],[42,107],[68,114],[95,116],[109,109],[138,104],[116,105],[160,94],[160,120],[0,120]],shade);
  for(let i=0;i<87;i++){
    const x=rand(160), y=94+rand(26);
    rect(x,y,1+rand(5),1,i%4?mix(snow,shade,.6):rim);
  }
  shape([[0,102],[18,110],[12,110],[43,118],[83,119],[113,118],[133,114],[127,114],[160,100],[160,120],[0,120]],drift);
  for(let [x,y,dir] of [[7,108,-1],[2,107,-1],[150,108,1],[158,105,1],[15,113,-1],[145,113,1]]){
    for(let j=0;j<5;j++){
      const height=2+Math.trunc(rand(7));
      const px=x+Math.floor(rand(6)-3),end=px+dir*Math.floor(rand(4));
      line(px,y,end,y-height,pine);
      rect(end-1,y-height-1,3,2,shade);dot(end,y-height-1,rim);
    }
    rect(x-3,y,7,1,woods);
  }
  return canvas;
}
