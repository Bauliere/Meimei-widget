// A lunar outpost. All geometry is on the 160 x 120 grid.
function moonScene(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 120;
  const g = canvas.getContext('2d');
  const {abs, floor, round, sin, cos, sqrt, hypot, max, min, atan2, asin, PI} = Math;
  const palette = s => s.split(/ +/).map(c => '#'+c);
  const [sky, haze, cloud, skyLight, star, dark, deep, rock, shade, dust, lit, rim, edge] = palette([
    '080a24 191946 37386b 645399 f093ba 151531 292954 42406b 625c86 9587a6 bca3b6 f9a89f fff1c7',
    '050a21 102447 213e74 2464a0 55baef 161830 222f4f 3b4b72 637398 9ba8bd cdd3db 8edbea f4fcff',
    '0b071e 231039 432061 753774 f5819d 150f27 2d1e4e 4b376c 755885 a682a0 d1a0ad ff917e ffd5a5',
    '02051b 101437 242457 354b82 6cb5ea 0b0e2a 182040 263559 3b4974 576699 728db6 598ec6 b1ecff'
  ][kind]);
  let seed = 84719;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function box(x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(round(x),round(y),w,h);
  }
  function dot(x,y,c) { box(x,y,1,1,c); }
  function line(x,y,X,Y,c) {
    const steps=max(abs(X-x),abs(Y-y),1);
    for (let i=0;i<=steps;i++) dot(x+(X-x)*i/steps,y+(Y-y)*i/steps,c);
  }
  function oval(x,y,rx,ry,c) {
    for (let j=-ry;j<=ry;j++) {
      const w=floor(rx*sqrt(1-j*j/(ry*ry))+.3);
      box(x-w,y+j,w*2+1,1,c);
    }
  }
  function blend(a,b,t) {
    let s='#';
    for(let i=1;i<7;i+=2){
      const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
      s+=round(x+(y-x)*t).toString(16).padStart(2,'0');
    }
    return s;
  }
  function ramp(a,b,steps){
    return Array.from({length:steps+1},(_,i)=>blend(a,b,i/steps));
  }
  // A faint band of stars crosses the sky behind Earth.
  const nightfall=[...ramp(sky,haze,12),...ramp(haze,cloud,7).slice(1),...ramp(cloud,skyLight,5).slice(1)];
  for(let y=0;y<72;y++)for(let x=0;x<160;x++){
    const distance=abs(y-39+x*.33-3*cos(x*.16));
    const veil=max(0,1-distance/16);
    const horizon=19*(y/66)**2;
    const mist=veil*(2.5+cos(x*.2)+cos(y*.45)+random()*4);
    const tone=min(24,round(horizon+mist+random()*.45));
    dot(x,y,nightfall[tone]);
  }
  const stars=[skyLight,skyLight,star,'#ddd4ff','#8abbe9','#ffeabd'];
  for(let i=0;i<215;i++){
    const x=floor(random()*160),y=floor(random()*55);
    dot(x,y,stars[i%stars.length]);
  }
  for(const [x,y] of [[10,15],[27,25],[53,9],[98,16],[110,39],[39,6],[155,5],[8,39]]){
    const r=x===10||x===98?2:1;
    line(x-r,y,x+r,y,star);
    line(x,y-r,x,y+r,star);
    dot(x,y,'#fffde6');
  }

  // Orthographic projection of the Atlantic, turning as the light changes.
  // Small hand-plotted coastlines use longitude and latitude in degrees.
  const continents=[
    [-169,69,-144,71,-130,70,-109,74,-86,73,-78,63,-94,59,-79,51,-69,60,-55,52,-60,45,-74,40,-80,32,-81,25,-85,30,-94,29,-98,21,-90,19,-87,22,-88,16,-79,8,-84,9,-92,15,-105,20,-115,30,-124,42,-122,50,-134,58,-150,61,-164,57],
    [-79,9,-71,12,-62,10,-50,2,-48,-2,-35,-6,-40,-19,-50,-26,-55,-35,-64,-42,-66,-54,-72,-51,-75,-37,-71,-20,-81,-6],
    [-56,60,-65,68,-72,76,-48,83,-14,82,-21,70,-44,60],
    [-17,15,-16,25,-6,36,12,37,32,31,41,13,51,11,42,-1,40,-17,32,-30,20,-35,12,-24,10,2,2,6,-9,5],
    [-10,36,-8,44,-1,44,-5,49,8,53,24,55,12,59,6,58,15,69,28,72,33,66,62,71,101,72,129,61,153,61,144,47,123,38,119,23,106,11,99,16,91,23,77,8,69,22,57,26,51,16,43,12,34,30,25,39,14,44,11,43,6,43,2,37],
    [-10,51,-4,59,1,52],[-24,64,-21,67,-13,65],[-84,23,-75,20,-80,20],
    [43,-16,50,-13,47,-25,44,-24]
  ];
  function inside(poly,x,y) {
    let hit=false;
    for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2) {
      const x1=poly[i],y1=poly[i+1],x2=poly[j],y2=poly[j+1];
      if ((y1>y)!==(y2>y) && x < x1+(x2-x1)*(y-y1)/(y2-y1)) hit=!hit;
    }
    return hit;
  }
  const cx=136,cy=22,radius=18.5;
  const ocean=palette('162953 17487f 196bb7 2e93d7 59ccee');
  const grass=palette('184160 1a727f 37a584 81cc85 b9de87');
  const sand=palette('5e5371 927c83 bfa57b e9ce92 f8eca2');
  const ice=palette('425d97 6699bc a1d2e7 d1eeed fffff1');
  const lightAngle=[.86,.17,-.91,-1.78][kind];
  const air=ramp(haze,kind===2?'#e7a9d8':'#6af4ff',7);
  for(let y=-23;y<=23;y++)for(let x=-23;x<=23;x++){
    const d=hypot(x,y);
    if(d>23)continue;
    const u=x/radius,v=-y/radius;
    const z=sqrt(max(0,1-u*u-v*v));
    const sun=sin(lightAngle)*u+cos(lightAngle)*z+v*.24;
    if(d>radius){
      const halo=floor(max(0,(23-d)/4.5)**2*6);
      if(halo>0)dot(cx+x,cy+y,air[max(0,halo-(sun<0?2:0))]);
      continue;
    }
    const lat=asin(v)*180/PI;
    const lon=atan2(u,z)*180/PI+[-52,-34,-23,-46][kind];
    const land=continents.some(poly=>inside(poly,lon,lat));
    const shadow=round(max(0,min(4,1.3+sun*2.6+v*.3)));
    const arid=land && lon>-18 && lat>14 && lat<34;
    const polar=abs(lat)>65 || (lon<-22 && lon>-65 && lat>61);
    const base=polar?ice:arid?sand:land?grass:ocean;
    const eddy=sin(u*10+v*3)+sin((v+u*.2)*19+cos(u*5));
    const vapor=eddy+sin(v*25+sin(u*11)+kind)*.6;
    const cloudy=vapor>1.24 || v>.79;
    let c=cloudy?ice[shadow]:base[shadow];
    if(!land && !cloudy && d>radius-2 && sun>0)c=ocean[4];
    if(sun<-.06)c=cloudy?'#364878':land?'#203656':'#142450';
    if(land && sun<-.08 && !cloudy && (x*3+y*5)%13===0)c='#f9bc68';
    if(d>radius-.85)c=sun<-.2?'#3b6d9b':sun<.2?'#81c7ee':'#bdfeff';
    dot(cx+x,cy+y,c);
  }
  // Jagged peaks and the low, grazing light of the sun on the regolith.
  function range(points,base,face,glint,cut) {
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x++){
        const b=(x-x0)/(x1-x0);
        const y=round(y0+(y1-y0)*b+random()*1.6);
        const facing=(y1<y0)!==(kind===2||kind===3);
        const h=round((1-b)*5+random()*3);
        box(x,y,1,76-y,base);
        box(x,y,1,facing?h:2,facing?face:cut);
        if(facing||random()>.56)dot(x,y,glint);
        if(facing&&random()<.45)line(x,y+1,x-3,y+5,face);
      }
    }
  }
  range([[0,44],[8,40],[18,49],[24,47],[39,38],[51,51],[63,47],[70,42],[92,46],[104,37],[114,49],[122,45],[131,52],[143,47],[150,51],[160,41]],rock,shade,star,deep);
  range([[0,46],[12,56],[18,50],[25,56],[38,51],[52,55],[63,51],[89,57],[107,49],[116,54],[123,50],[138,59],[151,53],[160,48]],deep,rock,rim,dark);
  range([[0,55],[9,61],[19,59],[39,64],[43,60],[67,62],[105,59],[121,62],[128,57],[137,63],[145,60],[153,63],[160,56]],dark,rock,lit,deep);
  const floorColors=ramp(shade,dust,6);
  for(let y=65;y<120;y++){
    const width=round(2*sin(y*.4));
    box(0,y,160,1,floorColors[min(6,max(0,round((y-65)/5)+width))]);
  }
  for(let i=0;i<146;i++){
    let x=floor(random()*160),y=66+floor(random()*44);
    const w=1+floor(random()*4);
    box(x,y,w,1,[shade,lit,rock,dust][i%4]);
  }
  function crater(x,y,w,h){
    oval(x,y,w+1,h+1,shade);
    oval(x,y-1,w+1,h+1,lit);
    oval(x,y,w,h,deep);
    oval(x-1,y+1,w-1,h-1,rock);
    box(x-floor(w*.5),y+h,round(w*.92),1,shade);
    box(x-floor(w*.35),y+h+1,round(w*.7),1,lit);
    line(x-w,y-1,x-w+2,y-2,rim);
  }
  for (const c of [[5,71,6,2],[50,68,10,2],[142,72,11,3],[113,67,4,2],[141,96,7,3],[8,101,12,5],[38,91,4,2],[121,91,5,2],[106,115,15,4],[56,106,10,3],[161,83,8,3]]) crater(...c);
  for(const [x,y,w] of [[3,85,6],[12,81,3],[35,97,4],[159,93,6],[149,79,3],[130,76,3],[49,78,4],[119,80,5]]){
    box(x-w,y,w*2+3,1,rock);
    box(x-w+1,y-2,w+3,2,deep);
    box(x-w+1,y-3,w,2,shade);
    box(x-w+2,y-4,w-1,1,lit);
    dot(x-w+1,y-3,rim);
  }
  // Little tracks between the hatch and Meimei.
  for(let q=0;q<10;q++){
    const x=22+q*2,y=77+floor(q*1.55)+q%2*3;
    box(x,y+1,2,1,lit);box(x,y,2,1,rock);
  }
  // Landing cabin, thermal foil panels, telescope, ladder and splayed legs.
  const gold='#f0a04b',shine='#ffdc78',copper='#ae5140',ink='#14112a';
  const white=kind===3?'#99b7e1':'#fff3dc';
  const steel=kind===3?'#5172b5':'#a3abc7';
  const glass=kind===3?'#ffc951':'#39beec';
  oval(22,75,18,2,rock);box(6,74,31,1,deep);
  for(const dir of [-1,1]){
    const a=22+dir*7,b=22+dir*14;
    line(a,65,b,74,ink);line(a,64,b,73,white);
    line(a,69,b,73,ink);line(a,68,b,72,gold);
    box(b-3,74,7,2,ink);box(b-2,74,5,1,shine);
  }
  box(17,67,11,5,ink);box(19,68,7,2,copper);box(18,70,9,1,gold);
  box(11,60,23,9,ink);box(12,61,21,7,copper);
  box(12,62,20,4,gold);box(13,61,18,2,shine);
  for (const x of [13,18,25,30]){
    line(x,62,x+2,65,copper);line(x+2,65,x,67,shine);
  }
  box(13,51,19,11,ink);box(15,49,15,12,ink);box(17,47,11,3,ink);
  box(14,52,17,9,steel);box(16,50,13,10,white);box(18,48,9,3,white);
  box(15,52,14,5,white);
  box(16,52,6,5,ink);box(23,52,6,5,ink);
  box(17,53,4,3,glass);box(24,53,4,3,glass);
  line(17,54,18,53,'#fff5bf');line(24,54,25,53,'#fff5bf');
  box(14,58,17,1,copper);box(16,58,12,1,'#f66a55');
  box(19,59,6,10,ink);box(20,60,4,7,steel);box(21,61,2,3,glass);
  for(let i=0;i<4;i++)box(20,67+i*2,4,1,white);
  line(19,67,19,74,ink);line(24,67,24,74,ink);
  line(27,49,31,44,ink);line(29,50,32,44,steel);
  line(29,42,35,46,white);line(30,44,33,46,steel);
  dot(34,42,shine);
  box(18,40,1,8,steel);box(17,39,3,2,'#ff6178');
  dot(18,39,'#fff1bc');
  return canvas;
}
