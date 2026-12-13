// The head anchor is (30, 0) in the 160 × 120 scene.
// The lens and the bear have their own anchors for animation.
function costumeArt() {
  const art = {};
  const ink = '#211c37', cream = '#fff4d4', white = '#fffefa';
  const gold = '#ffbd53', sun = '#fff083', copper = '#ab5939';
  let ctx;
  function begin(name, width = 100, height = 96) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    ctx = c.getContext('2d');
    art[name] = [c];
  }
  function block(color, x, y, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function line(color, x, y, u, v) {
    const n = Math.max(1, Math.abs(u-x), Math.abs(v-y));
    for (let i = 0; i <= n; i++) {
      block(color, x + Math.round((u-x)*i/n), y + Math.round((v-y)*i/n));
    }
  }
  function fill(color, ...points) {
    const rows = points.filter((_,i) => i%2);
    for (let y = Math.min(...rows); y <= Math.max(...rows); y++) {
      const ends = [];
      for (let i = 0, j = points.length-2; i < points.length; j=i, i+=2) {
        const a = points[i+1], b = points[j+1];
        if ((a > y) !== (b > y)) {
          ends.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)));
        }
      }
      ends.sort((a,b) => a-b);
      for (let i = 0; i < ends.length; i+=2) block(color, ends[i], y, 1+ends[i+1]-ends[i]);
    }
    for (let i = 0, j = points.length-2; i < points.length; j=i, i+=2) {
      line(color, points[j], points[j+1], points[i], points[i+1]);
    }
  }
  function disk(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      const width = Math.round(rx * Math.sqrt(1 - (j/ry)**2));
      block(color, x-width, y+j, width*2+1);
    }
  }
  function glimmer(x, y, color, r = 2) {
    block(color, x-r, y, 2*r+1);
    block(color, x, y-r, 1, 2*r+1);
    if (r >= 3) block(color, x-1, y-1, 3, 3);
    block(white, x, y);
  }

  // Pale silk with a scalloped hem. The hood has a real opening so that
  // a translucent Meimei can show the night sky through the fabric.
  const deep = '#29516a', jade = '#388995', mint = '#6ad9ca';
  const aqua = '#b1f8dc', frost = '#e7ffed';
  begin('ghostBack');
  for (const [x,y] of [[7,23],[88,12]]) {
    fill(deep,x-4,y, x-3,y-5, x,y-8, x-1,y-11, x+3,y-8, x+4,y-3, x+6,y-5, x+5,y+1, x+2,y+4, x-2,y+3);
    fill(mint,x-3,y, x+1,y-7, x+3,y-1, x+4,y-2, x+3,y+2, x-1,y+2);
    disk(frost,x,y,1,2);
  }
  glimmer(95,24,aqua);
  glimmer(20,8,white);
  begin('ghostFront');
  // The curve follows the forehead to leave a narrow strip of markings.
  for (let x = 1; x < 99; x++) {
    const q = Math.abs(x-49.5);
    const top = Math.round(3 + 34*(1-Math.sqrt(Math.max(0,1-(q/40)**2))));
    const bottom = Math.round(78 + 4*Math.cos((x-2)*.31) - 3*Math.sin(x*.13));
    for (let y = top; y <= bottom; y++) {
      const edge = y < 37 ? 40 : 40 + (y-37)*.18 + 1.2*Math.sin(y*.22);
      if (q > edge) continue;
      const opening = Math.hypot((x-49.5)/34.8, (y-45.5)/25.9);
      if (opening < 1) continue;
      const fold = Math.cos(x*.31 + (y-77)*.06);
      let c = frost;
      if (y-top <= 1 || y === bottom || edge-q < 1.4) c = deep;
      else if (opening < 1.055) c = jade;
      else if (opening < 1.12) c = mint;
      else if (y-top <= 2 || edge-q <= 3 || bottom-y <= 1) c = aqua;
      else if (bottom-y <= 3 || (y>62 && fold<-.72)) c = mint;
      else if ((y>53 && fold<-.02) || x>73 || x<15) c = aqua;
      else if (x<44 && y<30) c = white;
      block(c,x,y);
    }
  }
  // A tiny ghost face embroidered into the hood.
  for (const x of [42,55]) {
    disk(deep,x,12,2,3);
    block(white,x-1,10);
    block('#ffafbb',x-2,16,5,2);
  }
  block(deep,47,13,1,2);block(deep,51,13,1,2);block(deep,48,15,3);
  glimmer(17,32,white,3);glimmer(81,24,white,2);
  glimmer(89,52,white,3);glimmer(75,66,white);
  fill(aqua,15,58, 15,47, 18,55, 21,59, 19,67);
  fill(mint,84,49, 85,64, 88,69, 85,66, 82,67);

  // A double-brimmed tweed cap with a tied crown, ear flaps and scarf.
  const coffee = '#573337', cocoa = '#854538', umber = '#a45c38';
  const leather = '#cd8245', wheat = '#efaa5e', honey = '#ffd58b';
  const wine = '#682941', scarf = '#aa3545', scarlet = '#f25e4d';
  begin('detective');
  fill(ink,17,23, 22,15, 32,10, 50,8, 68,10, 79,16, 86,23, 80,25, 20,26);
  for (let x = 19; x <= 80; x++) {
    const q = x - 49;
    const arch = Math.min(1,Math.abs(q)/31);
    const top = 6 + Math.round(16*(1-Math.sqrt(1-arch*arch)));
    const end = 21 + Math.round(arch*arch*3);
    for (let y = top; y < end; y++) {
      const warp = (x+Math.round(q*(21-y)/52))%10;
      const weft = (y-Math.round(arch*arch*3)+10)%9;
      const shade = (warp<3?1:0)+(weft<3?1:0)+(x>65?1:0);
      let color = [wheat,leather,umber,cocoa][shade];
      if (warp===5 || weft===5) color = shade ? leather : honey;
      if (y-top<1 || Math.abs(q)<1) color = coffee;
      block(color,x,y);
    }
  }
  fill(ink,35,2, 41,1, 49,4, 58,1, 64,2, 61,8, 53,9, 48,8, 39,10, 35,7);
  fill(cocoa,37,2, 41,2, 48,6, 40,8, 37,6);
  fill(cocoa,52,6, 59,2, 62,3, 60,7, 54,7);
  line(wheat,37,2,41,2);line(leather,55,5,59,3);
  block(ink,46,4,7,6);block(leather,47,5,5,3);block(honey,47,5,4);
  for (const x of [18,74]) {
    fill(ink,x,20, x+5,16, x+8,20, x+8,32, x+5,37, x,34, x-2,29);
    fill(cocoa,x+1,21, x+5,18, x+6,20, x+6,32, x+4,34, x+1,32, x,29);
    block(umber,x+1,21,5,9);block(leather,x+2,22,1,7);
    block(coffee,x+1,25,6,2);block(gold,x+3,30,2,2);
  }
  fill(ink,19,22, 35,18, 59,18, 77,21, 87,26, 83,29, 65,27, 49,26, 28,28, 14,30, 12,27);
  fill(umber,20,23, 36,20, 59,20, 77,23, 84,26, 81,27, 62,25, 46,24, 29,26, 15,28);
  fill(leather,19,25, 36,20, 58,20, 67,22, 46,22, 34,23);
  line(honey,27,23,39,20);line(wheat,16,27,26,25);
  line(coffee,46,23,75,25);line(cocoa,60,24,78,26);
  fill(ink,22,68, 28,65, 39,71, 54,73, 71,66, 77,64, 81,71, 70,78, 62,80, 48,87, 28,79);
  fill(umber,26,68, 39,73, 59,77, 76,66, 79,70, 68,76, 61,76, 49,84, 30,78);
  fill(wheat,71,68, 76,66, 78,70, 67,75, 61,75);
  fill(wine,26,69, 49,73, 72,68, 68,74, 52,81, 38,78, 29,75);
  fill(scarf,28,69, 49,73, 70,69, 65,73, 50,77, 34,74);
  line(scarlet,35,72,47,74);line(scarlet,54,74,66,71);
  fill(ink,57,76, 65,73, 76,84, 72,83, 72,90, 63,86);
  fill(scarf,59,77, 64,75, 72,82, 70,82, 70,87, 64,85);
  line(scarlet,62,77,69,84);
  disk(wine,59,76,5,4);disk(scarf,58,75,4,3);block(scarlet,56,73,4);

  begin('lens',30,34);
  fill(ink,7,18, 11,21, 4,33, 1,33, 0,29);
  fill(cocoa,7,20, 9,22, 3,32, 1,29);
  line(wheat,2,29,7,22);
  fill(copper,6,19, 11,21, 9,25, 4,22);
  line(gold,5,21,9,23);
  for (let y = 0; y < 24; y++) {
    for (let x = 2; x <= 26; x++) {
      const dx = x-14, dy = y-11, r = Math.hypot(dx,dy);
      if (r>11.95 || r<8.65) continue;
      const color = r>10.98 || r<9.25 ? ink : dx+dy<0 ? sun : dy<4 ? gold : copper;
      block(color,x,y);
    }
  }
  line('#8ce6fd',7,9,10,5);line(white,8,7,10,5);
  line('#78a6dd',18,18,21,15);
  glimmer(22,4,sun,3);
  block(cream,17,21,3);

  // Indigo sleeping cap with a crescent, embroidered stars and a pompom.
  begin('pajamas');
  const indigo = '#3f367d', violet = '#5e55aa', lavender = '#8e83dd';
  const lilac = '#c2b5f6', powder = '#e7dfff', blush = '#fa9cab';
  fill(ink,17,21, 25,14, 38,5, 52,1, 69,1, 81,6, 88,13, 95,28, 90,34, 77,24, 62,19, 29,25, 18,25);
  fill(indigo,19,21, 40,6, 53,3, 69,3, 80,8, 86,14, 93,28, 89,31, 76,22, 61,17, 29,23);
  fill(violet,23,20, 42,6, 57,3, 67,3, 79,9, 84,14, 89,26, 79,17, 65,13, 34,20);
  fill(lavender,26,19, 42,7, 51,5, 44,8, 39,14);
  fill(indigo,63,12, 72,12, 78,16, 72,15, 81,19, 67,16);
  disk(sun,53,10,5);disk(violet,55,8,4);
  for (const [x,y,r] of [[38,14,2],[46,8,1],[62,8,2],[70,10,1],[80,14,2],[86,23,1]]) {
    glimmer(x,y,sun,r);
  }
  fill(ink,18,21, 31,17, 48,15, 66,15, 77,19, 78,26, 75,28, 60,24, 44,24, 31,26, 19,30, 16,27);
  fill(lilac,19,22, 31,19, 49,17, 66,17, 75,20, 76,26, 60,22, 44,22, 31,24, 19,28, 18,26);
  fill(powder,19,22, 36,18, 53,17, 64,17, 70,19, 47,20, 30,22, 20,26);
  line(white,20,23,32,20);line(white,38,18,50,17);
  for (const [x,y] of [[24,23],[32,21],[42,20],[52,19],[63,19],[72,21]]) {
    line(lavender,x,y,x+1,y+2);
  }
  disk(ink,91,32,8);disk(lilac,91,32,6);disk(powder,90,30,5);
  disk(white,88,29,2);block(cream,93,31,2,2);
  fill(ink,25,66, 39,71, 50,73, 69,68, 74,66, 76,78, 57,86, 50,83, 43,87, 28,77);
  fill(violet,27,69, 47,75, 50,80, 43,84, 30,77);
  fill(lavender,28,69, 44,74, 49,79, 39,78, 31,75);
  fill(lilac,28,69, 44,74, 46,76, 34,73);
  fill(violet,51,81, 56,74, 72,69, 73,77, 60,84);
  line(lilac,56,74,72,69);line(powder,55,76,69,71);
  disk(ink,50,80,4);disk(gold,50,80,3);disk(sun,49,79,2);
  block(white,48,78,2);

  begin('teddy',24,27);
  for (const x of [4,19]) {
    disk(ink,x,5,4);disk(leather,x,5,3);disk(blush,x,5,2);
    disk(ink,x,17,4,3);disk(umber,x,17,3,2);
  }
  disk(ink,12,19,8,7);disk(leather,12,19,7,6);disk(honey,12,20,4);
  for (const x of [6,17]) {
    disk(ink,x,23,4,3);disk(umber,x,23,3,2);block(honey,x-1,22,3,2);
  }
  disk(ink,11,9,10,7);disk(umber,11,9,9,6);disk(leather,11,8,8,5);
  disk(honey,11,11,4,3);block(ink,10,10,3,2);block(ink,11,12);
  for (const x of [6,15]) {
    block(ink,x,7,2,3);block(cream,x,7);block(blush,x-1,10,2);
  }
  fill(scarf,7,15, 11,17, 16,15, 16,19, 11,18, 7,19);
  block(scarlet,10,16,3,3);
  return art;
}
