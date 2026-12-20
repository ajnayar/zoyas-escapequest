/**
 * First-Person 2D Scene Backdrop Resolver & Painterly Canvas Generator.
 * Serves the high-craft static illustrations for Wizard Castle & Smuggler's Island,
 * and paints vivid straight-on perspective 2D scenes for Mystery School & Secret Pet Palace.
 */

const STATIC_ROOM_IMAGES = {
  'wizard:study': './assets/rooms/wizard_study.jpg',
  'wizard:dungeon': './assets/rooms/wizard_dungeon.jpg',
  'wizard:astronomy': './assets/rooms/wizard_astronomy.jpg',
  'wizard:vault': './assets/rooms/wizard_vault.jpg',
  'smuggler:courtyard': './assets/rooms/smuggler_courtyard.jpg',
  'smuggler:watchtower': './assets/rooms/smuggler_watchtower.jpg',
  'smuggler:tunnel': './assets/rooms/smuggler_tunnel.jpg',
  'smuggler:vault': './assets/rooms/smuggler_vault.jpg'
};

const generatedCache = new Map();

export function getFirstPersonBackdropSrc(scenarioId, roomId) {
  const key = `${scenarioId}:${roomId}`;
  if (STATIC_ROOM_IMAGES[key]) {
    return STATIC_ROOM_IMAGES[key];
  }
  if (generatedCache.has(key)) {
    return generatedCache.get(key);
  }
  const url = renderProceduralScene(scenarioId, roomId);
  generatedCache.set(key, url);
  return url;
}

function renderProceduralScene(scenarioId, roomId) {
  const W = 1024;
  const H = 576;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  if (scenarioId === 'school') {
    if (roomId === 'homeroom') drawSchoolHomeroom(ctx, W, H);
    else if (roomId === 'library') drawSchoolLibrary(ctx, W, H);
    else if (roomId === 'lab') drawSchoolLab(ctx, W, H);
    else drawSchoolLobby(ctx, W, H);
  } else {
    if (roomId === 'sunroom') drawPetsSunroom(ctx, W, H);
    else if (roomId === 'pantry') drawPetsPantry(ctx, W, H);
    else if (roomId === 'garden') drawPetsGarden(ctx, W, H);
    else drawPetsPavilion(ctx, W, H);
  }

  return c.toDataURL('image/jpeg', 0.88);
}

/* ==================== SHARED PERSPECTIVE ROOM HELPERS ==================== */
function drawPerspectiveShell(ctx, W, H, opts) {
  const { wallTop, wallBottom, sideWall, floorTop, floorBottom, ceilingColor, trim } = opts;

  // Back wall bounds: x from 140..884, y from 72..410
  const bx1 = 140, bx2 = 884, by1 = 72, by2 = 408;

  // Ceiling
  const cg = ctx.createLinearGradient(0, 0, 0, by1);
  cg.addColorStop(0, ceilingColor[0]);
  cg.addColorStop(1, ceilingColor[1]);
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(bx2, by1); ctx.lineTo(bx1, by1);
  ctx.closePath(); ctx.fill();

  // Floor
  const fg = ctx.createLinearGradient(0, by2, 0, H);
  fg.addColorStop(0, floorTop);
  fg.addColorStop(1, floorBottom);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(bx1, by2); ctx.lineTo(bx2, by2); ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();

  // Floor planks / tiles perspective lines
  ctx.strokeStyle = 'rgba(40, 26, 12, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const xTop = bx1 + (bx2 - bx1) * t;
    const xBot = -60 + (W + 120) * t;
    ctx.beginPath(); ctx.moveTo(xTop, by2); ctx.lineTo(xBot, H); ctx.stroke();
  }
  for (const ry of [438, 476, 522]) {
    ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke();
  }

  // Left & Right side walls
  ctx.fillStyle = sideWall;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(bx2, by1); ctx.lineTo(bx2, by2); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  // Back wall
  const wg = ctx.createLinearGradient(0, by1, 0, by2);
  wg.addColorStop(0, wallTop);
  wg.addColorStop(1, wallBottom);
  ctx.fillStyle = wg;
  ctx.fillRect(bx1, by1, bx2 - bx1, by2 - by1);

  // Wainscoting / wooden baseboard trim
  ctx.fillStyle = trim;
  ctx.fillRect(bx1, by2 - 58, bx2 - bx1, 58);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(bx1, by2 - 58, bx2 - bx1, 5);
  ctx.beginPath(); ctx.moveTo(0, H - 78); ctx.lineTo(bx1, by2 - 58); ctx.lineTo(bx1, by2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, H - 78); ctx.lineTo(bx2, by2 - 58); ctx.lineTo(bx2, by2); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

