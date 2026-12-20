/**
 * Cozy storybook top-down 2D Canvas renderer for Zoya's EscapeQuest.
 * Draws 4 themed worlds (Wizard Castle, Smuggler's Island, Mystery School, Secret Pet Palace),
 * animated lighting, props, pushable blocks, floor plates, levers, doors, and sprites.
 */

import { DEFAULT_AVATAR, FRIEND_ROLES } from '../types.js';

export const GRID_COLS = 14;
export const GRID_ROWS = 9;
export const TILE = 64;
export const WORLD_W = GRID_COLS * TILE; // 896
export const WORLD_H = GRID_ROWS * TILE; // 576

const THEMES = {
  wizard: {
    floorA: '#3e3545',
    floorB: '#372e3e',
    grout: '#292130',
    wallTop: '#241b2b',
    wallFace: '#4b3b52',
    wallTrim: '#c9973b',
    rugMain: '#7d2830',
    rugBorder: '#e2b548',
    ambient: 'rgba(255, 196, 102, 0.08)',
    particle: 'rgba(255, 224, 145, 0.55)',
    torches: true
  },
  smuggler: {
    floorA: '#c9b798',
    floorB: '#bfac8c',
    grout: '#9c8a6c',
    wallTop: '#3e4e54',
    wallFace: '#6b797d',
    wallTrim: '#d8b46c',
    rugMain: '#286475',
    rugBorder: '#e8c474',
    ambient: 'rgba(255, 240, 200, 0.07)',
    particle: 'rgba(255, 250, 232, 0.45)',
    torches: false
  },
  school: {
    floorA: '#e4d4b4',
    floorB: '#dcc9a5',
    grout: '#c2ad87',
    wallTop: '#2a4a3b',
    wallFace: '#4c735f',
    wallTrim: '#e5be67',
    rugMain: '#2d5c88',
    rugBorder: '#f0cc75',
    ambient: 'rgba(255, 248, 220, 0.08)',
    particle: 'rgba(255, 245, 200, 0.4)',
    torches: false
  },
  pets: {
    floorA: '#d9e3bd',
    floorB: '#cde0ae',
    grout: '#b4c994',
    wallTop: '#5b4330',
    wallFace: '#8c694b',
    wallTrim: '#f0c46c',
    rugMain: '#c76444',
    rugBorder: '#f7d682',
    ambient: 'rgba(255, 238, 170, 0.09)',
    particle: 'rgba(255, 246, 180, 0.65)',
    torches: false
  }
};

const NPC_SPRITE_COLORS = {
  hermione: { hair: '#6b4226', skin: '#f2cba8', outfit: '#2b2730', accent: '#b83232' },
  ron: { hair: '#c45123', skin: '#f6d4b8', outfit: '#2b2730', accent: '#b83232' },
  harry: { hair: '#1d1a18', skin: '#f2cba8', outfit: '#2b2730', accent: '#e6b422' },
  hagrid: { hair: '#382518', skin: '#e8b691', outfit: '#63432b', accent: '#99754f' },
  dobby: { hair: '#e0b894', skin: '#e6be9a', outfit: '#cfc3aa', accent: '#2f855a', elf: true },
  george: { hair: '#5e3b22', skin: '#f0c8a4', outfit: '#2f6f73', accent: '#e8c474' },
  julian: { hair: '#4e331e', skin: '#f3cca8', outfit: '#34597a', accent: '#d8b46c' },
  anne: { hair: '#b37a32', skin: '#f6d4b8', outfit: '#c4644d', accent: '#f5d27a' },
  dick: { hair: '#6d4423', skin: '#efb98e', outfit: '#3a6f4c', accent: '#e8c474' },
  timmy: { dog: true, fur: '#a87442', ear: '#6e4722', collar: '#8f3028' },
  poppy: { dog: true, fur: '#e5a952', ear: '#c4812d', collar: '#d9534f', bow: true },
  miles: { dog: true, fur: '#f7f2e8', ear: '#6e4527', collar: '#297978', patch: '#7c4f2d' },
  barnaby: { owl: true }
};

