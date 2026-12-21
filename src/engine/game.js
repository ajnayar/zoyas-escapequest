/**
 * Top-down 2D Escape Room Live Game Engine.
 * Manages smooth hybrid movement (WASD/Arrows + Tap-to-walk + On-screen D-Pad),
 * pushable blocks on pressure plates, liftable props, switches & timed levers,
 * artifact inventory, NPC dialogue, room transitions, and auto-saving.
 */

import { DIFFICULTIES } from '../types.js';
import { sound } from '../audio/sound.js';
import { findPath } from './pathfinding.js';
import { RoomRenderer, GRID_COLS, GRID_ROWS, TILE } from './renderer.js';
import { FirstPersonView } from './firstPersonView.js';

const PLAYER_SPEED = 230; // logical px / sec
const PUSH_COOLDOWN = 0.24;

export class EscapeGameEngine {
  constructor(canvas, stageContainer, fpStageEl, callbacks) {
    this.canvas = canvas;
    this.stageContainer = stageContainer;
    this.fpStageEl = fpStageEl;
    this.callbacks = callbacks;
    this.renderer = new RoomRenderer(canvas);
    this.firstPersonView = new FirstPersonView(fpStageEl, this);
    this.viewMode = 'firstPerson';

    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTs = 0;
    this.timeSec = 0;

    this.keys = new Set();
    this.dpadDir = null;
    this.stepSoundAcc = 0;
    this.pushCooldown = 0;
    this.autoSaveAcc = 0;
    this.tickSoundSec = -1;

    this.state = null;

    this._onKeyDown = this.handleKeyDown.bind(this);
    this._onKeyUp = this.handleKeyUp.bind(this);
    this._onPointerDown = this.handlePointerDown.bind(this);
    this._onResize = () => {
      if (this.viewMode === 'topDown') {
        this.renderer.resizeToContainer(this.stageContainer);
      }
    };
  }

  startRun(scenario, difficultyId, playerAvatar, savedState = null, viewMode = 'firstPerson') {
    this.stop();
    this.viewMode = viewMode === 'topDown' ? 'topDown' : 'firstPerson';

    const diff = DIFFICULTIES[difficultyId] || DIFFICULTIES.cozy;
    const roomsById = new Map();
    for (const r of scenario.rooms) {
      const wallSet = new Set();
      r.layout.forEach((rowStr, rowIdx) => {
        for (let colIdx = 0; colIdx < rowStr.length; colIdx++) {
          if (rowStr[colIdx] === '#') wallSet.add(`${colIdx},${rowIdx}`);
        }
      });
      roomsById.set(r.id, { ...r, wallSet });
    }

    const startRoom = roomsById.get(savedState?.roomId || scenario.startRoomId) || scenario.rooms[0];

    // Initialize pushable block positions per room
    const blocksByRoom = {};
    for (const r of scenario.rooms) {
      blocksByRoom[r.id] = (savedState?.blocksByRoom?.[r.id] || r.blocks || []).map((b) => ({ ...b }));
    }

    this.state = {
      scenario,
      difficultyId: diff.id,
      diff,
      seed: savedState?.seed ?? scenario.seed,
      playerAvatar,
      roomsById,
      currentRoomId: startRoom.id,
      currentRoom: roomsById.get(startRoom.id),
      player: {
        x: savedState?.player?.x ?? (startRoom.spawn.col * TILE + TILE / 2),
        y: savedState?.player?.y ?? (startRoom.spawn.row * TILE + TILE / 2),
        facing: savedState?.player?.facing || 'down',
        isMoving: false
      },
      path: [],
      pendingTarget: null,
      tapRipple: null,
      nearestTarget: null,
      nearestTargetId: null,
      inventory: savedState?.inventory ? [...savedState.inventory] : [],
      selectedItemId: savedState?.selectedItemId || null,
      collectedItems: new Set(savedState?.collectedItems || []),
      solvedPuzzles: new Set(savedState?.solvedPuzzles || []),
      flags: new Set(savedState?.flags || []),
      visitedRooms: new Set(savedState?.visitedRooms || [startRoom.id]),
      switches: { ...(savedState?.switches || {}) },
      leverTimers: {}, // switchId -> remaining seconds
      journal: savedState?.journal ? [...savedState.journal] : [
        {
          id: 'intro',
          title: scenario.title,
          text: scenario.introJournal
        }
      ],
      blocksByRoom,
      elapsedSeconds: savedState?.elapsedSeconds || 0,
      hintsUsed: savedState?.hintsUsed || 0,
      glowHotspots: diff.glowHotspots,
      timeUpShown: false,

      // Helper methods consumed by RoomRenderer
      getRoomBlocks: (roomId) => this.state.blocksByRoom[roomId] || [],
      isFlagSet: (f) => this.state.flags.has(f),
      isPuzzleSolved: (pId) => this.state.solvedPuzzles.has(pId),
      hasCollectedItem: (itemId) => this.state.collectedItems.has(itemId),
      isSwitchOn: (swId) => Boolean(this.state.switches[swId]),
      getLeverRatio: (swId) => {
        const rem = this.state.leverTimers[swId];
        if (!rem || rem <= 0) return 0;
        return Math.min(1, rem / this.state.diff.leverDuration);
      },
      isPlatePressed: (roomId, plateId) => this.isPlatePressed(roomId, plateId),
      isBlockOnPlate: (roomId, block) => this.isBlockOnPlate(roomId, block),
      isDoorUnlocked: (door) => this.isDoorUnlocked(door),
      doesNpcHaveAlert: (npc) => this.doesNpcHaveAlert(npc)
    };

    this.attachEvents();
    this.applyViewModeVisibility();

    this.running = true;
    this.paused = false;
    this.lastTs = performance.now();
    this.emitHudUpdate();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  applyViewModeVisibility() {
    const isFp = this.viewMode === 'firstPerson';
    this.canvas.hidden = isFp;
    this.fpStageEl.hidden = !isFp;
    if (!isFp) {
      this.renderer.resizeToContainer(this.stageContainer);
    } else if (this.state) {
      this.firstPersonView.render(this.state);
      this.callbacks.onNearestTargetChange(null);
    }
  }

  setViewMode(mode) {
    const next = mode === 'topDown' ? 'topDown' : 'firstPerson';
    if (this.viewMode === next) return;
    this.viewMode = next;
    if (this.state) {
      this.state.path = [];
      this.state.pendingTarget = null;
      this.state.player.isMoving = false;
    }
    this.applyViewModeVisibility();
    this.emitHudUpdate();
  }

  openPlateAlignModal(room) {
    if (!this.state || this.paused) return;
    const s = this.state;
    if (room.platesFlag && s.flags.has(room.platesFlag)) {
      this.callbacks.onToast('Already aligned and locked into place!');
      return;
    }
    const blocks = s.blocksByRoom[room.id] || [];
    const puzzle = {
      type: 'plateAlign',
      badge: 'Room Mechanism Trick',
      title: room.platesStationName || 'Align Objects onto Plates',
      prompt: room.platesPrompt || 'Tap an object to select it, then slide it onto the glowing floor plates! Use Reset Positions if one gets blocked.',
      room,
      blocks,
      hints: [
        'Guide one object onto a floor plate first, keeping a clear path for the second one.',
        'Tap Reset Positions anytime if you want a fresh start.'
      ],
      onMove: () => this.saveNow()
    };
    this.setPaused(true);
    this.callbacks.onOpenPuzzle(puzzle, { name: puzzle.title }, () => {
      if (room.platesFlag) s.flags.add(room.platesFlag);
      sound.playUnlock();
      this.setPaused(false);
      this.callbacks.onToast(room.platesRewardToast || 'Mechanism aligned!');
      this.emitHudUpdate();
      this.saveNow();
    }, () => {
      this.setPaused(false);
    });
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachEvents();
    this.keys.clear();
    this.dpadDir = null;
  }

  setPaused(val) {
    this.paused = Boolean(val);
    if (val) {
      this.keys.clear();
      this.dpadDir = null;
      if (this.state) {
        this.state.path = [];
        this.state.player.isMoving = false;
      }
    }
  }

  attachEvents() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('resize', this._onResize);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
  }

