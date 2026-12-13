// The tray, thought bubbles and feeding animation all use these 24 × 20 icons.
function kitchenArt(){
  const food=[], dark='#342033', shadow='#8f4440', toast='#ca743a', gold='#ffb542',
    yellow='#ffe078', cream='#fff3cd', white='#fffdec', blue='#a9cddd',
    teal='#38748a', leaf='#579047', mint='#b7dd58', red='#c42f47', coral='#ff6853',
    pink='#ff9a9f', berry='#663461', sea='#214e55';
  let g;
  function start(){
    const c=document.createElement('canvas');c.width=24;c.height=20;
    food.push(c);g=c.getContext('2d');
  }
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function line(x,y,u,v,col){
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let j=0;j<=n;j++)box(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),1,1,col)
  }
  function disk(x,y,w,h,col){
    for(let k=-h;k<=h;k++){
      const d=Math.round(w*Math.sqrt(1-k*k/(h*h)));
      box(x-d,y+k,d*2+1,1,col)
    }
  }
  function fill(col,...xy){
    const ys=xy.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
        const a=xy[i+1],b=xy[j+1];
        if((a>y)!==(b>y))cuts.push(Math.round(xy[i]+(xy[j]-xy[i])*(y-a)/(b-a)));
      }
      cuts.sort((a,b)=>a-b);
      for(let n=0;n<cuts.length;n+=2)box(cuts[n],y,cuts[n+1]-cuts[n]+1,1,col)
    }
    for(let i=0;i<xy.length;i+=2)line(xy[i],xy[i+1],xy[(i+2)%xy.length],xy[(i+3)%xy.length],col)
  }
  function spots(col,points){
    for(const [x,y] of points)box(x,y,2,1,col)
  }
  function strawberry(x,y){
    disk(x,y,3,3,red);disk(x,y-1,2,2,coral);box(x-1,y-2,1,2,white);
    box(x-2,y-4,5,1,leaf);box(x,y-5,1,2,mint)
  }
  function bowl(soup,c){
    disk(11,11,10,8,dark);box(6,17,11,3,dark);disk(11,11,9,7,c);
    box(7,17,9,1,shadow);box(4,12,2,2,cream);
    disk(11,8,10,5,dark);disk(11,8,9,4,white);disk(11,8,8,3,soup)
  }
  // Breakfast. Pancakes, egg toast, waffle, croissant, cereal.
  start();
  for(const y of [14,10,6]){
    disk(11,y,10,5,dark);disk(11,y,9,4,toast);disk(11,y-1,9,3,yellow);
    disk(11,y-1,7,3,gold)
  }
  fill(shadow,8,4,13,3,19,6,18,12,16,14,15,8,9,7);
  box(8,2,6,4,cream);box(9,2,5,3,yellow);box(9,2,4,1,white);
  start();
  for(const [r,c] of [[0,dark],[1,toast],[3,yellow]]){
    box(4+r,6,16-2*r,13-r,c);disk(11,6,10-r,5-r,c)
  }
  disk(10,10,6,5,white);disk(15,11,3,3,white);disk(11,9,3,3,gold);
  box(10,7,2,2,yellow);spots(leaf,[[8,12],[14,11],[6,9]]);
  start();
  disk(11,10,10,9,dark);disk(11,10,9,8,toast);disk(11,9,8,7,yellow);
  for(const y of [4,8,12])for(const x of [5,9,13,17]){
    box(x,y,2,3,toast);box(x,y+1,2,2,gold)
  }
  strawberry(16,6);
  start();
  fill(dark,0,14,3,7,8,4,9,2,15,2,17,5,21,8,23,16,21,18,15,13,8,13,2,18,0,17);
  fill(toast,1,15,4,8,10,4,15,4,20,9,22,16,15,12,8,12,1,17);
  for(const [x,y,r] of [[5,11,2],[18,11,2],[8,8,3],[15,8,3],[11,7,4]]){
    disk(x,y,r,5,shadow);disk(x,y-1,r,4,gold);box(x-1,y-3,2,1,cream)
  }
  start();bowl(white,teal);
  for(const [x,y,c] of [[5,7,coral],[9,5,gold],[11,9,berry],[15,6,mint],[17,9,red],[7,10,gold]]){
    disk(x,y,2,2,c);box(x,y,1,1,white)
  }
  line(17,7,22,1,dark);line(18,7,23,1,blue);
  // Lunch. Taco, rice ball, sandwich, burger and fish.
  start();
  disk(11,11,11,8,dark);disk(11,11,10,7,toast);
  for(let x=3;x<21;x+=3){
    const y=5+Math.round(Math.abs(x-12)*.55);
    disk(x,y,3,3,leaf);disk(x,y-1,2,2,mint);box(x,y,3,2,coral)
  }
  fill(dark,1,14,5,9,11,7,16,7,22,13,22,16,4,19);
  fill(gold,2,14,6,10,12,8,16,8,21,13,21,15,4,18);
  line(5,12,14,9,yellow);spots(toast,[[6,15],[11,12],[14,14],[17,12]]);
  start();
  fill(dark,1,14,8,3,10,1,14,1,21,12,22,16,20,18,4,18,1,16);
  fill(blue,2,14,9,3,13,2,20,12,21,16,4,17,2,16);
  fill(white,3,13,10,2,13,2,19,12,16,15,4,15);
  box(8,10,8,8,sea);box(9,11,2,6,teal);spots(blue,[[9,5],[13,7],[5,12]]);
  start();
  for(const [y,c] of [[11,dark],[10,toast],[8,cream],[7,leaf],[6,mint],[5,red],[4,coral],[3,dark],[2,toast],[1,cream]]){
    fill(c,1,y+5,14,y,22,y+7,3,y+8)
  }
  spots(yellow,[[6,6],[11,4],[15,7]]);
  start();
  disk(11,14,10,5,dark);disk(11,14,9,4,gold);
  box(1,10,21,5,dark);box(3,12,18,2,shadow);
  fill(yellow,2,10,21,10,19,12,14,12,11,15,7,12,3,12);
  for(let x=2;x<22;x+=3)disk(x,9,2,2,leaf);
  box(3,8,18,2,coral);disk(11,7,10,6,dark);disk(11,7,9,5,toast);
  disk(11,6,8,4,gold);box(2,8,19,2,gold);
  spots(white,[[7,5],[11,3],[13,6],[16,5]]);
  start();
  fill(dark,0,4,7,8,12,4,18,4,23,9,23,12,17,16,12,16,7,12,0,16);
  fill(coral,1,6,7,9,13,5,18,5,22,9,22,11,16,15,12,15,7,11,1,14);
  line(10,12,19,12,cream);box(17,8,3,3,dark);box(17,8,1,1,white);
  line(11,7,13,10,shadow);line(8,8,10,11,shadow);
  // Afternoon snacks. Strawberry cake, cookie, apple, flan, melon.
  start();
  fill(dark,2,10,12,3,20,6,21,17,2,18);
  box(3,10,17,7,yellow);box(3,13,17,2,pink);box(3,14,17,1,red);
  fill(white,3,10,12,4,19,7,19,11,4,11);strawberry(14,6);
  start();
  disk(11,10,9,9,dark);disk(11,10,8,8,toast);disk(11,9,8,7,gold);
  for(const [x,y] of [[8,6],[6,12],[14,5],[11,11],[14,15],[17,9]]){
    disk(x,y,1,1,dark);box(x,y-1,1,1,shadow)
  }
  start();
  for(const x of [8,14]){
    disk(x,11,6,8,dark);disk(x,11,5,7,red);disk(x,10,5,5,coral)
  }
  box(10,7,3,10,coral);box(6,7,2,4,cream);line(11,6,10,0,dark);
  fill(leaf,12,4,14,1,19,0,16,4);line(13,3,17,1,mint);
  start();
  disk(11,16,11,3,dark);disk(11,16,10,2,white);
  fill(shadow,3,15,6,5,17,5,20,15,16,17,7,17);
  fill(yellow,4,14,7,6,16,6,19,14,15,16,7,16);box(6,9,2,5,cream);
  disk(11,6,6,3,shadow);disk(11,5,5,2,toast);box(13,6,3,5,shadow);disk(12,3,2,2,red);
  start();
  for(const [y,c] of [[0,dark],[-1,leaf],[-3,mint],[-4,cream],[-5,coral]]){
    fill(c,0,9+y,23,9+y,21,15+y,15,19+y,8,19+y,2,15+y)
  }
  for(const [x,y] of [[5,7],[9,10],[13,7],[16,10],[19,7]])box(x,y,1,2,dark);
  // Dinner. Noodles, pizza, dumplings, roast drumstick, nigiri.
  start();bowl(gold,red);disk(7,7,3,3,white);disk(7,7,2,2,yellow);
  for(let i=0;i<3;i++)line(11,6+i*2,15,5+i*2,cream);
  spots(leaf,[[12,8],[16,7],[8,10]]);line(16,7,21,0,dark);line(18,7,23,0,shadow);
  start();
  fill(dark,1,5,6,2,14,1,22,5,12,19,10,19);
  fill(yellow,3,6,10,3,20,6,11,18);
  fill(toast,2,5,6,3,14,2,21,5,20,7,13,5,6,6,3,7);
  for(const [x,y] of [[8,8],[15,8],[11,13]])disk(x,y,2,2,red);
  spots(leaf,[[10,10],[13,6]]);
  start();
  for(const [x,y] of [[11,3],[6,9],[16,10]]){
    fill(dark,x-6,y+6,x-3,y+1,x,y,x+4,y+1,x+6,y+6,x+3,y+8,x-3,y+8);
    fill(cream,x-5,y+6,x-2,y+1,x+2,y+1,x+5,y+6,x+2,y+7,x-2,y+7);
    for(let j=-2;j<=2;j+=2)line(x+j,y+2,x+j+1,y+4,toast)
  }
  start();
  fill(dark,1,15,11,8,13,11,5,19,1,19);
  for(const [x,y] of [[2,15],[5,17]]){disk(x,y,2,2,dark);disk(x,y,1,1,white)}
  line(3,16,11,9,white);line(4,17,12,10,cream);
  disk(14,8,8,7,dark);disk(14,8,7,6,shadow);disk(14,7,7,5,toast);
  disk(16,6,4,3,gold);box(15,4,3,1,cream);
  start();
  disk(11,12,10,6,dark);disk(11,12,9,5,blue);disk(11,11,9,4,white);
  fill(dark,0,9,3,4,10,2,18,3,23,9,20,11,12,10,2,12);
  fill(coral,1,9,4,5,10,3,18,4,22,9,12,9,3,11);
  for(const x of [5,10,15])line(x,5,x+3,9,cream);
  box(10,3,4,14,sea);box(10,4,1,9,teal);
  return {food};
}
