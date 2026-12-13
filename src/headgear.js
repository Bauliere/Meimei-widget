// Two outfits built on Meimei's head anchor. Back shell and visor sandwich
// the movable face, so its eyes and expression are always drawn live.
function headgearArt() {
  const layers = {};
  const ink = '#181831', navy = '#202b4d', sea = '#2e4677', denim = '#4563a1';
  const shade = '#7785ab', mist = '#a7bfd8', pearl = '#dbeaf0', white = '#fffcee';
  const glint = '#ffffff', cyan = '#61e0ee', ice = '#c7ffff', teal = '#2b899f';
  const brass = '#ad5b37', amber = '#e2943e', gold = '#ffc34b', light = '#ffe894';
  let ctx, mirror = false;

  function begin(name) {
    const c = document.createElement('canvas');
    c.width = 100;
    c.height = 84;
    ctx = c.getContext('2d');
    layers[name] = [c];
  }
  function box(color, x, y, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(mirror ? 100 - x - w : x, y, w, h);
  }
  function sides(draw) {
    draw(false);
    mirror = true;
    draw(true);
    mirror = false;
  }
  function stroke(color, x, y, endX, endY) {
    const dx = endX - x, dy = endY - y;
    const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let i = 0; i <= steps; i++) {
      box(color, x + Math.round(dx * i / steps), y + Math.round(dy * i / steps));
    }
  }
  function patch(color, ...points) {
    const rows = points.filter((_, i) => i % 2);
    for (let y = Math.min(...rows); y <= Math.max(...rows); y++) {
      const cuts = [];
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const a = points[i+1], b = points[j+1];
        if ((a > y) !== (b > y)) {
          cuts.push(Math.round(points[i] + (points[j] - points[i]) * (y - a) / (b - a)));
        }
      }
      cuts.sort((a,b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) box(color, cuts[i], y, cuts[i+1] - cuts[i] + 1);
    }
    for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
      stroke(color, points[j], points[j+1], points[i], points[i+1]);
    }
  }

  begin('helmetBack');
  // Comms aerial and its status lamp.
  box(ink, 89, 12, 4, 23);
  box(mist, 90, 13, 2, 18);
  box(ink, 87, 9, 8, 5);
  box(ink, 88, 8, 6, 7);
  box('#e13d53', 88, 10, 6, 3);
  box('#ff704b', 89, 9, 4, 3);
  box('#ffeed6', 89, 9, 2, 2);
  box(ink, 87, 22, 8, 8);
  box(shade, 88, 23, 6, 6);
  box(pearl, 89, 23, 3, 4);

  // Cold blue interior fades to deep indigo around the ears.
  for (let y = 3; y < 79; y++) {
    const half = Math.round(42 * Math.sqrt(1 - ((y - 40.5) / 38) ** 2));
    const color = y < 12 ? teal : y < 17 ? denim : y < 23 ? sea : navy;
    box(color, 50 - half, y, 2 * half);
  }

  begin('helmetFront');
  // Concentric pressure seals with a sunlit upper left edge.
  for (let y = 0; y < 81; y++) {
    for (let x = 5; x < 95; x++) {
      const dx = x - 49.5, dy = (y - 40.5) * 1.11;
      const r = Math.hypot(dx, dy);
      const sun = dx * .6 + dy;
      if (r > 44.2 || r < 36) continue;
      let color;
      if (r > 42.7) color = ink;
      else if (r > 41.5) color = sun < -20 ? glint : sun < 0 ? mist : shade;
      else if (r > 39.2) color = sun < -4 ? white : sun < 18 ? pearl : mist;
      else if (r > 38.0) color = sun < 8 ? shade : denim;
      else if (r > 36.9) color = navy;
      else color = sun < -17 ? cyan : sun > 25 ? teal : sea;
      box(color, x, y);
    }
  }
  // The visor's reflections are confined to its rim.
  patch('#7dcff3', 18,27, 22,21, 29,16, 34,15, 25,22, 21,29);
  patch(ice, 19,26, 22,21, 29,16, 32,15, 24,22, 21,27);
  box(glint, 21,22, 3,3);
  box(glint, 20,23, 5);
  box(glint, 22,20, 1,7);
  box(ice, 17,30, 2,3);
  box(ice, 34,14, 3);
  patch(teal, 81,26, 84,30, 85,35, 83,36);
  box(ice, 82,28, 1,3);
  box(cyan, 84,34, 1,2);
  patch(teal, 82,53, 80,58, 75,62, 77,58);
  box(ice, 80,55, 2,2);
  // Side couplers, ceramic plates and instrument strips.
  sides(right => {
    patch(ink, 2,28, 8,26, 13,30, 13,51, 9,55, 3,54, 0,50, 0,32);
    box(sea, 2,32, 10,18);
    box(shade, 3,30, 7,22);
    box(right ? mist : pearl, 2,33, 5,15);
    box(right ? pearl : glint, 3,31, 4,4);
    box(navy, 2,37, 5,10);
    box(teal, 3,38, 3,8);
    box(cyan, 3,38, 2,6);
    box(ice, 3,39, 1,3);
    box(navy, 8,28, 3,25);
    box(pearl, 9,30, 2,20);
    box(amber, 9,35, 2,10);
    box(gold, 9,36, 1,8);
    box(denim, 4,49, 2,2);
    patch(ink, 22,68, 26,64, 33,68, 49,72, 49,83, 34,82, 26,79, 22,75);
    patch(shade, 24,69, 27,66, 35,70, 49,74, 49,81, 34,80, 25,76);
    patch(pearl, 25,69, 27,67, 38,72, 49,73, 49,78, 35,77, 26,74);
    stroke(white, 29,70, 40,74);
    box(navy, 33,75, 5,3);
    box(cyan, 34,76, 3);
  });
  box(ink, 40,73, 20,10);
  box(mist, 41,74, 18,8);
  box(white, 42,74, 16,2);
  box(navy, 43,76, 14,5);
  box(cyan, 44,77, 5,2);
  box('#fe704f', 51,77, 2,2);
  box(gold, 54,77, 2,2);

  begin('captain');
  // Folded white crown, peaked navy bill and braided brass cord.
  sides(right => {
    patch(ink, 50,1, 38,1, 29,3, 21,6, 16,11, 16,15, 21,20, 24,24, 50,24);
    patch(shade, 50,3, 38,3, 28,5, 21,8, 18,11, 18,15, 25,21, 50,22);
    patch(right ? pearl : white, 50,3, 37,3, 27,5, 22,7, 18,11, 18,14, 23,17, 36,15, 50,15);
    patch(right ? mist : pearl, 50,4, 36,4, 26,7, 36,6, 44,8, 50,9);
    patch(right ? mist : pearl, 20,14, 26,11, 24,14, 31,12, 36,15, 24,17);
    patch(ink, 23,17, 36,14, 50,14, 50,24, 32,25, 23,22);
    patch(sea, 25,18, 36,16, 50,16, 50,21, 31,22, 25,21);
    patch(ink, 23,23, 28,21, 37,20, 50,20, 50,30, 36,29, 27,27);
    patch(navy, 26,23, 31,22, 50,22, 50,28, 37,27, 28,25);
    patch(sea, 29,23, 37,22, 46,23, 37,24, 32,25);
    stroke(amber, 27,25, 36,28);
    stroke(gold, 36,28, 49,29);
    stroke(brass, 26,19, 42,21);
    stroke(gold, 26,18, 42,20);
    stroke(light, 29,18, 36,19);
    box(ink, 24,17, 5,6);
    box(amber, 25,18, 3,4);
    box(light, 25,18, 2,2);
  });
  stroke(glint, 24,7, 36,4);
  box(glint, 34,4, 8);
  // Anchor seal with a hollow eye, crossbar and two raised flukes.
  patch(ink, 41,10, 45,6, 54,6, 58,10, 58,17, 53,23, 46,23, 41,18);
  patch(amber, 42,10, 45,7, 54,7, 57,10, 57,17, 53,22, 46,22, 42,17);
  patch(navy, 43,11, 46,8, 53,8, 56,11, 56,17, 52,21, 47,21, 43,17);
  box(light, 48,9, 4,4);
  box(navy, 49,10, 2,2);
  box(gold, 49,13, 2,7);
  box(light, 46,14, 8);
  sides(() => {
    box(gold, 45,16, 2,2);
    box(gold, 46,18, 2);
    box(gold, 47,19, 3);
    box(light, 45,16, 3);
  });
  // Naval collar and silk scarf. The central knot sits below the chin.
  sides(() => {
    patch(ink, 26,66, 33,68, 49,72, 49,83, 42,81, 34,78, 28,74);
    patch(sea, 28,68, 34,70, 49,73, 49,81, 36,77, 30,74);
    stroke(pearl, 31,72, 46,79);
    stroke(mist, 39,77, 46,80);
    stroke(gold, 33,71, 46,76);
  });
  patch(ink, 44,75, 55,75, 52,82, 47,82);
  patch('#bd304d', 46,76, 53,76, 51,81, 48,81);
  box('#f85a59', 47,76, 5,2);
  return layers;
}