function drawArchDoor(ctx, x, y, w, h, frameColor, doorColor, glow = true) {
  ctx.save();
  if (glow) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.9);
    g.addColorStop(0, 'rgba(255, 224, 130, 0.32)');
    g.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w * 0.9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = frameColor;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.lineTo(x - 10, y + w * 0.45);
  ctx.arc(x + w / 2, y + w * 0.45, w / 2 + 10, Math.PI, 0);
  ctx.lineTo(x + w + 10, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = doorColor;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w * 0.45);
  ctx.arc(x + w / 2, y + w * 0.45, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Door planks & brass handle
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.33, y + w * 0.25); ctx.lineTo(x + w * 0.33, y + h);
  ctx.moveTo(x + w * 0.67, y + w * 0.25); ctx.lineTo(x + w * 0.67, y + h);
  ctx.stroke();

  ctx.fillStyle = '#e6b84c';
  ctx.beginPath(); ctx.arc(x + w - 16, y + h * 0.62, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSunbeam(ctx, x1, y1, x2, y2, x3, y3, x4, y4, alpha = 0.16) {
  ctx.save();
  const g = ctx.createLinearGradient(x1, y1, x3, y3);
  g.addColorStop(0, `rgba(255, 245, 200, ${alpha})`);
  g.addColorStop(1, 'rgba(255, 245, 200, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, x, y, w, h, skyTop = '#8fc8e8', skyBot = '#f7e5b5') {
  ctx.save();
  ctx.fillStyle = '#4f3622';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  const sg = ctx.createLinearGradient(0, y, 0, y + h);
  sg.addColorStop(0, skyTop);
  sg.addColorStop(1, skyBot);
  ctx.fillStyle = sg;
  ctx.fillRect(x, y, w, h);
  // Clouds / garden tree silhouette
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.arc(x + w * 0.35, y + h * 0.35, 16, 0, Math.PI * 2); ctx.arc(x + w * 0.55, y + h * 0.32, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4e7d44';
  ctx.beginPath(); ctx.arc(x + w * 0.25, y + h * 0.88, 28, 0, Math.PI * 2); ctx.arc(x + w * 0.75, y + h * 0.84, 34, 0, Math.PI * 2); ctx.fill();
  // Mullions
  ctx.strokeStyle = '#4f3622';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

/* ==================== MYSTERY SCHOOL SCENES ==================== */
function drawSchoolHomeroom(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#e7d9bc', wallBottom: '#d8c59e', sideWall: '#c2ae87',
    floorTop: '#b7844d', floorBottom: '#8c5d30',
    ceilingColor: ['#cbb998', '#ded0b4'], trim: '#704927'
  });

  // Left sunny window
  drawWindow(ctx, 26, 130, 88, 210);
  drawSunbeam(ctx, 114, 130, 114, 340, 490, H, 310, H, 0.14);

  // Giant green chalkboard in center
  ctx.fillStyle = '#5c3b1e';
  ctx.fillRect(250, 108, 430, 182);
  ctx.fillStyle = '#234a36';
  ctx.fillRect(262, 120, 406, 158);
  // Subtle chalk grid markings
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(410, 142, 110, 110);
  ctx.beginPath();
  ctx.moveTo(446, 142); ctx.lineTo(446, 252);
  ctx.moveTo(483, 142); ctx.lineTo(483, 252);
  ctx.moveTo(410, 178); ctx.lineTo(520, 178);
  ctx.moveTo(410, 215); ctx.lineTo(520, 215);
  ctx.stroke();

  // Classroom Clock above board
  ctx.fillStyle = '#472c18'; ctx.beginPath(); ctx.arc(465, 92, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff9eb'; ctx.beginPath(); ctx.arc(465, 92, 16, 0, Math.PI * 2); ctx.fill();

  // Teacher desk on left with globe & apple
  ctx.fillStyle = '#754925'; ctx.fillRect(166, 338, 175, 86);
  ctx.fillStyle = '#8c5a30'; ctx.fillRect(158, 326, 190, 16);
  ctx.fillStyle = '#d14334'; ctx.beginPath(); ctx.arc(205, 318, 9, 0, Math.PI * 2); ctx.fill();

  // Two student rolling desks in foreground
  for (const dx of [375, 555]) {
    ctx.fillStyle = '#6b4222'; ctx.fillRect(dx, 388, 108, 62);
    ctx.fillStyle = '#b57b42'; ctx.fillRect(dx - 6, 376, 120, 15);
  }

  // Library door on right
  drawArchDoor(ctx, 735, 196, 112, 212, '#5c3c22', '#7d4e2a');

  // Backpack cubby on far right foreground
  ctx.fillStyle = '#6b4426'; ctx.fillRect(885, 330, 118, 155);
  ctx.fillStyle = '#c4513d'; ctx.beginPath(); ctx.roundRect(905, 355, 52, 68, 12); ctx.fill();
}

function drawSchoolLibrary(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#563e2c', wallBottom: '#422e20', sideWall: '#362519',
    floorTop: '#8a5934', floorBottom: '#633c20',
    ceilingColor: ['#3b2a1d', '#4f3828'], trim: '#382416'
  });

  // Towering bookshelves left & center
  for (const sx of [165, 335, 515]) {
    ctx.fillStyle = '#4f311b';
    ctx.fillRect(sx, 100, 145, 295);
    ctx.fillStyle = '#2d1a0d';
    ctx.fillRect(sx + 10, 112, 125, 270);
    for (let sy = 122; sy <= 332; sy += 52) {
      ctx.fillStyle = '#6b4224';
      ctx.fillRect(sx + 8, sy + 38, 129, 7);
      for (let bx = sx + 14; bx < sx + 128; bx += 15) {
        const colors = ['#9b322e', '#2d5c88', '#336b4b', '#c78928', '#68447c'];
        ctx.fillStyle = colors[(bx + sy) % colors.length];
        ctx.fillRect(bx, sy + 6, 12, 32);
      }
    }
  }

  // Warm green reading lamp & cozy armchair/cushion on bottom right
  ctx.fillStyle = '#2c5e42';
  ctx.beginPath(); ctx.roundRect(760, 395, 165, 86, 20); ctx.fill();
  ctx.fillStyle = '#c4543d';
  ctx.beginPath(); ctx.roundRect(782, 415, 120, 48, 14); ctx.fill();

  // Secret Club Locker with padlock on right wall
  ctx.fillStyle = '#38584a';
  ctx.fillRect(722, 165, 124, 222);
  ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 4;
  ctx.strokeRect(728, 171, 112, 210);
  ctx.fillStyle = '#eab338'; ctx.beginPath(); ctx.arc(784, 275, 14, 0, Math.PI * 2); ctx.fill();

  // North archway to Science Lab (center-right)
  drawArchDoor(ctx, 520, 180, 118, 228, '#4a382b', '#2b473a');
}

function drawSchoolLab(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#2a4648', wallBottom: '#21373a', sideWall: '#1b2d30',
    floorTop: '#969c9e', floorBottom: '#6a7175',
    ceilingColor: ['#1e3033', '#273f42'], trim: '#2c3d40'
  });

  // Glowing Circuit Breaker Panel on left wall
  ctx.fillStyle = '#2c3438';
  ctx.fillRect(195, 145, 190, 165);
  ctx.strokeStyle = '#eab338'; ctx.lineWidth = 4;
  ctx.strokeRect(202, 152, 176, 151);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f4c74e' : '#53d8fb';
    ctx.beginPath(); ctx.arc(232 + i * 38, 195, 11, 0, Math.PI * 2); ctx.fill();
  }

  // Science Lab Bench with colorful glowing beakers & balance scale
  ctx.fillStyle = '#3a2c24'; ctx.fillRect(280, 326, 360, 95);
  ctx.fillStyle = '#23282b'; ctx.fillRect(268, 316, 384, 16);
  const flasks = [
    [325, '#4ee49c'], [370, '#5bc0eb'], [415, '#f2b72e'], [565, '#e86f68']
  ];
  for (const [fx, col] of flasks) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(fx, 300, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(fx - 5, 272, 10, 18);
  }
  // Brass scale silhouette on bench
  ctx.strokeStyle = '#e5b84b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(490, 316); ctx.lineTo(490, 260); ctx.moveTo(454, 268); ctx.lineTo(526, 268); ctx.stroke();

  // Timed Bell Lever on pillar & Lobby Shutter Door on right
  ctx.fillStyle = '#4f5a5e'; ctx.fillRect(675, 195, 42, 105);
  ctx.strokeStyle = '#e6b84c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(696, 245); ctx.lineTo(725, 212); ctx.stroke();

  drawArchDoor(ctx, 745, 182, 122, 226, '#39464a', '#485b61');
}

