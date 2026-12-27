/**
 * First-Person 2D Interactive Room View Controller.
 * Renders straight-on vivid 2D room scenes with realistic character standees,
 * clickable scene hotspots, liftable props, wall switches, sliding plate triggers,
 * and room-to-room doorway transitions — synced live with EscapeGameEngine state.
 */

import { getFirstPersonBackdropSrc } from '../art/firstPersonScenes.js';
import { getCharacterSpec, renderAnimatedCharacter } from '../art/animatedCharacters.js';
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
    for (let i = 0; i < 8; i++) {
      const sp = document.createElement('span');
      sp.className = 'fp-particle';
      sp.textContent = glyphs[i % glyphs.length];
      sp.style.left = `${(i * 11.7 + 5) % 94}%`;
      sp.style.top = `${(i * 13 + 7) % 76}%`;
      sp.style.animationDelay = `${(i * 0.65).toFixed(2)}s`;
      sp.style.animationDuration = `${(5.8 + (i % 4) * 1.5).toFixed(2)}s`;
      this.particlesEl.appendChild(sp);
    }
  }

  /**
   * Create a clean, invisible diegetic hotspot directly over a painted object
   * (no floating text banner, no dotted lines!). Subtle motion & warm radial glow
   * appear ONLY when the player clicks the object.
   */
  createDiegeticHotspot({ x, y, w = 11, h = 15, ariaLabel, kind = 'item', onClick }) {
    const zone = document.createElement('button');
    zone.type = 'button';
    zone.className = `fp-diegetic fp-diegetic--${kind}`;
    zone.style.left = `${x}%`;
    zone.style.top = `${y}%`;
    zone.style.width = `${w}%`;
    zone.style.height = `${h}%`;
    zone.setAttribute('aria-label', ariaLabel);
    zone.innerHTML = `<span class="fp-diegetic-glow" aria-hidden="true"></span>`;

    zone.addEventListener('click', () => {
      sound.ensureContext();
      zone.classList.remove('is-clicked');
      void zone.offsetWidth;
      zone.classList.add('is-clicked');
      // Let the subtle click glow & motion register cleanly right as interaction fires
      window.setTimeout(() => {
        onClick();
      }, 170);
    });
    return zone;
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

    // 0. Diegetic Painted-Scene Hidden Treasures (click-only glow & motion -> Satchel Tools & Gifts)
    const sceneProps = getSceneHotspotsForRoom(state.scenario.id, room.id);
    for (const prop of sceneProps) {
      const foundKey = `scene_prop_${prop.id}`;
      if (state.isFlagSet(foundKey)) continue;

      const zone = this.createDiegeticHotspot({
        x: prop.x,
        y: prop.y,
        w: prop.w || 11,
        h: prop.h || 15,
        ariaLabel: `Inspect ${prop.name}`,
        kind: 'scene',
        onClick: () => {
          state.flags.add(foundKey);
          if (prop.item) {
            this.engine.giveItem(prop.item);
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
        }
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 1. Doors: back doors (←) sit neatly in bottom navBar; forward/exit doors are diegetic over the painted archway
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
      const zone = this.createDiegeticHotspot({
        x: pos.x,
        y: pos.y,
        w: 15,
        h: 32,
        ariaLabel: `${door.label}${unlocked ? ' (Unlocked)' : ' (Locked)'}`,
        kind: 'door',
        onClick: () => this.engine.activateDoor(door)
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 2. Liftable props (rugs, cushions, cauldron lids, sails, flower pots — NO floating label!)
    for (const prop of room.liftables || []) {
      const lifted = state.isFlagSet(`lifted_${prop.id}`);
      if (lifted) continue;
      const pos = prop.fp || mapTileToFp(prop.col, prop.row);

      const zone = this.createDiegeticHotspot({
        x: pos.x,
        y: pos.y,
        w: 16,
        h: 15,
        ariaLabel: `Lift ${prop.name}`,
        kind: 'prop',
        onClick: () => this.engine.interactLiftable(prop)
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 3. Switches & Timed Levers (diegetic — click glows & pulls!)
    for (const sw of room.switches || []) {
      const isOn = state.isSwitchOn(sw.id);
      const pos = sw.fp || mapTileToFp(sw.col, sw.row);

      const zone = this.createDiegeticHotspot({
        x: pos.x,
        y: pos.y,
        w: 10,
        h: 14,
        ariaLabel: `${sw.name} (${isOn ? 'ON' : 'PULL'})`,
        kind: 'switch',
        onClick: () => this.engine.interactSwitch(sw)
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 4. Movable Blocks -> Floor Plates Alignment Station (when room has plates!)
    if ((room.plates || []).length > 0 && room.platesFlag) {
      const pos = room.platesFp || { x: 50, y: 76 };
      const firstBlock = (room.blocks || [])[0];
      const label = room.platesStationName || `Align ${firstBlock?.name || 'Blocks'}s`;

      const zone = this.createDiegeticHotspot({
        x: pos.x,
        y: pos.y,
        w: 16,
        h: 16,
        ariaLabel: label,
        kind: 'puzzle',
        onClick: () => this.engine.openPlateAlignModal(room)
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 5. Puzzle Stations, Treats, and Inspectable Clues (NO floating header pills!)
    for (const obj of room.objects || []) {
      if (obj.itemId && state.hasCollectedItem(obj.itemId)) continue;
      const pos = obj.fp || mapTileToFp(obj.col, obj.row);

      const zone = this.createDiegeticHotspot({
        x: pos.x,
        y: pos.y,
        w: 13,
        h: 16,
        ariaLabel: obj.name,
        kind: 'puzzle',
        onClick: () => this.engine.interactObject(obj)
      });
      this.hotspotLayer.appendChild(zone);
    }

    // 6. Lifelike Grounded Full-Body Painted Characters Standing Firmly on the Room Floor
    (room.npcs || []).forEach((npc, idx) => {
      const hasAlert = state.doesNpcHaveAlert(npc);
      const pos = npc.fp || mapTileToFp(npc.col, npc.row);
      const spec = getCharacterSpec(npc.portraitId, npc.customFriend || null, npc);

      // Anchor NPCs firmly on the real floor plane (never floating mid-wall/mid-window!)
      const floorX = Math.max(16, Math.min(84, pos.x));
      const floorY = spec.floorY || 88;

      const actor = document.createElement('button');
      actor.type = 'button';
      actor.className = `fp-npc-actor ${spec.sizeClass}` + (hasAlert ? ' has-alert' : '');
      actor.style.left = `${floorX}%`;
      actor.style.top = `${floorY}%`;
      actor.style.animationDelay = `${(idx * 0.55).toFixed(2)}s`;
      actor.setAttribute('aria-label', `Talk to ${npc.name}`);
      actor.innerHTML = `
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
