/**
 * First-Person 2D Interactive Room View Controller.
 * Renders straight-on vivid 2D room scenes with realistic character standees,
 * clickable scene hotspots, liftable props, wall switches, sliding plate triggers,
 * and room-to-room doorway transitions — synced live with EscapeGameEngine state.
 */

import { getFirstPersonBackdropSrc } from '../art/firstPersonScenes.js';
import { renderAnimatedCharacter } from '../art/animatedCharacters.js';
import { getSceneHotspotsForRoom } from '../art/sceneHotspots.js';
import { sound } from '../audio/sound.js';

export class FirstPersonView {
  constructor(containerEl, engine) {
    this.container = containerEl;
    this.engine = engine;
    this.lastRoomKey = null;

    this.backdropImg = document.createElement('img');
    this.backdropImg.className = 'fp-backdrop';
    this.backdropImg.alt = 'First-person room scene';

    this.atmosphereEl = document.createElement('div');
    this.atmosphereEl.className = 'fp-atmosphere';

    this.particlesEl = document.createElement('div');
    this.particlesEl.className = 'fp-particles';
    this.particlesEl.setAttribute('aria-hidden', 'true');

    this.hotspotLayer = document.createElement('div');
    this.hotspotLayer.className = 'fp-hotspots';

    this.navBar = document.createElement('div');
    this.navBar.className = 'fp-room-nav';

    this.container.innerHTML = '';
    this.container.append(this.backdropImg, this.atmosphereEl, this.particlesEl, this.hotspotLayer, this.navBar);
  }

  renderParticles(theme) {
    const glyphMap = {
      wizard: ['✨', '·', '✦', '·'],
      smuggler: ['·', '◦', '·', '✦'],
      school: ['·', '✦', '·', '°'],
      pets: ['🌸', '·', '✨', '·']
    };
    const glyphs = glyphMap[theme] || glyphMap.wizard;
    this.particlesEl.innerHTML = '';
    for (let i = 0; i < 10; i++) {
      const sp = document.createElement('span');
      sp.className = 'fp-particle';
      sp.textContent = glyphs[i % glyphs.length];
      sp.style.left = `${(i * 9.7 + 5) % 94}%`;
      sp.style.top = `${(i * 12 + 7) % 78}%`;
      sp.style.animationDelay = `${(i * 0.6).toFixed(2)}s`;
      sp.style.animationDuration = `${(5.5 + (i % 4) * 1.5).toFixed(2)}s`;
      this.particlesEl.appendChild(sp);
    }
  }