function drawSchoolLobby(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#f0e2c6', wallBottom: '#dfd0ad', sideWall: '#c8b691',
    floorTop: '#d7c8a8', floorBottom: '#b09d78',
    ceilingColor: ['#cbb78e', '#e5d4b0'], trim: '#634224'
  });

  // Grand school entrance doors in center-right glowing with daylight
  drawArchDoor(ctx, 645, 155, 165, 253, '#57361c', '#d8a648', true);

  // Ornate Dismissal Grandfather Clock on left
  ctx.fillStyle = '#5c361a';
  ctx.fillRect(195, 118, 110, 290);
  ctx.fillStyle = '#fff9e8';
  ctx.beginPath(); ctx.arc(250, 175, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c7922c'; ctx.lineWidth = 4; ctx.stroke();

  // Trophy Display Case in middle
  ctx.fillStyle = '#4f321c'; ctx.fillRect(340, 225, 130, 182);
  ctx.fillStyle = '#c9e4ee'; ctx.fillRect(352, 238, 106, 120);
  ctx.fillStyle = '#eab338'; ctx.beginPath(); ctx.arc(405, 290, 16, 0, Math.PI * 2); ctx.fill();

  // Painted School Campus Mural Frame on center-right wall
  ctx.fillStyle = '#7c5328'; ctx.fillRect(495, 132, 130, 124);
  ctx.fillStyle = '#8ecae6'; ctx.fillRect(507, 144, 106, 56);
  ctx.fillStyle = '#6ba368'; ctx.fillRect(507, 200, 106, 44);
  ctx.fillStyle = '#b84a39'; ctx.fillRect(535, 170, 50, 42);
}

