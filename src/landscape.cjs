// The little chalet at the far end of the lake. Each phase of light
// uses the same geometry, so trees and windows stay put when the sky changes.
function landscape(kind) {
  const place = Math.floor(kind/4);
  kind = kind%4;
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
  // City and coast share a small set of ink shapes. All steps are integer pixels.
  function circle(cx,cy,rx,ry,c) {
    for(let j=-ry;j<=ry;j++){
      const w=Math.floor(rx*Math.sqrt(1-j*j/(ry*ry)));
      rect(cx-w,cy+j,w*2+1,1,c);
    }
  }
  function dottedStar(x,y,c) {
    line(x-1,y,x+1,y,c);line(x,y-1,x,y+1,c);dot(x,y,'#fffae3');
  }
  function twilightSky(stops,sy,size) {
    for(let y=0;y<70;y++){
      const pos=y/18, slot=Math.floor(pos);
      rect(0,y,160,1,mix(stops[slot],stops[slot+1],Math.round((pos-slot)*8)/8));
    }
    if(night || kind===0){
      for(let i=0;i<(night?79:18);i++){
        const x=rand(160)|0,y=rand(night?47:25)|0;
        dot(x,y,i%3===1?ice:i%3===0?shimmer:crest);
      }
      for(const [x,y] of (night?[[13,16],[43,23],[52,8],[109,13],[145,35],[78,24]]:[[33,19],[91,8]]))
        dottedStar(x,y,ice);
    }
    g.globalAlpha=night ? .08:.13;
    for(const r of [size+10,size+5,size+2])circle(123,sy,r,r,sun);
    g.globalAlpha=1;
    if(night){
      for(let y=-size;y<=size;y++)for(let x=-size;x<=size;x++)
        if(x*x+y*y<size*size+1 && (x-3)**2+(y+3)**2 > size*size)dot(123+x,sy+y,sun);
    } else {
      circle(123,sy,size,size,sun);
    }
    n=118;
  }
  function sakura() {
    const [deepSky,midSky,brightSky,lowSky,ground,
      petalShadow,petal,blush,powder,white,wood,woodLight,red,scarlet,
      cityDark,cityMid,cityLight,water,reflection,quay] = [
      '9383ba c1a3cb f7c8c2 ffdbca ffe9d2  a05e95 cc7eae f3a3c4 ffbdd6 ffe5e7  512e57 875574 c14258 ff7b6b  6c6291 9e8db1 b7a7c4  767da8 eab1bf aba0be',
      '83b5dc a3cbe6 c9e0f0 e1edf3 fffffe  b4719d dc94b1 f4afc7 ffcfdb fff0ee  47324b 865064 b84054 f77571  6280a4 8da7bf b4c9da  5186a2 b1d8e6 b5bdce',
      '664985 c16b99 e996a0 ffb591 ffd3a8  97447c bc5b86 e97998 ff99a0 ffd2ba  3f2549 67304a a32f51 f65558  5a437a 86588e b37694  6e5289 ec9396 91729f',
      '101331 23234f 39417c 5960a4 8e89c2  522d67 764580 aa5d97 d384b9 f0aacc  171532 422a50 912c55 d75167  262654 414277 5c5f97  312f62 6c74ac 554b78'
    ][kind].split(/ +/).map(v=>'#'+v);
    twilightSky([deepSky,midSky,brightSky,lowSky,ground],kind===2?37:29,6);
    const lamp=night?'#ffba68':'#ffe399',glint=night?'#fff4c2':'#fff3d6';
    for(const [x,y,len] of [[26,33,30],[95,27,18],[110,40,40],[56,7,22],[30,36,47]]){
      rect(x,y,len,1,lowSky);rect(x+7,y-1,len*.4,1,lowSky);
      rect(x+len*.6,y+2,len*.52,1,lowSky);
    }
    // Apartment balconies face the water. Small lamps come on at dusk.
    for(let x=-1;x<160;){
      const w=Math.ceil(rand(9)+5),y=31+Math.floor(rand(16));
      rect(x,y,w,40,cityLight);
      rect(x+2,y-2,3,3,cityLight);
      if(w>11)rect(x+w-4,y-6,1,6,cityLight);
      rect(x+w-3,y+2,3,37,cityMid);
      const window=night?glow:cityMid;
      for(let r=0;r<6;r++)for(let col=2;col<w-4;col+=3)
        if(rand()>.61)rect(x+col,y+3+r*4,2,2,window);
      x+=w+Math.floor(rand(6));
    }
    rect(0,61,160,14,cityMid);
    for(let x=-13;x<160;){
      const w=12+(rand(10)|0),y=39+(rand(14)|0);
      rect(x,y,w,33,cityMid);rect(x+2,y-3,6,3,cityMid);
      rect(x+w-4,y+1,4,27,cityDark);
      rect(x-1,y,w+2,1,cityDark);
      for(let r=y+3;r<65;r+=5){
        for(let col=2;col<w-5;col+=4){
          const lighted=rand()>.44;
          const c=lighted && (night||kind===2)?lamp:cityDark;
          rect(x+col,r,3,3,c);if(c===lamp)rect(x+col,r,1,3,night?red:cityMid);
        }
        rect(x,r+3,w-4,1,cityLight);
      }
      x+=w+Math.floor(rand(4)+1);
    }
    // Trees on the far bank and recessed canal wall.
    for(let x=0;x<161;x+=5){
      const py=59-(rand(6)|0);
      rect(x,py,1,11,woodLight);circle(x,py,6,4,petalShadow);
      circle(x-2,py-2,5,3,petal);circle(x+2,py-4,3,2,blush);
    }
    rect(0,63,160,8,cityDark);
    rect(0,63,160,1,cityLight);
    rect(0,68,160,4,wood);
    // The canal mirrors the soft sky under the arch.
    rect(0,71,160,21,water);
    for(let x=0;x<160;x+=6){
      rect(x,71,3+rand(3),12+rand(9),mix(cityMid,reflection,.45));
      rect(x,71,5,3+rand(7),cityDark);
    }
    for(let y=75;y<=92;y++)rect(115+rand(7),y,rand(15)+4,1,reflection);
    for(let i=0;i<62;i++)rect(rand(160),72+rand(19),1+rand(7),1,i%4?water:reflection);
    for(let j=0;j<10;j++){
      rect(92+j*2,73+j,17-j,1,cityDark);
      rect(136,73+j,14-j,1,cityDark);
    }
    for(let i=0;i<64;i++)rect(rand(160),74+rand(16),1+rand(9),1,i%4===0?reflection:water);
    // Curved vermilion footbridge on a lacquered timber frame.
    for(let x=93;x<158;x++){
      const offset=(x-125)/31;
      const bottom=68+Math.round(11*offset*offset);
      const rail=54+Math.round(13*offset*offset);
      rect(x,rail+7,1,bottom-rail-6,wood);
      rect(x,rail+7,1,4,red); dot(x,rail+7,scarlet);
      if((x-95)%5===0)rect(x,rail,2,8,red);
      dot(x,rail+4,red);
      rect(x,rail,1,2,red);dot(x,rail,scarlet);
      if((x-95)%10===0) {
        rect(x,rail-3,2,11,wood);
        rect(x,rail-2,1,10,red);
        rect(x-1,rail-3,4,1,wood);rect(x,rail-4,2,1,lamp);
      }
    }
    rect(147,69,5,11,wood);rect(148,69,2,8,red);
    // Street lanterns and a small temple across the canal.
    const gold=night||kind===2?'#ffab51':'#ffc881';
    rect(0,71,48,6,ink);rect(1,70,47,2,woodLight);
    rect(1,72,47,1,wood);
    for(let x=1;x<41;x+=4)rect(x,74,2,2,woodLight);
    for(let i=0;i<18;i++)rect(rand(42),77+rand(8),rand(5)+1,1,cityDark);
    rect(12,56,23,14,wood);rect(14,57,19,12,red);
    for(let x=15;x<33;x+=6){
      rect(x,60,5,8,wood);
      rect(x+1,61,3,6,gold);rect(x+2,61,1,6,lamp);
      rect(x+1,64,3,1,woodLight);
      rect(x+1,78,rand(3)+1,2,mix(gold,water,.65));
      rect(x-1,81,3,1,mix(gold,water,.38));
    }
    rect(11,68,25,2,wood);rect(10,68,27,1,scarlet);
    rect(20,69,7,1,cityLight);rect(19,70,9,1,cityMid);
    shape([[6,53],[13,53],[21,48],[23,46],[28,50],[33,53],[40,53],[35,57],[12,57]],wood);
    shape([[8,53],[14,53],[22,48],[31,53],[39,53],[34,55],[13,55]],cityDark);
    line(8,53,15,53,ink);line(14,53,22,48,ink);line(22,48,31,53,ink);line(31,53,39,53,ink);
    rect(12,56,23,1,ink);rect(15,57,17,1,scarlet);
    rect(22,45,2,3,wood);rect(22,45,2,1,lamp);
    for(const x of [11,35]){
      rect(x,56,1,9,wood);circle(x,61,2,3,red);rect(x,59,1,5,scarlet);rect(x-1,60,2,2,lamp);
    }
    // Riverbanks beyond the foreground step.
    shape([[0,73],[19,77],[10,82],[21,88],[41,93],[0,96]],wood);
    shape([[159,68],[147,68],[141,75],[148,81],[136,89],[125,93],[159,94]],cityDark);
    if(night||kind===2){
      for(const x of [17,23,29])for(let j=0;j<9;j++)
        rect(x-1+rand(4),78+j,1+rand(3),1,j%3?mix(gold,reflection,.35):reflection);
    }
    n=383;
    // Dark stepped boughs carry loose clusters of sakura blossoms.
    function branch(points,w) {
      for(let i=0;i<points.length-1;i++){
        const [x,y]=points[i],[ex,ey]=points[i+1];
        for(let j=0;j<w;j++)line(x+j,y,ex+j,ey,j===w-1?woodLight:wood);
        w=Math.max(1,w-1);
      }
    }
    branch([[-3,88],[1,58],[-4,48],[4,39],[9,27],[22,21],[33,16],[55,15]],7);
    branch([[4,55],[9,45],[21,39],[24,32],[42,24],[47,18]],4);
    branch([[18,40],[33,34],[39,35],[49,31]],2);
    branch([[25,21],[34,20],[38,25],[42,26]],2);
    branch([[158,73],[155,55],[158,37],[149,28],[142,25],[130,12],[114,10]],5);
    branch([[155,52],[148,41],[134,38],[128,32]],3);
    branch([[153,34],[149,26],[139,19],[125,17]],3);
    function flowers(cx,cy,w,h,bright=0){
      const cols=[petalShadow,petal,blush,powder,white];
      for(let j=0;j<15;j++){
        const x=Math.round(cx+(rand(2)-1)*w),y=Math.round(cy+(rand(2)-1)*h);
        const r=2+(rand(4)|0),index=Math.max(0,Math.min(3,Math.round(1+(cy-y)/h+bright)));
        circle(x,y,r,r-1,cols[index]);
        circle(x+1,y-2,r-1,Math.max(1,r-2),cols[index+1]);
        for(let p=0;p<4;p++)rect(x-r+rand(r*2+2),y-r+rand(2*r+2),1+(rand(2)|0),1,rand()>.5?cols[index]:cols[index+1]);
      }
    }
    for(const cl of [[0,4,12,7],[18,8,11,10],[36,3,15,9],[51,13,9,5],[37,17,8,6],[16,19,11,5],[4,29,9,8],[18,32,6,4],[28,28,4,4],[42,27,7,4],[46,35,4,3],[5,43,5,3],[55,4,11,6],[74,0,8,3],[149,10,13,10],[137,14,11,4],[119,8,8,3],[153,23,7,6],[159,37,7,5],[143,37,6,3],[151,46,4,3],[160,70,4,6]]){
      flowers(...cl,.3);
    }
    for(let i=0;i<26;i++){
      const x=Math.floor(rand(160)),y=Math.floor(34+rand(53));
      rect(x,y,1+(i%2),1,i%4?powder:white);
    }
    // Flat flagstones at the edge of the stream and windblown petals.
    rect(0,91,160,29,quay);rect(0,91,160,1,cityLight);
    rect(0,94,160,1,cityMid);rect(0,100,160,1,cityMid);
    for(let y=92;y<120;y+=8)for(let i=0;i<9;i++){
      const x=Math.round(i*21+y%3*8);
      line(x,y,x+Math.sign(x-80)*3,y+6,cityMid);
    }
    for(let i=0;i<33;i++)rect(rand(160),91+rand(14),rand(2)+1,1,i%3?powder:petal);
    flowers(0,86,6,3);flowers(158,85,6,4);
  }
  function coast() {
    const [highSky,skyTop,skyLow,seam,fog,cloudBase,cloudLit,cloudEdge,
      ocean,farWave,surf,cap,glisten,crag,cliff,stone,shingle,beach,brick,wall] = [
      '445093 946fba d08ab5 ffba96 ffd792  7766ad dca2bc ffd4ae  3b4a86 6264a3 94769f d8acc0 ffc593  24274e 46436d 76648d a082a9 dab3bc b6445b ffd6c6',
      '376fb6 5198d3 85c8e0 bfe6ec e0f6ef  76a4cf c0def0 fff8ed  1b5086 197fa9 2ca6bd 99e4dc ffe9a9  162846 3b5573 677f91 d6b591 ffe0b6 d34350 fbf4dd',
      '3b3c7e 7f5199 dd6c85 ff976a ffd066  7e5396 d67698 ffbe79  442969 62437f b65f84 fba283 ffc664  1f1740 41224d 854664 b65e78 e69483 ae2f48 ffa975',
      '07102b 152657 2a417e 5f65a0 86a1be  1a2756 344c8c 606fb3  101b47 16346b 245c8a 619fc2 9ec6df  090f27 17254f 324774 324979 4e699b 9f3653 8299bf'
    ][kind].split(/ +/).map(v=>'#'+v);
    twilightSky([highSky,skyTop,skyLow,seam,fog],kind===2?51:kind===0?42:27,night?8:9);
    function cumulus(x,y,s){
      g.save();
      g.beginPath();
      g.rect(Math.floor(x-22*s),0,Math.ceil(55*s),Math.floor(y+6*s));
      g.clip();
      for(let i=0;i<2;i++){
        const points=[[22,0,9],[16,0,13],[24,-4,6],[8,2,9],[4,-1,6],[-6,1,7],[-12,4,5],[-16,5,5]];
        for(const [dx,dy,r] of points){
          const xx=Math.round(x+dx*s),yy=Math.round(y+dy*s);
          const size=Math.round(s*r);
          if(!i)circle(xx,yy,size,size,cloudEdge);
          else {
            circle(xx-1,yy+3,size,size,cloudLit);
            circle(xx-2,yy+5,size,Math.max(1,size-3),cloudBase);
          }
        }
      }
      g.restore();
      rect(x-22*s,y+6*s,38*s,1,cloudBase);
      rect(x-27*s,y+9*s,25*s,1,cloudLit);
      rect(x-21*s,y+7*s,22*s,1,cloudEdge);
    }
    cumulus(-11,29,1.27);cumulus(36,44,.7);cumulus(151,38,1.07);
    if(night)for(const [x,y] of [[27,15],[34,37],[147,20],[108,34],[129,10]])dottedStar(x,y,wall);
    for(const [x,y,w] of [[7,39,13],[119,12,12],[100,43,22],[26,29,16],[33,32,7],[104,38,5],[4,15,18]]){
      rect(x,y,w,1,cloudLit);rect(x+w-2,y+2,7,1,cloudEdge);
    }
    // A distant island frames the rising sun.
    shape([[0,55],[16,46],[22,52],[36,48],[52,57],[102,60],[114,58],[123,60],[132,56],[143,55],[148,51],[152,52],[160,49],[160,64],[0,64]],cloudBase);
    rect(0,61,160,34,ocean);rect(0,61,160,1,surf);
    for(let y=62;y<92;y++){
      const w=Math.round((y-61)*.35);
      rect(121-rand(w),y,4+rand(2*w+3),1,y%3===0?surf:glisten);
      if(y%2)rect(119-rand(w+.1),y,rand(7),1,cloudEdge);
      for(let i=0;i<7;i++){
        const x=rand(160);
        if(x>107 && x<131)continue;
        rect(x,y,1+rand(12),1,i%3===0?surf:farWave);
      }
    }
    // Surf reaching the beach, with dark gaps between wave fronts.
    for(let x=0;x<160;x++){
      const y=83+Math.round(1.5*Math.sin(x/9)+Math.sin(x/4));
      rect(x,y,1,110-y,surf);dot(x,y,cap);
      const z=91+Math.round(1.5*Math.cos((x+3)/9)+Math.sin(x/5));
      rect(x,z-2,1,3,cap);rect(x,z+1,1,30,shingle);rect(x,z+3,1,30,beach);
    }
    for(let i=0;i<65;i++)rect(rand(160),85+rand(8),rand(5)+1,1,cap);
    for(let i=0;i<40;i++)rect(rand(160),95+rand(19),rand(4)+1,1,shingle);
    // Outcrop and rocks at the waterline.
    function rocks(x,y,w,h){
      function pt(c,p){ shape(p.map(([u,v])=>[x+w*u/10,y-h*v/10]),c) }
      pt(crag,[[0,0],[1,4],[3,5],[4,9],[7,10],[9,6],[10,0]]);
      pt(cliff,[[1,4],[3,5],[4,9],[5,5],[7,10],[9,6],[9,2],[8,5],[7,3],[7,8],[5,4],[4,5],[3,3]]);
      pt(stone,[[4,9],[7,10],[9,6],[7,7],[6,9]]);
      rect(x,y,w,1,farWave);rect(x+w-1,y-1,4,1,cap);
    }
    rocks(-9,79,56,16);rocks(33,80,15,7);rocks(140,80,25,12);rocks(135,82,15,7);rocks(151,87,12,7);rocks(9,86,10,5);
    // Lantern room at (24,43). The narrow tower is sheltered by a keeper's house.
    const lamp=night?'#ffcb6e':sun;
    if(night||kind===2){
      g.globalAlpha=.16;
      shape([[24,42],[79,32],[88,46],[24,44]],lamp);
      circle(24,43,10,10,lamp);circle(24,43,6,6,lamp);
      g.globalAlpha=1;
    }
    shape([[17,69],[20,46],[28,46],[31,69]],crag);
    shape([[18,68],[21,47],[27,47],[30,68]],wall);
    shape([[18,68],[21,47],[23,47],[21,68]],stone);
    for(let y of [50,60]){
      const x=y===50?20:19,w=y===50?9:11;
      rect(x,y,w,5,brick);rect(x,y,2,5,mix(brick,crag,.44));
    }
    rect(24,56,2,3,crag);rect(25,56,1,2,lamp);
    rect(23,65,3,4,crag);
    rect(19,40,10,7,crag);rect(20,41,8,4,lamp);rect(23,41,2,4,'#fff6d3');
    rect(21,40,1,5,cliff);rect(26,40,1,5,cliff);
    rect(18,46,12,2,crag);rect(17,46,14,1,stone);
    shape([[17,41],[24,36],[31,41]],crag);shape([[20,40],[24,36],[28,40]],brick);
    rect(24,33,1,4,crag);dot(24,33,lamp);
    rect(8,61,10,8,crag);rect(8,62,9,6,wall);rect(10,64,3,4,crag);
    rect(14,64,2,2,lamp);shape([[5,63],[11,57],[16,57],[19,63]],brick);
    line(6,62,11,57,crag);line(11,57,16,57,crag);
    if(night||kind===2){
      for(let j=0;j<5;j++)rect(20+rand(5),79+j,2+rand(4),1,j%2?surf:mix(cap,lamp,.43));
    }
    // Seabirds and a sailboat on the horizon.
    for(const [x,y] of [[39,22],[44,20],[114,17],[132,50]]){
      line(x-2,y-1,x,y,cliff);line(x,y,x+2,y-1,cliff);
    }
    rect(133,65,8,1,crag);rect(134,66,6,1,crag);rect(137,55,1,10,crag);
    shape([[136,57],[132,64],[136,64]],wall);shape([[138,58],[138,64],[141,64]],brick);
    rect(134,67,7,1,cap);
    n=713;
    for(let i=0;i<5;i++)rect(133+rand(4),68+rand(6),2+rand(4),1,surf);
    for(const [x,y] of [[0,100],[7,102],[149,101],[158,99]]){
      for(let i=0;i<10;i++){
        const xx=x+Math.round(rand(9)-4);
        line(xx,y,xx+Math.round(rand(5)-2),y-2-(rand(7)|0),i%2===0?cliff:stone);
      }
      rect(x-4,y,9,1,shingle);
    }
  }
  if(place===1){sakura();return canvas}
  if(place===2){coast();return canvas}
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