  render(state) {
    if (!state || !state.currentRoom) return;
    const room = state.currentRoom;
    const theme = room.themeOverride || state.scenario.theme;
    const roomKey = `${state.scenario.id}:${room.id}`;

    if (this.lastRoomKey !== roomKey) {
      this.lastRoomKey = roomKey;
      this.backdropImg.src = getFirstPersonBackdropSrc(state.scenario.id, room.id);
      this.atmosphereEl.dataset.theme = theme;
      this.renderParticles(theme);
    }

    this.hotspotLayer.innerHTML = '';
    this.navBar.innerHTML = '';

    const glow = state.glowHotspots;

    // 0. Diegetic Interactive Regions mapped directly onto real painted objects in the room image!
    // Clicking grants real usable Tools / Gifts / Clues into the player's Satchel & Journal.
    const sceneProps = getSceneHotspotsForRoom(state.scenario.id, room.id);
    for (const prop of sceneProps) {
      const foundKey = `scene_prop_${prop.id}`;
      if (state.isFlagSet(foundKey)) continue;

      const zone = document.createElement('button');
      zone.type = 'button';
      zone.className = 'fp-scene-zone' + (glow ? ' is-glow' : '');
      zone.style.left = `${prop.x}%`;
      zone.style.top = `${prop.y}%`;
      zone.style.width = `${prop.w}%`;
      zone.style.height = `${prop.h}%`;
      zone.setAttribute('aria-label', `Inspect ${prop.name}`);
      zone.innerHTML = `<span class="fp-scene-tip">✨ ${escapeHtml(prop.name)}</span>`;
      zone.addEventListener('click', () => {
        sound.ensureContext();
        state.flags.add(foundKey);
        if (prop.item) {
          this.engine.giveItem(prop.item);
          if (prop.item.activatesGlow) {
            state.glowHotspots = true;
          }
        }
        if (prop.journal) {
          this.engine.addJournalEntry(foundKey, prop.journal.title, prop.journal.text);
        }
        this.engine.callbacks.onToast(
          prop.item
            ? `Found ${prop.item.icon} ${prop.item.name} in the ${prop.name}! Added to your Satchel.`
            : `Inspected ${prop.name}! Clue saved to your Journal.`
        );
        this.engine.emitHudUpdate();
        this.engine.saveNow();
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 1. Doors: forward/exit doors sit right on the painted doorway; back doors (←) sit neatly in bottom navBar
    for (const door of room.doors || []) {
      const unlocked = state.isDoorUnlocked(door);
      if (door.label.startsWith('←')) {
        const navBtn = document.createElement('button');
        navBtn.type = 'button';
        navBtn.className = 'fp-nav-pill' + (unlocked ? ' is-open' : '');
        navBtn.innerHTML = `🚪 ${escapeHtml(door.label)}`;
        navBtn.addEventListener('click', () => this.engine.activateDoor(door));
        this.navBar.appendChild(navBtn);
        continue;
      }

      const pos = door.fp || mapTileToFp(door.col, door.row);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-hotspot fp-hotspot--door' + (unlocked ? ' is-open' : ' is-locked') + (door.isExit ? ' is-exit' : '');
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.innerHTML = `
        <span class="fp-pin-icon">${unlocked ? (door.isExit ? '🌟' : '🚪') : '🔒'}</span>
        <span class="fp-pin-label">${escapeHtml(door.label)}</span>
      `;
      btn.addEventListener('click', () => this.engine.activateDoor(door));
      this.hotspotLayer.appendChild(btn);
    }

    // 2. Liftable props (rugs, cushions, cauldron lids, sails, flower pots)
    for (const prop of room.liftables || []) {
      const lifted = state.isFlagSet(`lifted_${prop.id}`);
      if (lifted) continue;
      const pos = prop.fp || mapTileToFp(prop.col, prop.row);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-hotspot fp-hotspot--prop' + (glow ? ' is-glow' : '');
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.innerHTML = `
        <span class="fp-pin-icon">${prop.icon || '🔍'}</span>
        <span class="fp-pin-label">Lift ${escapeHtml(prop.name)}</span>
      `;
      btn.addEventListener('click', () => this.engine.interactLiftable(prop));
      this.hotspotLayer.appendChild(btn);
    }

    // 3. Switches & Timed Levers
    for (const sw of room.switches || []) {
      const isOn = state.isSwitchOn(sw.id);
      const pos = sw.fp || mapTileToFp(sw.col, sw.row);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-hotspot fp-hotspot--switch' + (isOn ? ' is-on' : '') + (glow && !isOn ? ' is-glow' : '');
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.innerHTML = `
        <span class="fp-pin-icon">${isOn ? '🟢' : '🎚️'}</span>
        <span class="fp-pin-label">${escapeHtml(sw.name)} (${isOn ? 'ON' : 'PULL'})</span>
      `;
      btn.addEventListener('click', () => this.engine.interactSwitch(sw));
      this.hotspotLayer.appendChild(btn);
    }

    // 4. Movable Blocks -> Floor Plates Alignment Station (when room has plates!)
    if ((room.plates || []).length > 0 && room.platesFlag) {
      const solved = state.isFlagSet(room.platesFlag);
      const pos = room.platesFp || { x: 50, y: 74 };
      const firstBlock = (room.blocks || [])[0];
      const icon = firstBlock?.icon || '📦';
      const label = room.platesStationName || `Align ${firstBlock?.name || 'Blocks'}s`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-hotspot fp-hotspot--puzzle' + (solved ? ' is-solved' : '') + (glow && !solved ? ' is-glow' : '');
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.innerHTML = `
        <span class="fp-pin-icon">${solved ? '✅' : icon}</span>
        <span class="fp-pin-label">${escapeHtml(label)}</span>
      `;
      btn.addEventListener('click', () => this.engine.openPlateAlignModal(room));
      this.hotspotLayer.appendChild(btn);
    }

    // 5. Puzzle Stations, Treats, and Inspectable Clues
    for (const obj of room.objects || []) {
      if (obj.itemId && state.hasCollectedItem(obj.itemId)) continue;
      const solved = obj.puzzleId ? state.isPuzzleSolved(obj.puzzleId) : false;
      const pos = obj.fp || mapTileToFp(obj.col, obj.row);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-hotspot fp-hotspot--puzzle' + (solved ? ' is-solved' : '') + (glow && !solved ? ' is-glow' : '');
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.innerHTML = `
        <span class="fp-pin-icon">${solved ? '✅' : (obj.icon || '✨')}</span>
        <span class="fp-pin-label">${escapeHtml(obj.name)}</span>
      `;
      btn.addEventListener('click', () => this.engine.interactObject(obj));
      this.hotspotLayer.appendChild(btn);
    }

    // 6. Full-Body Animated Articulated Characters Standing in the Scene (NO static circles!)
    (room.npcs || []).forEach((npc, idx) => {
      const hasAlert = state.doesNpcHaveAlert(npc);
      const pos = npc.fp || mapTileToFp(npc.col, npc.row);

      const actor = document.createElement('button');
      actor.type = 'button';
      actor.className = 'fp-npc-actor' + (hasAlert ? ' has-alert' : '');
      actor.style.left = `${pos.x}%`;
      actor.style.top = `${Math.min(58, pos.y)}%`;
      actor.style.animationDelay = `${(idx * 0.55).toFixed(2)}s`;
      actor.setAttribute('aria-label', `Talk to ${npc.name}`);
      actor.innerHTML = `
        ${hasAlert ? '<span class="fp-npc-badge" aria-label="Has quest or clue">!</span>' : ''}
        <div class="fp-npc-sprite">
          ${renderAnimatedCharacter(npc.portraitId, npc.customFriend || null, npc)}
        </div>
        <span class="fp-npc-name">${escapeHtml(npc.name)}</span>
      `;
      actor.addEventListener('click', () => this.engine.interactNpc(npc));
      this.hotspotLayer.appendChild(actor);
    });
  }
}

function mapTileToFp(col, row) {
  const x = Math.max(10, Math.min(90, Math.round(((col + 0.5) / 14) * 84 + 8)));
  const y = Math.max(20, Math.min(84, Math.round(((row + 0.5) / 9) * 62 + 22)));
  return { x, y };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