  detachEvents() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
  }

  setDpadDirection(dir) {
    this.dpadDir = dir;
    if (dir && this.state) {
      this.state.path = [];
      this.state.pendingTarget = null;
    }
  }

  selectInventoryItem(itemId) {
    if (!this.state) return;
    this.state.selectedItemId = this.state.selectedItemId === itemId ? null : itemId;
    sound.playSwitch(Boolean(this.state.selectedItemId));
    this.emitHudUpdate();
  }

  resetCurrentRoomBlocks() {
    if (!this.state) return;
    const room = this.state.currentRoom;
    if (!room.blocks || room.blocks.length === 0) {
      this.callbacks.onToast('There are no movable blocks in this room.');
      return;
    }
    this.state.blocksByRoom[room.id] = room.blocks.map((b) => ({ ...b }));
    sound.playPush();
    this.callbacks.onToast('Reset movable blocks in this room!');
    this.checkPlatesAndFlags();
    this.saveNow();
  }

  addExtraTime(seconds = 120) {
    if (!this.state) return;
    this.state.elapsedSeconds = Math.max(0, this.state.elapsedSeconds - seconds);
    this.state.timeUpShown = false;
    this.setPaused(false);
    this.emitHudUpdate();
  }

  handleKeyDown(e) {
    if (this.paused || !this.running || this.viewMode === 'firstPerson') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      this.keys.add(k);
      this.state.path = [];
      this.state.pendingTarget = null;
    } else if (k === ' ' || k === 'e' || k === 'enter') {
      e.preventDefault();
      this.interactWithNearest();
    }
  }

  handleKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
  }

  handlePointerDown(e) {
    if (this.paused || !this.running || !this.state || this.viewMode === 'firstPerson') return;
    sound.ensureContext();
    const pt = this.renderer.screenToWorld(e.clientX, e.clientY);
    this.state.tapRipple = { x: pt.x, y: pt.y, t: this.timeSec };

    const target = this.findEntityAtTile(pt.col, pt.row);
    const pCol = Math.floor(this.state.player.x / TILE);
    const pRow = Math.floor(this.state.player.y / TILE);

    // If clicking an adjacent entity or same tile, interact immediately!
    if (target) {
      const dist = Math.abs(target.col - pCol) + Math.abs(target.row - pRow);
      if (dist <= 1) {
        this.faceTarget(target);
        this.executeInteraction(target);
        return;
      }
      const path = findPath(GRID_COLS, GRID_ROWS, pCol, pRow, target.col, target.row, (c, r) =>
        this.isTileWalkable(c, r, target.type === 'door' && this.isDoorUnlocked(target.ref))
      );
      if (path.length > 0) {
        this.state.path = path;
        this.state.pendingTarget = target;
      } else {
        this.callbacks.onToast("Can't reach that spot from here — try moving around!");
      }
      return;
    }

    // Clicked floor: pathfind to floor tile
    const path = findPath(GRID_COLS, GRID_ROWS, pCol, pRow, pt.col, pt.row, (c, r) => this.isTileWalkable(c, r));
    this.state.path = path;
    this.state.pendingTarget = null;
  }

  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    this.timeSec += dt;

    if (!this.paused && this.state) {
      this.update(dt);
    }

    if (this.state && this.viewMode === 'topDown') {
      this.renderer.render(this.state, this.timeSec);
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  update(dt) {
    const s = this.state;

    // 1. Update elapsed timer & Sherlock countdown
    const prevSec = Math.floor(s.elapsedSeconds);
    s.elapsedSeconds += dt;
    const currSec = Math.floor(s.elapsedSeconds);
    if (currSec !== prevSec) {
      this.callbacks.onTimerTick(this.getTimerInfo());
      if (s.diff.timed && !s.timeUpShown && s.elapsedSeconds >= s.diff.countdownSeconds) {
        s.timeUpShown = true;
        this.setPaused(true);
        this.callbacks.onTimeUp();
        return;
      }
    }

    // 2. Update timed levers
    let activeTimed = null;
    for (const [swId, rem] of Object.entries(s.leverTimers)) {
      const next = rem - dt;
      if (next <= 0) {
        delete s.leverTimers[swId];
        s.switches[swId] = false;
        sound.playSwitch(false);
        this.callbacks.onToast('The timed lever clicked shut! Flip it again to reopen the gate.');
        if (this.viewMode === 'firstPerson') this.firstPersonView.render(s);
      } else {
        s.leverTimers[swId] = next;
        activeTimed = { swId, rem: next, total: s.diff.leverDuration };
        if (next <= 4) {
          const sec = Math.ceil(next);
          if (sec !== this.tickSoundSec) {
            this.tickSoundSec = sec;
            sound.playTick();
          }
        }
      }
    }
    this.callbacks.onLeverTimerUpdate(activeTimed);

    if (this.pushCooldown > 0) this.pushCooldown -= dt;

    // 3. Movement input (top-down only)
    if (this.viewMode === 'topDown') {
      let dx = 0;
      let dy = 0;
      if (this.keys.has('arrowup') || this.keys.has('w') || this.dpadDir === 'up') dy -= 1;
      if (this.keys.has('arrowdown') || this.keys.has('s') || this.dpadDir === 'down') dy += 1;
      if (this.keys.has('arrowleft') || this.keys.has('a') || this.dpadDir === 'left') dx -= 1;
      if (this.keys.has('arrowright') || this.keys.has('d') || this.dpadDir === 'right') dx += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        this.movePlayer(dx, dy, dt);
      } else if (s.path.length > 0) {
        const node = s.path[0];
        const tx = node.col * TILE + TILE / 2;
        const ty = node.row * TILE + TILE / 2;
        const vx = tx - s.player.x;
        const vy = ty - s.player.y;
        const dist = Math.hypot(vx, vy);
        if (dist <= PLAYER_SPEED * dt + 2) {
          s.player.x = tx;
          s.player.y = ty;
          s.path.shift();
          if (s.path.length === 0) {
            s.player.isMoving = false;
            if (s.pendingTarget) {
              const target = s.pendingTarget;
              s.pendingTarget = null;
              this.faceTarget(target);
              this.executeInteraction(target);
            }
          }
        } else {
          this.movePlayer(vx / dist, vy / dist, dt, true);
        }
      } else {
        s.player.isMoving = false;
      }

      // 4. Update nearest interactive target prompt
      this.updateNearestTarget();
    }

    // 5. Periodic auto-save
    this.autoSaveAcc += dt;
    if (this.autoSaveAcc >= 15) {
      this.autoSaveAcc = 0;
      this.saveNow();
    }
  }

  movePlayer(dx, dy, dt, fromPath = false) {
    const s = this.state;
    if (Math.abs(dx) > Math.abs(dy)) {
      s.player.facing = dx > 0 ? 'right' : 'left';
    } else if (Math.abs(dy) > 0.01) {
      s.player.facing = dy > 0 ? 'down' : 'up';
    }

    const stepX = dx * PLAYER_SPEED * dt;
    const stepY = dy * PLAYER_SPEED * dt;

    let moved = false;

    // Try X axis
    const nextX = s.player.x + stepX;
    if (this.canPlayerOccupy(nextX, s.player.y)) {
      s.player.x = nextX;
      moved = true;
    } else if (!fromPath && Math.abs(dx) > 0.5 && this.pushCooldown <= 0) {
      this.tryPushBlockInDirection(dx > 0 ? 1 : -1, 0);
    }

    // Try Y axis
    const nextY = s.player.y + stepY;
    if (this.canPlayerOccupy(s.player.x, nextY)) {
      s.player.y = nextY;
      moved = true;
    } else if (!fromPath && Math.abs(dy) > 0.5 && this.pushCooldown <= 0) {
      this.tryPushBlockInDirection(0, dy > 0 ? 1 : -1);
    }

    s.player.isMoving = moved;
    if (moved) {
      this.stepSoundAcc += dt;
      if (this.stepSoundAcc > 0.28) {
        this.stepSoundAcc = 0;
        sound.playStep();
      }
      // Auto-trigger walking onto an unlocked door tile!
      this.checkDoorWalkTrigger();
    }
  }

  canPlayerOccupy(px, py) {
    const pad = 16;
    const corners = [
      [px - pad, py - pad],
      [px + pad, py - pad],
      [px - pad, py + pad],
      [px + pad, py + pad]
    ];
    for (const [cx, cy] of corners) {
      const col = Math.floor(cx / TILE);
      const row = Math.floor(cy / TILE);
      if (!this.isTileWalkable(col, row, true)) return false;
    }
    return true;
  }

  isTileWalkable(col, row, allowOpenDoors = false) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
    const room = this.state.currentRoom;

    // Doors sit in wall slots — unlocked doors can be walked onto when allowOpenDoors is true
    const door = (room.doors || []).find((d) => d.col === col && d.row === row);
    if (door) {
      return allowOpenDoors && this.isDoorUnlocked(door);
    }

    if (room.wallSet.has(`${col},${row}`)) return false;

    // Blocks are solid
    const blocks = this.state.blocksByRoom[room.id] || [];
    if (blocks.some((b) => b.col === col && b.row === row)) return false;

    // NPCs are solid
    if ((room.npcs || []).some((n) => n.col === col && n.row === row)) return false;

    // Non-walkable objects (puzzle stations, desks, chests) are solid unless collected pickup
    for (const obj of room.objects || []) {
      if (obj.col === col && obj.row === row) {
        if (obj.itemId && this.state.collectedItems.has(obj.itemId)) continue;
        return false;
      }
    }

    // Switches are solid
    if ((room.switches || []).some((sw) => sw.col === col && sw.row === row)) return false;

    return true;
  }

  tryPushBlockInDirection(dc, dr) {
    const s = this.state;
    const pCol = Math.floor(s.player.x / TILE);
    const pRow = Math.floor(s.player.y / TILE);
    const bCol = pCol + dc;
    const bRow = pRow + dr;

    const blocks = s.blocksByRoom[s.currentRoomId] || [];
    const block = blocks.find((b) => b.col === bCol && b.row === bRow);
    if (!block) return false;

    const destCol = bCol + dc;
    const destRow = bRow + dr;
    if (!this.isTileWalkableForBlock(destCol, destRow)) return false;

    block.col = destCol;
    block.row = destRow;
    this.pushCooldown = PUSH_COOLDOWN;
    sound.playPush();

    this.checkPlatesAndFlags();
    this.saveNow();
    return true;
  }

  isTileWalkableForBlock(col, row) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
    const room = this.state.currentRoom;
    if (room.wallSet.has(`${col},${row}`)) return false;
    if ((room.doors || []).some((d) => d.col === col && d.row === row)) return false;
    if ((this.state.blocksByRoom[room.id] || []).some((b) => b.col === col && b.row === row)) return false;
    if ((room.npcs || []).some((n) => n.col === col && n.row === row)) return false;
    if ((room.switches || []).some((sw) => sw.col === col && sw.row === row)) return false;
    for (const obj of room.objects || []) {
      if (obj.col === col && obj.row === row) {
        if (obj.itemId && this.state.collectedItems.has(obj.itemId)) continue;
        return false;
      }
    }
    return true;
  }

  isPlatePressed(roomId, plateId) {
    const room = this.state.roomsById.get(roomId);
    if (!room) return false;
    const plate = (room.plates || []).find((p) => p.id === plateId);
    if (!plate) return false;
    const blocks = this.state.blocksByRoom[roomId] || [];
    return blocks.some((b) => b.col === plate.col && b.row === plate.row);
  }

  isBlockOnPlate(roomId, block) {
    const room = this.state.roomsById.get(roomId);
    if (!room) return false;
    return (room.plates || []).some((p) => p.col === block.col && p.row === block.row);
  }

  checkPlatesAndFlags() {
    const room = this.state.currentRoom;
    if (!room.plates || room.plates.length === 0) return;

    const allPressed = room.plates.every((p) => this.isPlatePressed(room.id, p.id));
    if (allPressed && room.platesFlag && !this.state.flags.has(room.platesFlag)) {
      this.state.flags.add(room.platesFlag);
      sound.playUnlock();
      if (room.platesRewardToast) {
        this.callbacks.onToast(room.platesRewardToast);
      }
      if (room.platesJournal) {
        this.addJournalEntry(room.platesFlag, room.platesJournal.title, room.platesJournal.text);
      }
      this.emitHudUpdate();
    }
  }

  isDoorUnlocked(door) {
    if (!door.lock) return true;
    const lock = door.lock;
    if (lock.flag && !this.state.flags.has(lock.flag)) return false;
    if (lock.puzzleId && !this.state.solvedPuzzles.has(lock.puzzleId)) return false;
    if (lock.switchId && !this.state.switches[lock.switchId]) return false;
    if (lock.allFlags && !lock.allFlags.every((f) => this.state.flags.has(f))) return false;
    if (lock.allPuzzles && !lock.allPuzzles.every((p) => this.state.solvedPuzzles.has(p))) return false;
    return true;
  }

  checkDoorWalkTrigger() {
    const pCol = Math.floor(this.state.player.x / TILE);
    const pRow = Math.floor(this.state.player.y / TILE);
    const door = (this.state.currentRoom.doors || []).find((d) => d.col === pCol && d.row === pRow);
    if (door && this.isDoorUnlocked(door)) {
      this.activateDoor(door);
    }
  }

  findEntityAtTile(col, row) {
    const room = this.state.currentRoom;

    const npc = (room.npcs || []).find((n) => n.col === col && n.row === row);
    if (npc) return { type: 'npc', id: npc.id, col, row, ref: npc, label: `Talk to ${npc.name}`, icon: '💬' };

    const obj = (room.objects || []).find(
      (o) => o.col === col && o.row === row && !(o.itemId && this.state.collectedItems.has(o.itemId))
    );
    if (obj) return { type: 'object', id: obj.id, col, row, ref: obj, label: obj.actionLabel || `Inspect ${obj.name}`, icon: obj.icon || '🔍' };

    const sw = (room.switches || []).find((s) => s.col === col && s.row === row);
    if (sw) return { type: 'switch', id: sw.id, col, row, ref: sw, label: `Flip ${sw.name}`, icon: '🎚️' };

    const lift = (room.liftables || []).find((l) => l.col === col && l.row === row && !this.state.flags.has(`lifted_${l.id}`));
    if (lift) return { type: 'liftable', id: lift.id, col, row, ref: lift, label: `Lift ${lift.name}`, icon: '✋' };

    const door = (room.doors || []).find((d) => d.col === col && d.row === row);
    if (door) {
      const open = this.isDoorUnlocked(door);
      return {
        type: 'door',
        id: door.id,
        col,
        row,
        ref: door,
        label: open ? (door.isExit ? 'Escape Through Exit!' : `Enter ${door.label}`) : `Inspect ${door.label}`,
        icon: open ? (door.isExit ? '🌟' : '🚪') : '🔒'
      };
    }

    const block = (this.state.blocksByRoom[room.id] || []).find((b) => b.col === col && b.row === row);
    if (block) return { type: 'block', id: block.id, col, row, ref: block, label: `Push ${block.name}`, icon: '📦' };

    return null;
  }

  updateNearestTarget() {
    const s = this.state;
    const pCol = Math.floor(s.player.x / TILE);
    const pRow = Math.floor(s.player.y / TILE);

    const facingOffset = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0]
    }[s.player.facing] || [0, 1];

    // Check facing tile first, then current tile (liftables), then other neighbors
    const candidates = [
      [pCol + facingOffset[0], pRow + facingOffset[1]],
      [pCol, pRow],
      [pCol + 1, pRow],
      [pCol - 1, pRow],
      [pCol, pRow + 1],
      [pCol, pRow - 1]
    ];

    let found = null;
    for (const [c, r] of candidates) {
      const ent = this.findEntityAtTile(c, r);
      if (ent) {
        found = ent;
        break;
      }
    }

    s.nearestTarget = found;
    s.nearestTargetId = found ? found.id : null;
    this.callbacks.onNearestTargetChange(found);
  }

  faceTarget(target) {
    const pCol = Math.floor(this.state.player.x / TILE);
    const pRow = Math.floor(this.state.player.y / TILE);
    if (target.col > pCol) this.state.player.facing = 'right';
    else if (target.col < pCol) this.state.player.facing = 'left';
    else if (target.row > pRow) this.state.player.facing = 'down';
    else if (target.row < pRow) this.state.player.facing = 'up';
  }

  interactWithNearest() {
    if (!this.state || this.paused) return;
    sound.ensureContext();
    if (this.state.nearestTarget) {
      this.executeInteraction(this.state.nearestTarget);
    }
  }

  executeInteraction(target) {
    if (!target || !this.state) return;
    switch (target.type) {
      case 'npc':
        this.interactNpc(target.ref);
        break;
      case 'object':
        this.interactObject(target.ref);
        break;
      case 'switch':
        this.interactSwitch(target.ref);
        break;
      case 'liftable':
        this.interactLiftable(target.ref);
        break;
      case 'door':
        this.activateDoor(target.ref);
        break;
      case 'block': {
        const pCol = Math.floor(this.state.player.x / TILE);
        const pRow = Math.floor(this.state.player.y / TILE);
        const dc = Math.sign(target.col - pCol);
        const dr = Math.sign(target.row - pRow);
        if (!this.tryPushBlockInDirection(dc, dr)) {
          this.callbacks.onToast('Blocked on the far side! Walk around to push from another angle.');
        }
        break;
      }
    }
  }

  interactLiftable(prop) {
    const s = this.state;
    s.flags.add(`lifted_${prop.id}`);
    sound.playLift();

    if (prop.hiddenItem) {
      this.giveItem(prop.hiddenItem);
      if (prop.rewardFlag) s.flags.add(prop.rewardFlag);
      if (prop.clue) {
        this.addJournalEntry(`clue_${prop.id}`, prop.clue.title, prop.clue.text);
        if (prop.clue.flag) s.flags.add(prop.clue.flag);
      }
      this.callbacks.onToast(`Lifted ${prop.name} and found ${prop.hiddenItem.icon} ${prop.hiddenItem.name}!`);
    } else if (prop.clue) {
      this.addJournalEntry(`clue_${prop.id}`, prop.clue.title, prop.clue.text);
      if (prop.clue.flag) s.flags.add(prop.clue.flag);
      if (prop.rewardFlag) s.flags.add(prop.rewardFlag);
      this.callbacks.onToast(`Lifted ${prop.name} — secret note added to your Clues Journal!`);
    } else if (prop.flagReward) {
      s.flags.add(prop.flagReward);
      this.callbacks.onToast(prop.message || `You lifted ${prop.name}!`);
    } else {
      this.callbacks.onToast(prop.message || `Nothing underneath ${prop.name}, just dust bunnies!`);
    }
    this.emitHudUpdate();
    this.saveNow();
  }

  interactSwitch(sw) {
    const s = this.state;
    const nextOn = sw.timed ? true : !s.switches[sw.id];
    s.switches[sw.id] = nextOn;
    sound.playSwitch(nextOn);

    if (sw.timed) {
      s.leverTimers[sw.id] = s.diff.leverDuration;
      this.tickSoundSec = -1;
      this.callbacks.onToast(sw.message || `Lever pulled! Hurry — gate stays open for ${s.diff.leverDuration}s!`);
    } else {
      if (sw.flagOn && nextOn) {
        s.flags.add(sw.flagOn);
      }
      this.callbacks.onToast(nextOn ? (sw.onText || `${sw.name} switched ON!`) : (sw.offText || `${sw.name} switched OFF.`));
    }
    this.emitHudUpdate();
    this.saveNow();
  }

  interactObject(obj) {
    const s = this.state;

    // 1. Direct pickup item
    if (obj.itemId) {
      this.giveItem({ id: obj.itemId, name: obj.name, icon: obj.icon, desc: obj.desc || '' });
      this.callbacks.onToast(`Picked up ${obj.icon} ${obj.name}!`);
      if (obj.journalClue) {
        this.addJournalEntry(`item_${obj.itemId}`, obj.name, obj.journalClue);
      }
      this.emitHudUpdate();
      this.saveNow();
      return;
    }

    // 2. Requires a specific equipped/owned item first
    if (obj.requiresItem && !s.flags.has(`unlocked_${obj.id}`)) {
      const hasIt = s.inventory.some((it) => it.id === obj.requiresItem);
      if (hasIt) {
        this.consumeItem(obj.requiresItem);
        s.flags.add(`unlocked_${obj.id}`);
        sound.playUnlock();
        this.callbacks.onToast(obj.unlockMessage || `Used your artifact on ${obj.name}!`);
        if (obj.rewardItem && !obj.puzzleId) {
          this.giveItem(obj.rewardItem);
        }
        if (obj.rewardFlag && !obj.puzzleId) {
          s.flags.add(obj.rewardFlag);
        }
        if (obj.clue && !obj.puzzleId) {
          this.addJournalEntry(`obj_${obj.id}`, obj.clue.title, obj.clue.text);
          if (obj.clue.flag) s.flags.add(obj.clue.flag);
          this.callbacks.onOpenInspect(obj.name, obj.icon, obj.clue.text);
        }
        this.emitHudUpdate();
        this.saveNow();
        if (!obj.puzzleId) return;
      } else {
        sound.playError();
        this.callbacks.onToast(obj.missingItemMessage || `You need a special artifact to use ${obj.name}.`);
        return;
      }
    }

    // 3. Puzzle station
    if (obj.puzzleId) {
      if (s.solvedPuzzles.has(obj.puzzleId)) {
        this.callbacks.onToast(obj.solvedMessage || `${obj.name} is already solved!`);
        return;
      }
      const puzzle = s.scenario.puzzles[obj.puzzleId];
      if (!puzzle) return;
      this.setPaused(true);
      this.callbacks.onOpenPuzzle(puzzle, obj, (usedHintsCount) => {
        s.hintsUsed += usedHintsCount;
        this.completePuzzle(obj.puzzleId, obj);
      }, () => {
        this.setPaused(false);
      });
      return;
    }

    // 4. Inspectable clue / lore object
    if (obj.clue) {
      this.addJournalEntry(`obj_${obj.id}`, obj.clue.title, obj.clue.text);
      if (obj.clue.flag) s.flags.add(obj.clue.flag);
      if (obj.rewardFlag) s.flags.add(obj.rewardFlag);
      sound.playTalk(500);
      this.callbacks.onOpenInspect(obj.name, obj.icon, obj.clue.text);
      this.emitHudUpdate();
      this.saveNow();
    }
  }

  completePuzzle(puzzleId, obj) {
    const s = this.state;
    s.solvedPuzzles.add(puzzleId);
    if (obj.rewardFlag) s.flags.add(obj.rewardFlag);
    if (obj.rewardItem) this.giveItem(obj.rewardItem);
    if (obj.rewardJournal) {
      this.addJournalEntry(`solved_${puzzleId}`, obj.rewardJournal.title, obj.rewardJournal.text);
    }

    sound.playSolved();
    this.setPaused(false);
    this.callbacks.onToast(obj.rewardToast || `Puzzle solved! ${obj.name} unlocked!`);
    this.emitHudUpdate();
    this.saveNow();
  }

  interactNpc(npc) {
    const s = this.state;
    if (npc.voice === 'dog_high') sound.playBark(true);
    else if (npc.voice === 'dog_low') sound.playBark(false);
    else if (npc.voice === 'owl') sound.playHoot();
    else sound.playTalk(npc.pitch || 440);

    this.setPaused(true);

    // Check if NPC wants an item and player has it
    const tradeDone = npc.trade && s.flags.has(`traded_${npc.id}`);
    const canTrade = npc.trade && !tradeDone && s.inventory.some((it) => it.id === npc.trade.wantsItemId);

    const view = npc.getDialogue(s, { canTrade, tradeDone });

    this.callbacks.onOpenDialogue(npc, view, {
      canTrade,
      tradeLabel: npc.trade ? `Give ${npc.trade.wantsLabel}` : null,
      onTrade: () => {
        if (!npc.trade) return;
        this.consumeItem(npc.trade.wantsItemId);
        s.flags.add(`traded_${npc.id}`);
        if (npc.trade.rewardFlag) s.flags.add(npc.trade.rewardFlag);
        if (npc.trade.rewardItem) this.giveItem(npc.trade.rewardItem);
        if (npc.trade.rewardJournal) {
          this.addJournalEntry(`trade_${npc.id}`, npc.trade.rewardJournal.title, npc.trade.rewardJournal.text);
        }
        sound.playPickup();
        if (npc.voice === 'dog_high') sound.playBark(true);
        else if (npc.voice === 'dog_low') sound.playBark(false);
        this.emitHudUpdate();
        this.saveNow();
        return npc.trade.thanksText;
      },
      onAskHint: () => {
        const hint = npc.getHint ? npc.getHint(s) : 'Check every rug, switch, and puzzle station in the rooms!';
        if (s.diff.hintCost > 0) {
          s.hintsUsed += 1;
          this.saveNow();
        }
        return hint;
      },
      onClose: () => {
        this.setPaused(false);
      }
    });
  }

  doesNpcHaveAlert(npc) {
    const s = this.state;
    if (npc.trade && !s.flags.has(`traded_${npc.id}`)) {
      if (s.inventory.some((it) => it.id === npc.trade.wantsItemId)) return true;
    }
    if (!s.flags.has(`met_${npc.id}`)) return true;
    return false;
  }

  markNpcMet(npcId) {
    if (!this.state) return;
    this.state.flags.add(`met_${npcId}`);
    if (this.viewMode === 'firstPerson') {
      this.firstPersonView.render(this.state);
    }
  }

  activateDoor(door) {
    const s = this.state;

    // Check if door can be unlocked with an item in inventory!
    if (door.lock?.itemId && door.lock?.flag && !s.flags.has(door.lock.flag)) {
      const hasKey = s.inventory.some((it) => it.id === door.lock.itemId);
      if (hasKey) {
        this.consumeItem(door.lock.itemId);
        s.flags.add(door.lock.flag);
        sound.playUnlock();
        const ready = this.isDoorUnlocked(door);
        this.callbacks.onToast(ready
          ? (door.lock.unlockText || `Unlocked ${door.label}!`)
          : `${door.lock.unlockText || 'Key fitted!'} Solve the remaining room puzzles to pass through.`);
        this.emitHudUpdate();
        this.saveNow();
        return;
      }
    }

    if (!this.isDoorUnlocked(door)) {
      sound.playError();
      this.callbacks.onToast(door.lock?.hintText || `${door.label} is locked!`);
      return;
    }

    if (door.isExit) {
      // GRAND ESCAPE VICTORY!
      this.setPaused(true);
      sound.playVictory();
      this.callbacks.onVictory(this.buildVictorySummary());
      return;
    }

    // Transition to connected room
    const targetRoom = s.roomsById.get(door.toRoom);
    if (!targetRoom) return;
    s.currentRoomId = targetRoom.id;
    s.currentRoom = targetRoom;
    s.visitedRooms.add(targetRoom.id);
    s.player.x = door.toCol * TILE + TILE / 2;
    s.player.y = door.toRow * TILE + TILE / 2;
    s.path = [];
    s.pendingTarget = null;
    sound.playUnlock();
    this.callbacks.onToast(`Entered ${targetRoom.name}`);
    this.emitHudUpdate();
    this.saveNow();
  }

  quickTravelToRoom(roomId) {
    const s = this.state;
    if (!s || roomId === s.currentRoomId) return false;
    if (Object.keys(s.leverTimers).length > 0) {
      sound.playError();
      this.callbacks.onToast('Finish or sprint through the active timed lever first!');
      return false;
    }
    if (!s.visitedRooms.has(roomId)) {
      sound.playError();
      this.callbacks.onToast('Explore and unlock the door to this room first!');
      return false;
    }
    const targetRoom = s.roomsById.get(roomId);
    if (!targetRoom) return false;
    s.currentRoomId = targetRoom.id;
    s.currentRoom = targetRoom;
    s.player.x = targetRoom.spawn.col * TILE + TILE / 2;
    s.player.y = targetRoom.spawn.row * TILE + TILE / 2;
    s.path = [];
    s.pendingTarget = null;
    sound.playUnlock();
    this.callbacks.onToast(`Fast-traveled to ${targetRoom.name}`);
    this.emitHudUpdate();
    this.saveNow();
    return true;
  }

  giveItem(item) {
    const s = this.state;
    if (s.collectedItems.has(item.id)) return;
    s.collectedItems.add(item.id);
    s.inventory.push(item);
    s.selectedItemId = item.id;
    sound.playPickup();
  }

  consumeItem(itemId) {
    const s = this.state;
    s.inventory = s.inventory.filter((it) => it.id !== itemId);
    if (s.selectedItemId === itemId) s.selectedItemId = null;
  }

  addJournalEntry(id, title, text) {
    const s = this.state;
    if (s.journal.some((j) => j.id === id)) return;
    s.journal.push({ id, title, text });
  }

  getTimerInfo() {
    const s = this.state;
    if (!s) return { text: '00:00', warn: false, timed: false };
    if (s.diff.timed) {
      const rem = Math.max(0, Math.ceil(s.diff.countdownSeconds - s.elapsedSeconds));
      return { text: formatTime(rem), warn: rem <= 60, timed: true };
    }
    return { text: formatTime(Math.floor(s.elapsedSeconds)), warn: false, timed: false };
  }

  getProgressInfo() {
    const s = this.state;
    const total = Object.keys(s.scenario.puzzles).length;
    const solved = s.solvedPuzzles.size;
    return { solved, total };
  }

  getObjectiveText() {
    const s = this.state;
    if (s.scenario.getObjective) {
      return s.scenario.getObjective(s);
    }
    return 'Explore all 4 rooms, talk to friends, and solve every lock to escape!';
  }

  emitHudUpdate() {
    if (!this.state) return;
    if (this.viewMode === 'firstPerson') {
      this.firstPersonView.render(this.state);
    }
    this.callbacks.onHudUpdate({
      scenarioTitle: this.state.scenario.title,
      roomName: this.state.currentRoom.name,
      difficultyName: this.state.diff.name,
      viewMode: this.viewMode,
      progress: this.getProgressInfo(),
      timer: this.getTimerInfo(),
      inventory: this.state.inventory,
      selectedItemId: this.state.selectedItemId,
      journalCount: this.state.journal.length,
      objective: this.getObjectiveText(),
      hasBlocks: (this.state.currentRoom.blocks || []).length > 0 && this.viewMode === 'topDown'
    });
  }

  buildVictorySummary() {
    const s = this.state;
    const elapsed = Math.floor(s.elapsedSeconds);
    let stars = 3;
    if (s.hintsUsed >= 3) stars -= 1;
    if (s.diff.parSeconds && elapsed > s.diff.parSeconds) stars -= 1;
    if (s.diff.timed && elapsed > s.diff.countdownSeconds) stars = 1;
    stars = Math.max(1, Math.min(3, stars));

    return {
      scenarioId: s.scenario.id,
      scenarioTitle: s.scenario.title,
      difficultyId: s.difficultyId,
      difficultyName: s.diff.name,
      elapsedSeconds: elapsed,
      hintsUsed: s.hintsUsed,
      stars,
      endingStory: s.scenario.endingStory
    };
  }

  serializeState() {
    const s = this.state;
    if (!s) return null;
    return {
      scenarioId: s.scenario.id,
      difficultyId: s.difficultyId,
      seed: s.seed,
      roomId: s.currentRoomId,
      player: { ...s.player, isMoving: false },
      inventory: s.inventory,
      selectedItemId: s.selectedItemId,
      collectedItems: [...s.collectedItems],
      solvedPuzzles: [...s.solvedPuzzles],
      flags: [...s.flags],
      visitedRooms: [...s.visitedRooms],
      switches: { ...s.switches },
      journal: s.journal,
      blocksByRoom: s.blocksByRoom,
      elapsedSeconds: s.elapsedSeconds,
      hintsUsed: s.hintsUsed,
      savedAt: Date.now()
    };
  }

  saveNow() {
    if (!this.state) return;
    this.callbacks.onAutoSave(this.serializeState());
  }
}

export function formatTime(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
