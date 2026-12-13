// Album miniatures share the layers used by the live pet.
function portraits(art){
 return Array.from({length:14},(_,id)=>{
  const c=document.createElement('canvas');c.width=46;c.height=37;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.scale(.5,.5);g.translate(-34,0);
  const place=(key,n,x,y,w,h)=>{const image=art[key][n];g.drawImage(image,x,y,w??image.width,h??image.height)};
  const v=id===2?1:id===8?2:0,d=id===4?6:0;
  if(id===11)place('ghostBack',0,30,0);
  else if(id===9){
   place('helmetBack',0,30,0);place('earL',v,50,16,19,19);place('earR',v,88,16,19,19)
  }else{place('earL',v,44,13);place('earR',v,94,13)}
  place('face',v,42,16);
  if(id===1){place('cap',0,44,1);place('pom',0,114,21)}
  if(id===2){
   g.fillStyle='#aaf767';
   for(const j of [-1,1]){
    for(let i=0;i<16;i++)g.fillRect(80+j*(10+Math.floor(i/2)),21-i,3,2);
    place('bulb',0,77+j*17,0);
   }
  }
  if(id>=5&&id<=7)place(['citrus','baseball','ribbon'][id-5],0,30,0);
  if(id===8){
   for(const x of [54,88]){place('eye',0,x,30,18,14);place('eye',0,x+1,44,15,10)}
  }else{
   place('eye',0,54,31+d);place('eye',0,88,31-d)
  }
  place('mouth',id===3?5:0,71,57);
  if(id===9)place('helmetFront',0,30,0);
  if(id===10)place('captain',0,30,0);
  if(id===11)place('ghostFront',0,30,0);
  if(id===12){place('detective',0,30,0);place('lens',0,48,29)}
  if(id===13)place('pajamas',0,30,0);
  return c
 })
}