/* ==================== SECRET PET PALACE SCENES ==================== */
function drawPetsSunroom(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#fdf3dc', wallBottom: '#f2e1be', sideWall: '#e3cea2',
    floorTop: '#d7a96c', floorBottom: '#b58042',
    ceilingColor: ['#f5e7c6', '#fcf2db'], trim: '#9e6b3b'
  });

  // Big sunny garden windows across back wall
  drawWindow(ctx, 215, 106, 190, 175, '#78c6f2', '#fef2be');
  drawWindow(ctx, 445, 106, 190, 175, '#78c6f2', '#fef2be');
  drawSunbeam(ctx, 215, 106, 405, 281, 610, H, 220, H, 0.14);

  // Cozy braided pet rug in foreground
  ctx.fillStyle = '#c86246';
  ctx.beginPath(); ctx.ellipse(490, 488, 225, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5ce74'; ctx.lineWidth = 6; ctx.stroke();

  // Plush Velvet Sofa on right-foreground
  ctx.fillStyle = '#36756a';
  ctx.beginPath(); ctx.roundRect(620, 340, 250, 115, 22); ctx.fill();
  ctx.fillStyle = '#e5a952';
  ctx.beginPath(); ctx.roundRect(755, 365, 76, 56, 14); ctx.fill();

  // Toy box on left
  ctx.fillStyle = '#b56c3d'; ctx.fillRect(175, 345, 118, 72);
  ctx.fillStyle = '#e55c54'; ctx.beginPath(); ctx.arc(215, 338, 15, 0, Math.PI * 2); ctx.fill();

  // Treat Pantry Door on right wall
  drawArchDoor(ctx, 898, 195, 92, 240, '#85532a', '#b3753f');
}

