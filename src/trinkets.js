// Meimei · Hat layers share the head's anchor. The two gift layers share a hinge.
function trinketArt(){
  const art={};
  const ink='#1c1a30',wine='#862944',coral='#f45654',rose='#ff9582';
  const gold='#ffbe44',honey='#e18437',butter='#ffe580',cream='#fff8ca';
  let g;
  function start(name,w=100,h=38){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;g=c.getContext('2d');art[name]=[c]
  }
  function box(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h)}
  // Rasterize at integer coordinates to keep edges sharp at widget scale.
  function shape(color,...p){
    const rows=p.filter((_,i)=>i%2);
    for(let y=Math.min(...rows);y<=Math.max(...rows);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const a=p[i+1],b=p[j+1];
        if((a>y)!=(b>y))cuts.push(Math.round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)box(color,cuts[i],y,cuts[i+1]-cuts[i]+1)
    }
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const dx=p[i]-p[j],dy=p[i+1]-p[j+1],n=Math.max(1,Math.abs(dx),Math.abs(dy));
      for(let k=0;k<=n;k++)box(color,p[j]+Math.round(dx*k/n),p[j+1]+Math.round(dy*k/n))
    }
  }

  // Mandarin segments, waxy rind, a bent stem and a single two-tone leaf.
  start('citrus');
  shape(ink,39,12,41,9,46,7,54,7,59,9,61,12,61,17,58,21,54,22,46,22,42,21,39,17);
  shape('#b34027',40,12,43,9,47,8,53,8,57,9,60,12,60,17,57,20,53,21,46,21,43,20,40,17);
  shape('#f26a20',40,13,42,10,46,9,55,9,59,12,59,16,56,19,53,20,46,20,42,18,40,16);
  shape('#ff9926',41,12,44,9,54,9,58,11,58,15,56,17,52,18,46,17,42,15);
  shape(gold,42,12,44,10,48,10,46,14,43,15);
  box(cream,44,11,3);box(cream,43,12,2);box(butter,42,13);box(butter,48,12);
  box('#d85524',55,16,2);box('#d85524',54,18);box('#d85524',50,17);box(gold,52,14);
  box('#a4432c',48,8,5);box('#55583e',49,7,3,2);
  shape(ink,49,7,51,3,53,2,54,3,52,5,51,7);
  shape('#729a43',50,7,51,5,53,3,52,5,51,7);
  shape(ink,34,6,37,3,41,2,45,2,48,4,50,7,44,8,39,8);
  shape('#427043',36,6,39,4,42,3,45,3,48,6,43,7,39,7);
  shape('#88bd50',37,5,41,3,44,3,47,5,42,4);
  box('#c8e471',40,4,3);box('#a4d754',44,5,2);

  // Panel seams converge at the button. The bill faces the viewer's right.
  start('baseball');
  shape(ink,24,24,25,17,29,10,35,6,43,4,56,4,65,7,71,13,74,20,74,24,65,22,45,22,28,25);
  box(ink,46,2,8,3);box('#4788c1',47,3,6);
  shape('#bf6a41',26,23,27,16,31,10,36,7,44,5,50,5,45,22,31,23);
  shape(gold,26,21,28,15,31,11,36,8,43,6,48,6,43,20);
  shape(butter,29,17,32,11,37,8,44,6,39,11,36,17,31,19);
  shape(cream,33,12,37,9,39,9,35,12);
  shape('#12605b',50,5,56,5,64,8,70,14,72,20,72,22,55,21);
  shape('#23af81',54,6,59,7,65,10,69,16,70,20,62,20,59,11);
  shape('#75d994',57,7,61,8,65,12,64,14,61,10);
  shape('#912344',41,22,41,15,43,9,47,5,53,5,59,9,63,15,64,21);
  shape('#eb2e45',42,20,42,14,44,9,47,6,52,6,57,9,61,15,62,20,55,19);
  shape('#ff5253',43,17,44,11,47,7,51,7,55,9,50,9,48,14);
  box('#ff9b71',47,7,4);box('#ff9b71',46,8,2);
  box('#af6038',35,14,2,2);box(cream,35,13,2);
  box('#991e3d',54,13,2,2);box('#ff9376',54,12,2);
  shape(ink,41,22,50,20,64,20,73,21,81,23,87,26,87,28,78,29,65,29,54,27);
  shape('#1d4275',45,22,52,21,64,21,74,22,82,25,85,27,77,28,66,28,56,26);
  shape('#2766a6',46,22,55,21,67,21,76,23,82,26,69,26,57,25);
  shape('#438fce',49,22,56,21,65,21,72,23,60,23,55,24);
  box('#8ec5de',53,22,8);box('#6babdb',73,25,5);box('#6babdb',79,26,3);

  // Satin bow. Folded tails sit behind the two loops, clear of the eyes.
  start('ribbon');
  const plum='#4d304e',mauve='#b06084',blush='#ed93a9',pink='#ffbed0',silk='#ffe1df',glint='#fff7e7';
  shape(ink,28,16,34,18,30,24,26,29,22,27,17,30,19,24,22,20);
  shape(mauve,28,17,32,18,26,27,22,26,19,28,21,23);
  shape(pink,26,19,30,19,25,26,22,25,19,28,21,23);
  shape(silk,25,20,27,20,23,23,20,26,22,23);
  shape(ink,30,18,35,16,41,20,44,24,46,30,40,28,36,29,35,25);
  shape(mauve,32,18,35,17,40,21,43,24,44,28,40,27,37,28);
  shape(pink,35,19,39,21,42,25,44,28,40,27,37,25);
  shape(silk,36,20,39,22,42,26,39,24);
  shape(ink,30,15,25,11,18,8,15,8,12,12,10,18,11,21,17,23,24,22,30,19);
  shape(plum,29,16,24,12,17,9,15,10,11,18,12,20,18,22,24,21,29,19);
  shape(blush,29,16,23,12,17,9,15,10,12,17,12,19,18,21,25,20,29,18);
  shape(silk,27,15,22,12,17,10,15,12,12,18,15,16,21,16,27,17);
  shape(glint,16,11,18,11,15,15,13,16);
  shape(mauve,14,19,19,17,26,18,22,20,17,20);
  box(pink,17,18,5);
  shape(ink,32,14,39,9,46,6,49,6,52,11,53,16,51,19,45,21,39,21,33,19);
  shape(mauve,33,15,41,9,46,7,49,7,51,11,52,16,50,18,45,20,39,20,34,18);
  shape(pink,34,15,42,9,46,7,48,7,50,10,51,16,48,18,42,19,34,18);
  shape(silk,34,16,40,11,47,8,49,11,51,15,46,13,40,14);
  shape(glint,43,10,47,8,48,10,45,10,42,12);
  shape(mauve,36,17,44,15,48,16,45,18,40,18);
  box(blush,42,16,4);
  shape(plum,27,15,29,13,34,13,36,15,35,20,33,21,29,21,27,19);
  box(blush,28,15,7,5);box(pink,29,14,5,5);box(silk,29,15,3,3);box(glint,30,14,3);

  // Both layers use (0,0) in a 26 × 25 cell. A lifted lid reveals the opening.
  start('giftBox',26,25);
  box(ink,2,10,22,14);box(ink,3,24,20);
  box(wine,3,11,20,12);box('#591d3b',4,11,18,2);
  box('#c23850',3,14,20,8);box(coral,4,14,16,7);box(rose,4,14,2,6);
  box('#ffb68c',4,14,5);box(rose,18,15,2);box(rose,17,16);box(rose,7,19,2);
  box(wine,9,13,8,10);box(honey,10,13,6,10);box(gold,10,14,5,8);
  box(butter,11,14,2,8);box(cream,11,14,2,2);
  start('giftLid',26,25);
  shape(ink,12,6,8,1,4,1,2,4,3,7,9,9,13,8,17,9,22,7,23,4,21,1,17,1);
  shape(honey,12,7,8,2,5,2,3,4,4,6,9,8,12,8);
  shape(gold,4,5,5,2,8,2,11,6,8,5);
  box(cream,5,2,3);box(butter,4,3,2);box(wine,6,5,3);box(wine,8,6,2);
  shape(honey,14,7,17,2,20,2,22,4,21,6,16,8,14,8);
  shape(gold,14,6,17,2,20,2,21,5,18,4);
  box(cream,17,2,3);box(butter,16,3,2);box(wine,17,5,3);box(wine,16,6,2);
  box(ink,10,5,6,4);box(honey,11,6,4,2);box(butter,11,6,3);
  box(ink,1,7,24,6);box(ink,0,8,26,4);
  box(coral,2,8,22,4);box(rose,2,8,22);box('#ffdcc1',3,8,5);box(rose,2,9,2,2);
  box('#c23850',2,11,22);box(wine,9,8,8,4);box(gold,10,8,6,4);box(butter,11,8,3,3);
  box(cream,11,8,3);box(honey,10,11,6);
  return art
}