export class RoomRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = Array.from({ length: 22 }, (_, i) => ({
      x: ((i * 97) % WORLD_W),
      y: ((i * 61) % WORLD_H),
      r: 1.5 + (i % 3) * 0.9,
      speed: 8 + (i % 5) * 4,
      phase: i * 0.8
    }));
  }

  resizeToContainer(container) {
    const rect = container.getBoundingClientRect();
    const maxW = Math.max(300, rect.width - 8);
    const maxH = Math.max(220, rect.height - 8);
    const scale = Math.min(maxW / WORLD_W, maxH / WORLD_H);
    const cssW = Math.floor(WORLD_W * scale);
    const cssH = Math.floor(WORLD_H * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(WORLD_W * dpr);
    this.canvas.height = Math.round(WORLD_H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * WORLD_W;
    const y = ((clientY - rect.top) / rect.height) * WORLD_H;
    return { x, y, col: Math.floor(x / TILE), row: Math.floor(y / TILE) };
  }

  render(state, timeSec) {
    const ctx = this.ctx;
    const room = state.currentRoom;
    if (!room) return;

    const themeKey = room.themeOverride || state.scenario.theme;
    const theme = THEMES[themeKey] || THEMES.wizard;

    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // 1. Floor tiles
    this.drawFloor(ctx, room, theme);

    // 2. Decorative rugs & floor decals
    this.drawFloorDecor(ctx, room, theme);

    // 3. Floor pressure plates (under blocks)
    for (const plate of room.plates || []) {
      const pressed = state.isPlatePressed(room.id, plate.id);
      this.drawPressurePlate(ctx, plate, pressed, timeSec);
    }

    // 4. Walls & architectural framing
    this.drawWalls(ctx, room, theme, timeSec);

    // 5. Doors & Exits
    for (const door of room.doors || []) {
      const unlocked = state.isDoorUnlocked(door);
      this.drawDoor(ctx, door, unlocked, timeSec, state.glowHotspots);
    }

    // 6. Liftable props (rugs, cushions, pots, books)
    for (const prop of room.liftables || []) {
      const lifted = state.isFlagSet(`lifted_${prop.id}`);
      this.drawLiftable(ctx, prop, lifted, timeSec, state.glowHotspots);
    }

    // 7. Wall switches & timed levers
    for (const sw of room.switches || []) {
      const isOn = state.isSwitchOn(sw.id);
      const timerRatio = state.getLeverRatio(sw.id);
      this.drawSwitch(ctx, sw, isOn, timerRatio, timeSec, state.glowHotspots);
    }

    // 8. Static furniture & puzzle stations
    for (const obj of room.objects || []) {
      const solved = obj.puzzleId ? state.isPuzzleSolved(obj.puzzleId) : state.isFlagSet(`used_${obj.id}`);
      const collected = obj.itemId ? state.hasCollectedItem(obj.itemId) : false;
      this.drawObject(ctx, obj, solved, collected, timeSec, state.glowHotspots, state.nearestTargetId === obj.id);
    }

    // 9. Depth-sorted actors (pushable blocks, NPCs, Player)
    const actors = [];

    for (const block of state.getRoomBlocks(room.id)) {
      const onPlate = state.isBlockOnPlate(room.id, block);
      actors.push({
        y: block.row * TILE + TILE * 0.5,
        draw: () => this.drawPushBlock(ctx, block, onPlate, timeSec)
      });
    }

    for (const npc of room.npcs || []) {
      const hasAlert = state.doesNpcHaveAlert(npc);
      actors.push({
        y: npc.row * TILE + TILE * 0.5,
        draw: () => this.drawNpc(ctx, npc, hasAlert, timeSec, state.nearestTargetId === npc.id)
      });
    }

    actors.push({
      y: state.player.y,
      draw: () => this.drawPlayer(ctx, state.player, state.playerAvatar, timeSec)
    });

    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    // 10. Tap-to-walk destination ripple
    if (state.tapRipple && timeSec - state.tapRipple.t < 0.7) {
      const p = (timeSec - state.tapRipple.t) / 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 200, 82, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.tapRipple.x, state.tapRipple.y, 8 + p * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 11. Warm ambient light & drifting dust motes
    this.drawAtmosphere(ctx, theme, timeSec);
  }

  drawFloor(ctx, room, theme) {
    const isGarden = room.isOutdoor;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const alt = (r + c) % 2 === 0;
        if (isGarden) {
          ctx.fillStyle = alt ? '#76a455' : '#6c994d';
        } else {
          ctx.fillStyle = alt ? theme.floorA : theme.floorB;
        }
        ctx.fillRect(x, y, TILE, TILE);

        // Subtle tile border or wood plank lines
        ctx.strokeStyle = isGarden ? 'rgba(40, 74, 25, 0.14)' : theme.grout;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

        if (isGarden && (r * 7 + c * 13) % 5 === 0) {
          // Tiny storybook flower or pebble
          ctx.fillStyle = (r + c) % 3 === 0 ? '#fff2a6' : '#f7cbd6';
          ctx.beginPath();
          ctx.arc(x + 18 + ((c * 11) % 28), y + 20 + ((r * 17) % 26), 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  drawFloorDecor(ctx, room, theme) {
    if (room.rug) {
      const { col, row, w, h } = room.rug;
      const x = col * TILE + 6;
      const y = row * TILE + 6;
      const rw = w * TILE - 12;
      const rh = h * TILE - 12;

      ctx.save();
      ctx.fillStyle = theme.rugMain;
      this.roundRect(ctx, x, y, rw, rh, 12);
      ctx.fill();

      ctx.strokeStyle = theme.rugBorder;
      ctx.lineWidth = 3;
      this.roundRect(ctx, x + 7, y + 7, rw - 14, rh - 14, 8);
      ctx.stroke();

      // Subtle diamond center motif
      ctx.fillStyle = 'rgba(255, 240, 195, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x + rw / 2, y + 18);
      ctx.lineTo(x + rw - 24, y + rh / 2);
      ctx.lineTo(x + rw / 2, y + rh - 18);
      ctx.lineTo(x + 24, y + rh / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Optional stone walkway in outdoor garden rooms
    if (room.isOutdoor) {
      ctx.save();
      ctx.fillStyle = '#d7ccb2';
      for (let c = 1; c < GRID_COLS - 1; c++) {
        this.roundRect(ctx, c * TILE + 10, 4 * TILE + 12, TILE - 20, TILE - 24, 12);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawWalls(ctx, room, theme, timeSec) {
    const walls = room.wallSet;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (!walls.has(`${c},${r}`)) continue;
        const x = c * TILE;
        const y = r * TILE;

        // Top cap + brick front bevel
        ctx.fillStyle = room.isOutdoor ? '#2f5e2c' : theme.wallTop;
        ctx.fillRect(x, y, TILE, TILE);

        ctx.fillStyle = room.isOutdoor ? '#3e7738' : theme.wallFace;
        ctx.fillRect(x + 2, y + TILE * 0.42, TILE - 4, TILE * 0.56);

        // Trim strip
        ctx.fillStyle = room.isOutdoor ? '#66a152' : theme.wallTrim;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(x, y + TILE * 0.38, TILE, 3);
        ctx.globalAlpha = 1;

        // Garden hedges get leafy tufts
        if (room.isOutdoor) {
          ctx.fillStyle = '#4e8f45';
          ctx.beginPath();
          ctx.arc(x + 18, y + 20, 14, 0, Math.PI * 2);
          ctx.arc(x + 44, y + 22, 15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Flickering warm wall torches / sconces along the top wall
    const torchCols = [3, 10];
    for (const tc of torchCols) {
      if (!walls.has(`${tc},0`)) continue;
      const cx = tc * TILE + TILE / 2;
      const cy = TILE * 0.72;
      const flicker = 1 + Math.sin(timeSec * 9 + tc) * 0.14;

      // Glow halo
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88 * flicker);
      grad.addColorStop(0, theme.torches ? 'rgba(255, 195, 78, 0.34)' : 'rgba(255, 240, 175, 0.24)');
      grad.addColorStop(1, 'rgba(255, 195, 78, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 88 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Bracket & flame/lamp
      ctx.fillStyle = '#5c4228';
      ctx.fillRect(cx - 4, cy - 2, 8, 12);
      ctx.fillStyle = '#ffb838';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 7 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(cx, cy - 7, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDoor(ctx, door, unlocked, timeSec, glowHotspots) {
    const x = door.col * TILE;
    const y = door.row * TILE;
    const cx = x + TILE / 2;
    const cy = y + TILE / 2;

    ctx.save();
    // Doorframe
    ctx.fillStyle = '#3d2a1b';
    this.roundRect(ctx, x + 4, y + 4, TILE - 8, TILE - 8, 10);
    ctx.fill();

    if (door.isExit) {
      ctx.fillStyle = unlocked ? '#f4c74e' : '#6c4832';
      this.roundRect(ctx, x + 9, y + 9, TILE - 18, TILE - 18, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = unlocked ? '#1b2b23' : '#6b4730';
      this.roundRect(ctx, x + 9, y + 9, TILE - 18, TILE - 18, 8);
      ctx.fill();
    }

    if (unlocked) {
      // Shimmering open passage glow
      const pulse = 0.55 + Math.sin(timeSec * 4) * 0.25;
      ctx.strokeStyle = door.isExit
        ? `rgba(255, 245, 185, ${pulse + 0.2})`
        : `rgba(126, 232, 168, ${pulse})`;
      ctx.lineWidth = 3;
      this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 8);
      ctx.stroke();

      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(door.isExit ? '🌟' : '🚪', cx, cy);
    } else {
      // Locked bars + padlock icon
      ctx.strokeStyle = '#30231a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 20, y + 10);
      ctx.lineTo(x + 20, y + TILE - 10);
      ctx.moveTo(x + 44, y + 10);
      ctx.lineTo(x + 44, y + TILE - 10);
      ctx.stroke();

      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', cx, cy);

      if (glowHotspots) {
        this.drawBeaconRing(ctx, cx, cy, timeSec, '#f4c74e');
      }
    }

    // Small directional label pill (clamped inside canvas bounds so perimeter doors never clip)
    const labelText = door.label.slice(0, 15);
    const pillW = Math.max(76, labelText.length * 6.2 + 14);
    const pillX = Math.max(4, Math.min(WORLD_W - pillW - 4, cx - pillW / 2));
    ctx.fillStyle = 'rgba(20, 26, 22, 0.88)';
    this.roundRect(ctx, pillX, y + TILE - 17, pillW, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#fff6df';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, pillX + pillW / 2, y + TILE - 8.5);
    ctx.restore();
  }

  drawPressurePlate(ctx, plate, pressed, timeSec) {
    const x = plate.col * TILE;
    const y = plate.row * TILE;
    const cx = x + TILE / 2;
    const cy = y + TILE / 2;

    ctx.save();
    ctx.fillStyle = pressed ? '#2d7a56' : '#5e564a';
    this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 10);
    ctx.fill();

    ctx.strokeStyle = pressed ? '#98f5c1' : '#d6b66f';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, x + 11, y + 11, TILE - 22, TILE - 22, 8);
    ctx.stroke();

    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pressed ? '✅' : (plate.icon || '⬇️'), cx, cy);

    if (!pressed) {
      const alpha = 0.25 + Math.sin(timeSec * 3.5) * 0.15;
      ctx.strokeStyle = `rgba(244, 200, 82, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 5, y + 5, TILE - 10, TILE - 10);
    }
    ctx.restore();
  }

  drawPushBlock(ctx, block, onPlate, timeSec) {
    const x = block.col * TILE;
    const y = block.row * TILE;

    ctx.save();
    // Soft ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    this.roundRect(ctx, x + 9, y + 14, TILE - 18, TILE - 16, 10);
    ctx.fill();

    // Block body
    const colors = {
      statue: ['#8b8694', '#696473'],
      barrel: ['#9c6536', '#704520'],
      desk: ['#b58248', '#855a2c'],
      dogbed: ['#d47452', '#a85134'],
      crate: ['#a67642', '#7d5429']
    }[block.style] || ['#a67642', '#7d5429'];

    ctx.fillStyle = colors[1];
    this.roundRect(ctx, x + 7, y + 10, TILE - 14, TILE - 16, 10);
    ctx.fill();
    ctx.fillStyle = colors[0];
    this.roundRect(ctx, x + 7, y + 5, TILE - 14, TILE - 22, 10);
    ctx.fill();

    ctx.strokeStyle = onPlate ? '#8bf2b8' : 'rgba(255, 245, 220, 0.45)';
    ctx.lineWidth = onPlate ? 3 : 1.5;
    this.roundRect(ctx, x + 8, y + 6, TILE - 16, TILE - 22, 9);
    ctx.stroke();

    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(block.icon || '📦', x + TILE / 2, y + TILE / 2 - 2);

    if (onPlate) {
      const pulse = 0.5 + Math.sin(timeSec * 5) * 0.3;
      ctx.fillStyle = `rgba(140, 245, 185, ${pulse})`;
      ctx.beginPath();
      ctx.arc(x + TILE - 14, y + 14, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawLiftable(ctx, prop, lifted, timeSec, glowHotspots) {
    const x = prop.col * TILE;
    const y = prop.row * TILE;
    const cx = x + TILE / 2;
    const cy = y + TILE / 2;

    ctx.save();
    if (lifted) {
      // Shifted aside showing empty/revealed spot
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.65;
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(prop.icon || '🧺', cx + 14, cy - 10);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = 'rgba(54, 40, 26, 0.24)';
      this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.55)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 12);
      ctx.stroke();
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(prop.icon || '🪴', cx, cy);

      if (glowHotspots) {
        this.drawBeaconRing(ctx, cx, cy, timeSec, '#e69f1a');
      }
    }
    ctx.restore();
  }

  drawSwitch(ctx, sw, isOn, timerRatio, timeSec, glowHotspots) {
    const x = sw.col * TILE;
    const y = sw.row * TILE;
    const cx = x + TILE / 2;
    const cy = y + TILE / 2;

    ctx.save();
    // Base plate
    ctx.fillStyle = '#3a3530';
    this.roundRect(ctx, x + 12, y + 10, TILE - 24, TILE - 20, 10);
    ctx.fill();
    ctx.strokeStyle = isOn ? '#8bf2b8' : '#d6b062';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lever handle
    ctx.strokeStyle = '#d9c5a0';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(isOn ? cx + 12 : cx - 12, isOn ? cy - 12 : cy - 8);
    ctx.stroke();

    // Knob
    ctx.fillStyle = isOn ? '#4ce08a' : '#e05b46';
    ctx.beginPath();
    ctx.arc(isOn ? cx + 12 : cx - 12, isOn ? cy - 12 : cy - 8, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Active timed countdown arc
    if (timerRatio > 0) {
      ctx.strokeStyle = '#f7ca4f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timerRatio);
      ctx.stroke();
    } else if (!isOn && glowHotspots) {
      this.drawBeaconRing(ctx, cx, cy, timeSec, '#f4c74e');
    }

    // Label
    ctx.fillStyle = 'rgba(20, 26, 22, 0.85)';
    this.roundRect(ctx, cx - 34, y + TILE - 15, 68, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isOn ? 'ON' : (sw.timed ? 'TIMED' : 'OFF'), cx, y + TILE - 7.5);
    ctx.restore();
  }

  drawObject(ctx, obj, solved, collected, timeSec, glowHotspots, isHighlighted) {
    if (obj.itemId && collected) return;

    const x = obj.col * TILE;
    const y = obj.row * TILE;
    const cx = x + TILE / 2;
    const cy = y + TILE / 2;

    ctx.save();
    // Pedestal / table shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Station base
    const baseColor = solved ? '#285e46' : (obj.bgColor || '#4d3a2c');
    ctx.fillStyle = baseColor;
    this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 13);
    ctx.fill();

    ctx.strokeStyle = isHighlighted
      ? '#ffdf78'
      : (solved ? '#84e8b0' : 'rgba(255, 242, 206, 0.42)');
    ctx.lineWidth = isHighlighted ? 3 : 2;
    this.roundRect(ctx, x + 8, y + 8, TILE - 16, TILE - 16, 13);
    ctx.stroke();

    // Icon
    const floatY = obj.itemId ? Math.sin(timeSec * 3.8 + obj.col) * 3 : 0;
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obj.icon || '✨', cx, cy - 1 + floatY);

    if (solved) {
      ctx.fillStyle = '#4ad689';
      ctx.beginPath();
      ctx.arc(x + TILE - 12, y + 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#123322';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('✓', x + TILE - 12, y + 13);
    } else if (glowHotspots || isHighlighted) {
      this.drawBeaconRing(ctx, cx, cy, timeSec, '#f4c74e');
    }

    // Compact label on highlight or for puzzles
    if (isHighlighted || obj.alwaysLabel) {
      const label = obj.name.slice(0, 16);
      const w = Math.max(66, label.length * 6.5 + 14);
      ctx.fillStyle = 'rgba(20, 26, 22, 0.88)';
      this.roundRect(ctx, cx - w / 2, y - 14, w, 17, 6);
      ctx.fill();
      ctx.fillStyle = '#fff5dc';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(label, cx, y - 5.5);
    }
    ctx.restore();
  }

  drawNpc(ctx, npc, hasAlert, timeSec, isHighlighted) {
    const cx = npc.col * TILE + TILE / 2;
    const cy = npc.row * TILE + TILE / 2;
    const bob = Math.sin(timeSec * 3 + npc.col) * 2.2;

    let style = NPC_SPRITE_COLORS[npc.portraitId];
    if (!style && npc.customFriend) {
      const role = FRIEND_ROLES.find((r) => r.id === npc.customFriend.role) || FRIEND_ROLES[0];
      style = { hair: role.hair, skin: role.skin, outfit: role.outfit, accent: '#f5cc66' };
    }
    style = style || { hair: '#4a3222', skin: '#e8bc96', outfit: '#3b6a58', accent: '#f4c74e' };

    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 18, 17, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHighlighted) {
      ctx.strokeStyle = '#ffdf78';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 18, 22, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (style.dog) {
      // Adorable top-down wagging dog sprite (Poppy, Miles, Timmy!)
      const wag = Math.sin(timeSec * 11 + npc.col) * 6;
      // Tail
      ctx.strokeStyle = style.fur;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 6 + bob);
      ctx.lineTo(cx - 21, cy + 2 + wag * 0.6 + bob);
      ctx.stroke();
      // Body
      ctx.fillStyle = style.fur;
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy + 7 + bob, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Collar
      ctx.fillStyle = style.collar;
      ctx.fillRect(cx + 3, cy - 3 + bob, 6, 18);
      // Head
      ctx.fillStyle = style.fur;
      ctx.beginPath();
      ctx.arc(cx + 10, cy - 2 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      if (style.patch) {
        ctx.fillStyle = style.patch;
        ctx.beginPath();
        ctx.arc(cx + 7, cy - 5 + bob, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Floppy ears
      ctx.fillStyle = style.ear;
      ctx.beginPath();
      ctx.ellipse(cx + 1, cy - 9 + bob, 5, 8, 0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 18, cy - 9 + bob, 5, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Eyes & nose
      ctx.fillStyle = '#231812';
      ctx.beginPath();
      ctx.arc(cx + 7, cy - 3 + bob, 2, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy - 3 + bob, 2, 0, Math.PI * 2);
      ctx.arc(cx + 11, cy + 2 + bob, 2.7, 0, Math.PI * 2);
      ctx.fill();
      if (style.bow) {
        ctx.fillStyle = '#e25858';
        ctx.beginPath();
        ctx.arc(cx + 15, cy - 13 + bob, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style.owl) {
      // Barnaby the Owl
      ctx.fillStyle = '#7c5b3e';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4 + bob, 16, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eadbc2';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 9 + bob, 10, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2c2';
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 3 + bob, 5, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 3 + bob, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#221912';
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 3 + bob, 2.3, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 3 + bob, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e09a2b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 1 + bob);
      ctx.lineTo(cx - 3, cy + 4 + bob);
      ctx.lineTo(cx + 3, cy + 4 + bob);
      ctx.closePath();
      ctx.fill();
    } else {
      // Human / Elf NPC sprite
      ctx.fillStyle = style.outfit;
      this.roundRect(ctx, cx - 13, cy + 1 + bob, 26, 18, 8);
      ctx.fill();
      // Scarf / accent stripe
      ctx.fillStyle = style.accent;
      ctx.fillRect(cx - 10, cy + 1 + bob, 20, 4);
      // Elf ears if Dobby
      if (style.elf) {
        ctx.fillStyle = style.skin;
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 7 + bob);
        ctx.lineTo(cx - 24, cy - 10 + bob);
        ctx.lineTo(cx - 12, cy - 1 + bob);
        ctx.moveTo(cx + 12, cy - 7 + bob);
        ctx.lineTo(cx + 24, cy - 10 + bob);
        ctx.lineTo(cx + 12, cy - 1 + bob);
        ctx.fill();
      }
      // Head
      ctx.fillStyle = style.skin;
      ctx.beginPath();
      ctx.arc(cx, cy - 8 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      // Hair crown
      if (!style.elf) {
        ctx.fillStyle = style.hair;
        ctx.beginPath();
        ctx.arc(cx, cy - 12 + bob, 13, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      // Eyes
      ctx.fillStyle = '#231b15';
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 7 + bob, 2, 0, Math.PI * 2);
      ctx.arc(cx + 4.5, cy - 7 + bob, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating speech / quest badge
    if (hasAlert) {
      const floatBadge = Math.sin(timeSec * 5) * 3;
      ctx.fillStyle = '#f6c84c';
      ctx.strokeStyle = '#3b2806';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx + 16, cy - 24 + floatBadge, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1b03';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', cx + 16, cy - 23.5 + floatBadge);
    }

    // Crisp Nameplate
    const nameW = Math.max(48, npc.name.length * 6.8 + 14);
    ctx.fillStyle = 'rgba(20, 26, 22, 0.86)';
    this.roundRect(ctx, cx - nameW / 2, cy + 20, nameW, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#fff6df';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.name, cx, cy + 28);
    ctx.restore();
  }

  drawPlayer(ctx, player, avatarCfg, timeSec) {
    const a = { ...DEFAULT_AVATAR, ...avatarCfg };
    const cx = player.x;
    const cy = player.y;
    const walkBob = player.isMoving ? Math.abs(Math.sin(timeSec * 14)) * 4.5 : Math.sin(timeSec * 3) * 1.2;

    ctx.save();
    // Soft ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 17, 16, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle player aura ring
    ctx.strokeStyle = 'rgba(246, 200, 76, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 17, 19, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Feet step animation
    const stride = player.isMoving ? Math.sin(timeSec * 14) * 4 : 0;
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 15 + stride * 0.5, 4, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 15 - stride * 0.5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Body / outfit
    ctx.fillStyle = a.outfitColor;
    this.roundRect(ctx, cx - 13, cy - 1 - walkBob, 26, 18, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Ponytail / braids behind head
    if (a.hairStyle === 'ponytail') {
      ctx.fillStyle = a.hairColor;
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 12 - walkBob, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (a.hairStyle === 'bun') {
      ctx.fillStyle = a.hairColor;
      ctx.beginPath();
      ctx.arc(cx, cy - 23 - walkBob, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = a.skinTone;
    ctx.beginPath();
    ctx.arc(cx, cy - 10 - walkBob, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair top
    ctx.fillStyle = a.hairColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 13 - walkBob, 13.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // Directional eyes
    const lookX = player.facing === 'left' ? -3 : player.facing === 'right' ? 3 : 0;
    const lookY = player.facing === 'up' ? -2 : 0;
    if (player.facing !== 'up') {
      ctx.fillStyle = '#231b15';
      ctx.beginPath();
      ctx.arc(cx - 4.5 + lookX, cy - 9 + lookY - walkBob, 2.2, 0, Math.PI * 2);
      ctx.arc(cx + 4.5 + lookX, cy - 9 + lookY - walkBob, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (a.accessory === 'glasses') {
        ctx.strokeStyle = '#231b15';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx - 4.5 + lookX, cy - 9 + lookY - walkBob, 4.2, 0, Math.PI * 2);
        ctx.arc(cx + 4.5 + lookX, cy - 9 + lookY - walkBob, 4.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Accessory hat or star
    if (a.accessory === 'hat') {
      ctx.fillStyle = a.outfitColor;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 20 - walkBob, 15, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - 20 - walkBob, 9, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (a.accessory === 'star') {
      ctx.fillStyle = '#f7ca48';
      ctx.beginPath();
      ctx.arc(cx + 9, cy - 18 - walkBob, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawBeaconRing(ctx, cx, cy, timeSec, color) {
    const pulse = (Math.sin(timeSec * 4) + 1) / 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.25 + pulse * 0.45;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 22 + pulse * 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawAtmosphere(ctx, theme, timeSec) {
    ctx.save();
    ctx.fillStyle = theme.ambient;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle floating dust / firefly motes
    ctx.fillStyle = theme.particle;
    for (const p of this.particles) {
      const px = (p.x + Math.sin(timeSec * 0.6 + p.phase) * 18 + WORLD_W) % WORLD_W;
      const py = (p.y - timeSec * p.speed + WORLD_H * 100) % WORLD_H;
      const alpha = 0.35 + Math.sin(timeSec * 2.5 + p.phase) * 0.25;
      ctx.globalAlpha = Math.max(0.1, alpha);
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