function drawPetsPantry(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#f8e6c6', wallBottom: '#ebd0a2', sideWall: '#d6b684',
    floorTop: '#e3d0a8', floorBottom: '#c2aa7c',
    ceilingColor: ['#ebd8b4', '#f7ead0'], trim: '#8c5a30'
  });

  // Shelves packed with biscuit jars
  for (const sx of [185, 625]) {
    ctx.fillStyle = '#7c4d26'; ctx.fillRect(sx, 112, 185, 245);
    for (let sy = 148; sy <= 318; sy += 56) {
      ctx.fillStyle = '#5c3618'; ctx.fillRect(sx + 8, sy, 169, 8);
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j % 2 === 0 ? '#f4c76c' : '#d68249';
        ctx.beginPath(); ctx.roundRect(sx + 18 + j * 40, sy - 34, 28, 34, 6); ctx.fill();
      }
    }
  }

  // Garden Arched Glass Door in center-back
  drawArchDoor(ctx, 442, 150, 140, 258, '#6e4522', '#70a862', true);

  // Two plush dog beds in foreground & balance scale counter on left
  ctx.fillStyle = '#855029'; ctx.fillRect(150, 355, 170, 92);
  ctx.strokeStyle = '#d9a43b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(235, 355); ctx.lineTo(235, 295); ctx.moveTo(195, 305); ctx.lineTo(275, 305); ctx.stroke();

  for (const bx of [375, 575]) {
    ctx.fillStyle = '#c85e42';
    ctx.beginPath(); ctx.ellipse(bx, 470, 62, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5dfb6';
    ctx.beginPath(); ctx.ellipse(bx, 466, 44, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPetsGarden(ctx, W, H) {
  // Lush outdoor hedge garden looking straight at the pavilion archway!
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#6bb8e8');
  sky.addColorStop(1, '#e6f5d5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 340);

  // Warm sun & clouds
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(820, 86, 46, 0, Math.PI * 2); ctx.fill();

  // Grass lawn
  const lawn = ctx.createLinearGradient(0, 310, 0, H);
  lawn.addColorStop(0, '#6ea44d');
  lawn.addColorStop(1, '#4c7e34');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 310, W, H - 310);

  // Stone garden path leading into Pavilion arch
  ctx.fillStyle = '#d9cfb6';
  ctx.beginPath();
  ctx.moveTo(430, 330); ctx.lineTo(594, 330); ctx.lineTo(740, H); ctx.lineTo(284, H);
  ctx.closePath(); ctx.fill();

  // Tall manicured garden hedges left & right
  for (const [hx, hw] of [[0, 330], [694, 330]]) {
    ctx.fillStyle = '#386b2d';
    ctx.fillRect(hx, 150, hw, 210);
    ctx.fillStyle = '#4f8c3f';
    for (let cx = hx + 24; cx < hx + hw; cx += 56) {
      ctx.beginPath(); ctx.arc(cx, 155, 36, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Stone Owl Pedestal on left
  ctx.fillStyle = '#b4aa96'; ctx.fillRect(185, 290, 74, 128);
  ctx.fillStyle = '#cfc5b0'; ctx.fillRect(172, 275, 100, 22);

  // Pavilion trellis archway in center-back + Timed Gate Lever
  drawArchDoor(ctx, 438, 145, 148, 210, '#c7b89c', '#f5e1ab', true);
  ctx.fillStyle = '#70583e'; ctx.fillRect(652, 260, 26, 95);
  ctx.strokeStyle = '#eab338'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(665, 292); ctx.lineTo(695, 260); ctx.stroke();

  // Terracotta flower pot & blooming flowers on bottom-left
  ctx.fillStyle = '#c45b3b';
  ctx.beginPath(); ctx.moveTo(95, 425); ctx.lineTo(175, 425); ctx.lineTo(160, 505); ctx.lineTo(110, 505); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7cb4d'; ctx.beginPath(); ctx.arc(135, 405, 20, 0, Math.PI * 2); ctx.fill();
}

function drawPetsPavilion(ctx, W, H) {
  drawPerspectiveShell(ctx, W, H, {
    wallTop: '#fdf0d5', wallBottom: '#f0d8ab', sideWall: '#dec08c',
    floorTop: '#dfd3ba', floorBottom: '#bfb090',
    ceilingColor: ['#f5dfb6', '#faeccf'], trim: '#a6753b'
  });

  // Sparkling Royal Garden Exit gate in center-right
  drawArchDoor(ctx, 640, 155, 168, 253, '#b8862d', '#fce8a6', true);

  // Golden Fountain Valve Board on left
  ctx.fillStyle = '#3b6a75'; ctx.fillRect(185, 255, 195, 152);
  ctx.fillStyle = '#89d4e8'; ctx.fillRect(202, 272, 161, 88);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#e5b338';
    ctx.beginPath(); ctx.arc(225 + i * 38, 382, 11, 0, Math.PI * 2); ctx.fill();
  }

  // Royal Sundial Clock in middle
  ctx.fillStyle = '#c4b89c'; ctx.fillRect(425, 245, 76, 162);
  ctx.fillStyle = '#f4c74e'; ctx.beginPath(); ctx.arc(463, 238, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff9e6'; ctx.beginPath(); ctx.arc(463, 238, 34, 0, Math.PI * 2); ctx.fill();

  // Ornate Poppy & Miles Portrait Frame on right
  ctx.fillStyle = '#8f5f29'; ctx.fillRect(838, 175, 128, 152);
  ctx.fillStyle = '#fae6c0'; ctx.fillRect(850, 187, 104, 128);
  ctx.fillStyle = '#e5a952'; ctx.beginPath(); ctx.arc(884, 256, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7f2e8'; ctx.beginPath(); ctx.arc(922, 256, 22, 0, Math.PI * 2); ctx.fill();
}
