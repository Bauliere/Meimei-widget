// The quiet reef. Integer scanlines and a quantized light ramp keep these
// four backgrounds lossless in the same indexed PNG format as the pet.
function oceanScene(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');
  const night = kind === 3;
  const palette = [
    'fff1cc ffcaaf 88bccd 5578a9 374475 28365f 192349  62608c 716e9b 9e98b1 d2b6b8 fbe0c0  494786 665ca4 868ec1  9f4474 ed7b8a ffb38e ffe6c0  286981 42a3a2 7ad7b5',
    'dcfff0 70eddc 30b6d0 1f7faf 195683 123c68 112648  476c96 7397b2 b5baba ecd59f fff1c5  314e86 457ba9 6bb0be  c23e68 f37572 ffaa72 fff1b3  106a79 1eaa8e 8cea9d',
    'fff3c0 ffa06d c77cac 755091 4a3a79 32285d 1a1c47  594379 905c8d c18699 eaa892 ffd696  4f3584 8255a0 b579bd  be3b71 f26876 ffab78 ffe29b  375182 458997 76d4b0',
    'a2e5f2 588ccf 36569e 223875 162451 101c3f 0a112b  253163 344789 495e98 5b7fac 88b7cd  223578 3654ab 677bed  812881 c245b5 fe78df ffd2f9  0d4e72 139cae 60fce7'
  ][kind].split(/ +/).map(c => '#'+c);
  const [foam, ripple, shallows, sea, ocean, distance, ink,
    sandShade, sandDark, sand, bank, sun, cliff, stone, stoneRim,
    wine, coral, peach, bud, stem, leaf, mint] = palette;

  function rect(x,y,w,h,col) {
    ctx.fillStyle = col;
    ctx.fillRect(x,y,w,h);
  }
  function dot(x,y,col) { rect(x,y,1,1,col); }
  function ellipse(x,y,rx,ry,col) {
    for (let d=-ry; d<=ry; d++) {
      const r = Math.floor(rx*Math.sqrt(1-d*d/(ry*ry))+.36);
      rect(x-r,y+d,2*r+1,1,col);
    }
  }
  function line(x,y,endX,endY,col) {
    const n = Math.max(1,Math.abs(endX-x),Math.abs(endY-y));
    for (let i=0; i<=n; i++)
      dot(Math.round(x+(endX-x)*i/n),Math.round(y+(endY-y)*i/n),col);
  }
  let seed = 893142;
  function rand(n) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(n*seed/4294967296);
  }

  // A diver looking toward the waterline. Shafts fan out as they descend.
  const ramp = [];
  for (const [i, color] of palette.slice(0,5).entries()) {
    for (let k=0; k<15; k++) {
      const channels = [1,3,5].map(p => {
        const a = parseInt(color.slice(p,p+2),16);
        const b = parseInt(palette[i+1].slice(p,p+2),16);
        return Math.round(a+(b-a)*k/15).toString(16).padStart(2,'0');
      });
      ramp.push('#'+channels.join(''));
    }
  }
  const source = [25,106,131,71][kind];
  for (let y=0; y<89; y++) {
    for (let x=0; x<160; x++) {
      const beam = (x-source)/(1+y*.014);
      const caustic = Math.sin(beam*.35)+Math.sin(beam*.13)+Math.sin(beam*.91)*.55;
      const reach = Math.max(0,1-y/85);
      const sunbeam = (caustic>.75 ? 8 : caustic>.17 ? 4 : 0) + (Math.abs(beam)<6 ? 12 : Math.abs(beam)<18 ? 5 : 0);
      const depth = 16+Math.sqrt(y)*5.6 + Math.abs(beam)*.1 - reach*sunbeam;
      dot(x,y,ramp[Math.max(0,Math.min(74,Math.round(depth)))]);
    }
  }
  for(let i=0;i<80;i++){
    const x=rand(168)-8, y=rand(10);
    const w=2+rand(12-y);
    rect(x,y,w,1,ramp[6+rand(12)+y*2]);
    if(i%3===0)rect(x+2,y+1,Math.max(w-4,1),1,ramp[10+y*2]);
    if(y<5 && i%4===0)rect(x-2,y+1,4,1,foam);
  }
  for(let i=0;i<60;i++){
    const x=rand(160), y=rand(67)+9;
    dot(x,y,i%5===0 ? foam : i%3===1 ? ripple : shallows);
  }

  function fish(x,y,size,c) {
    rect(x,y,3*size,1,c);
    rect(x+1,y-1,2*size,3,c);
    dot(x-1,y-1,c);dot(x-1,y+1,c);
    if(size===2){dot(x-2,y-2,c);dot(x-2,y+2,c);dot(x+6,y,c);dot(x+4,y-1,sea)}
  }
  for(const [x,y,s] of [[5,30,2],[11,24,1],[18,28,2],[30,25,1],[26,32,1],[13,35,1],[35,30,1],
     [85,8,1],[96,11,1],[92,15,1],[106,8,2],[115,12,1]])fish(x,y,s,ocean);

  const wave = (x,a,b)=>Math.round(a*Math.sin(x*.14)+b*Math.sin(x*.27));
  for(let x=0;x<160;x++){
    const high = 55+wave(x,8,5)+Math.round(7*Math.sin(x*.045));
    const low = 69+wave(x,3,6);
    rect(x,high,1,40,ocean);rect(x,low,1,38,distance);
  }
  function grass(x,y,h,c,edge) {
    for(let i=0;i<h;i++){
      const p=x+Math.round(2*Math.sin(i*.27+x));
      rect(p,y-i,2,1,c);dot(p+2,y-i,edge);
      if(i%5===1){
        const d=i%10===1?1:-1;
        line(p+1,y-i,p+1+4*d,y-i-4,c);
        line(p+1,y-i+1,p+1+3*d,y-i-2,c);
        dot(p+1+4*d,y-i-5,edge);
      }
    }
  }
  for(let i=0;i<24;i++)grass(rand(160),86,8+rand(22),distance,ocean);
  for(let x=0;x<160;x++){
    const y=83+wave(x,3,1);
    rect(x,y,1,120-y,sandDark);
    rect(x,y+2,1,120-y,sand);
    const lip=91+wave(x+14,2,2);
    rect(x,lip,1,120-lip,bank);
    dot(x,lip,sun);
  }
  for(let j=0;j<42;j++){
    const x=rand(160),y=rand(23)+88;
    rect(x,y,rand(5)+1,1,j%3===1?sun:sandDark);
  }
  function rock(x,y,w,h) {
    ellipse(x,y,w,h,ink);
    ellipse(x-1,y-1,w-1,h-1,cliff);
    ellipse(x-2,y-3,w-3,Math.max(1,h-4),stone);
    rect(x-4,y-h,5,1,stoneRim);rect(x-6,y-h+1,2,1,stoneRim);
    rect(x+1,y-3,3,1,cliff);dot(x+4,y-2,stone);
  }
  function branch(x,y,d,h) {
    // A short stem with alternating side forks and luminous buds.
    for(let i=0;i<h;i++){
      const p=x+Math.round(d*i/h);
      rect(p-1,y-i,3,1,wine);dot(p,y-i,coral);dot(p+1,y-i,peach);
      if(i%6===2){
        const side=i%12===2?-1:1;
        const q=p+4*side;
        for(let j=0;j<4;j++){
          rect(p+j*side-1,y-i-j,3,2,coral);
          dot(p+j*side,y-i-j,peach)
        }
        rect(q-1,y-i-6,3,4,coral);
        rect(q,y-i-6,2,3,peach);
        rect(q-1,y-i-7,2,2,bud)
      }
    }
    rect(x+d-1,y-h-1,3,3,peach);rect(x+d,y-h-1,2,2,bud)
  }
  for(const [x,y,h] of [[1,74,32],[158,76,32],[151,83,26],[144,78,14],[110,80,16],[29,82,12]])
    grass(x,y,h,stem,leaf);
  rock(149,81,15,8);rock(0,81,14,9);
  for(const [x,y,d,h] of [[0,81,3,12],[11,86,-3,10],[21,83,-2,8],[154,82,3,22],[148,84,-3,13],[140,86,-4,8]])
    branch(x,y,d,h);
  rock(9,85,9,5);rock(158,86,8,6);rock(129,87,10,5);
  grass(1,97,14,stem,mint);grass(155,95,10,stem,mint);
  for(let j=0;j<4;j++){
    const x=4+j*3,y=91+j%2*2;
    rect(x,y,3,5,wine);rect(x,y-1,3,2,bud);dot(x+1,y-1,coral);
  }
  function star(x,y){
    for(const [a,b] of [[0,-4],[4,0],[2,3],[-2,3],[-4,0]]){
      line(x,y+1,x+a,y+b+1,wine);line(x,y,x+a,y+b,coral)
    }
    ellipse(x,y,2,1,peach);rect(x-1,y-1,2,1,bud)
  }
  star(35,99);star(153,97);

  // A small comb jelly catches the light. The bell is a stepped dome.
  function jelly(x,y,r) {
    const glow = night ? mint : bud;
    const glass = night ? leaf : peach;
    const shade = night ? sea : coral;
    for(let k=-2;k<=2;k++){
      for(let i=0;i<r+4-Math.abs(k)*2;i++){
        const p = x+2*k+Math.round(Math.sin(i*.65+k));
        dot(p,y+1+i,k%2===0?glass:glow)
      }
    }
    for(let j=0;j<r;j++){
      const w = Math.round(r*Math.sqrt(1-(j/r)**2));
      rect(x-w,y-j,2*w+1,1,j===0?shade:glass);
      dot(x-w,y-j,glow);dot(x+w,y-j,glow);
      if(j>0)dot(x-Math.round(.44*w),y-j,glow);
    }
    rect(x-2,y-r,5,1,glow);
    rect(x-2,y-1,4,1,shade);
    for(let j=-r+1;j<r;j+=3)rect(x+j,y,2,1,glow)
  }
  jelly(136,25,7);
  jelly(151,35,4);

  // The little brass bathyscaphe is also the shelter tap target.
  const [rust,bronze,gold,brass,shine] = [
    '7e4345 ce7840 ffb936 ffdd68 fff5c3','854231 d77b24 ffc51c ffe655 fff9bd',
    '803448 c95f35 ffa827 ffd960 fff0a4','632f59 b44d30 e99c30 ffc747 ffeea1'
  ][kind].split(' ').map(c=>'#'+c);
  rect(22,42,4,9,ink);rect(23,43,2,6,gold);
  rect(23,41,6,4,ink);rect(24,42,4,2,brass);
  rect(28,40,3,6,ink);rect(29,41,1,4,foam);
  rect(15,47,13,8,ink);rect(16,48,11,6,bronze);
  rect(19,48,8,5,gold);rect(18,48,9,1,shine);
  rect(18,50,8,2,ink);rect(22,50,1,2,brass);
  rect(19,50,2,1,mint);rect(24,50,1,1,mint);
  rect(2,58,10,5,ink);rect(3,59,9,2,bronze);
  for(const sign of [-1,1]){
    for(let k=0;k<8;k++){
      rect(7,60+k*sign,11-k,1,ink);
      if(k>0&&k<7)rect(8,60+k*sign,8-k,1,gold);
    }
    ellipse(3,60+sign*3,2,3,ink);
    rect(2,sign<0?55:61,2,5,bronze);
    dot(2,60+sign*4,brass)
  }
  rect(1,59,4,3,ink);rect(2,60,2,1,brass);
  for(let j=-9;j<=9;j++){
    const w=Math.round(Math.sqrt(81-j*j));
    const band = j===-9||j===9 ? ink : j<-5 ? brass : j<3 ? gold : j<6 ? bronze : rust;
    rect(18-w,60+j,13+2*w,1,ink);
    rect(19-w,60+j,11+2*w,1,band);
  }
  rect(16,53,16,1,shine);rect(32,54,3,1,brass);
  rect(13,63,23,1,brass);rect(14,64,21,1,gold);
  for(let i=0;i<6;i++)dot(15+i*4,65,rust);
  rect(17,69,15,2,ink);rect(19,69,10,1,bronze);
  for(const x of [17,25,33]){
    ellipse(x,59,3,3,ink);
    rect(x-2,58,5,3,night?brass:sea);
    rect(x-1,57,3,5,night?shine:shallows);
    rect(x-1,58,2,1,foam);dot(x+1,60,night?brass:sea);
    rect(x-1,62,3,1,rust)
  }
  rect(38,59,3,4,ink);rect(39,60,2,2,shine);
  rect(36,56,1,2,shine);
  return canvas
}
