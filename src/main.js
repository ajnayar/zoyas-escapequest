/**
 * Main Application Orchestrator for Zoya's EscapeQuest.
 * Connects the Adventure Hub, Player Profiles, Avatar Studio, School Friends Customizer,
 * Trophy Room, Top-Down Game Engine, Dialogue & Puzzle Modals, Mini-Map, and Auto-Save.
 */

import { VIEW_MODES, DIFFICULTIES, AVATAR_OPTIONS, FRIEND_ROLES, TROPHY_CATALOG } from './types.js';
import { store } from './storage/store.js';
import { sound } from './audio/sound.js';
import { renderHumanPortrait, renderNpcPortrait } from './art/portraits.js';
import { getFirstPersonBackdropSrc } from './art/firstPersonScenes.js';
import { getSceneHotspotsForRoom } from './art/sceneHotspots.js';
import { SCENARIO_META, buildScenario } from './scenarios/index.js';
import { EscapeGameEngine, formatTime } from './engine/game.js';
import { PuzzleModalController } from './puzzles/modal.js';
import { renderQrSvg } from './utils/qr.js';

const $ = (id) => document.getElementById(id);

const screenHub = $('screen-hub');
const screenGame = $('screen-game');

const puzzleModal = new PuzzleModalController();

let toastTimer = null;
let dpadVisible = false;
let currentRunMeta = null;

// Initialize audio & appearance settings from store
const initSettings = store.getSettings();
sound.setSfxEnabled(initSettings.sfx);
sound.setMusicEnabled(initSettings.music);
document.body.dataset.mode = initSettings.darkMode ? 'dark' : 'light';

// Detect coarse pointer (tablet/phone) for default D-pad state
const isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
dpadVisible = initSettings.showDpad === null ? isTouchDevice : Boolean(initSettings.showDpad);

const engine = new EscapeGameEngine($('game-canvas'), $('canvas-stage'), $('fp-stage'), {
  onHudUpdate: (hud) => renderHud(hud),
  onTimerTick: (timer) => renderTimer(timer),
  onLeverTimerUpdate: (info) => renderLeverTimer(info),
  onNearestTargetChange: (target) => renderInteractPill(target),
  onToast: (msg) => showToast(msg),
  onOpenPuzzle: (puzzle, _obj, onSolved, onClosed) => {
    puzzleModal.open(puzzle, onSolved, onClosed, engine.state);
  },
  onOpenInspect: (title, icon, text) => {
    openInspectDialogue(title, icon, text);
  },
  onOpenDialogue: (npc, view, handlers) => {
    openNpcDialogue(npc, view, handlers);
  },
  onAutoSave: (serialized) => {
    store.saveActiveRun(serialized);
  },
  onVictory: (summary) => {
    handleVictory(summary);
  },
  onTimeUp: () => {
    handleTimeUp();
  }
});

/* ==================== HUB RENDERING ==================== */
function renderHub() {
  const profile = store.getActiveProfile();
  const diff = DIFFICULTIES[profile.selectedDifficulty] || DIFFICULTIES.cozy;
  const viewModeId = store.getSettings().viewMode || 'firstPerson';
  const viewMode = VIEW_MODES[viewModeId] || VIEW_MODES.firstPerson;

  $('header-profile-name').textContent = profile.name;
  $('header-avatar-mini').innerHTML = renderHumanPortrait(profile.avatar, '#e4efe9');
  $('header-star-count').textContent = String(store.getTotalStars());
  syncAudioButtons();

  // Difficulty tabs
  document.querySelectorAll('.diff-tab').forEach((btn) => {
    const active = btn.dataset.difficulty === diff.id;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  $('difficulty-summary').textContent = diff.summary;

  // View mode tabs
  document.querySelectorAll('.view-tab').forEach((btn) => {
    const active = btn.dataset.viewMode === viewMode.id;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  $('view-summary').textContent = viewMode.summary;

  // Resume banner
  const save = profile.activeSave;
  const resumeBanner = $('resume-banner');
  if (save && save.scenarioId) {
    const meta = SCENARIO_META.find((m) => m.id === save.scenarioId);
    const saveDiff = DIFFICULTIES[save.difficultyId] || DIFFICULTIES.cozy;
    const savedPreview = buildScenario(save.scenarioId, saveDiff.id, save.seed || 4242, profile.schoolFriends);
    const totalPuzzles = Object.keys(savedPreview.puzzles).length;
    $('resume-title').textContent = `Resume ${meta ? meta.title : save.scenarioId}`;
    $('resume-meta').textContent = `${saveDiff.name} · ${(save.solvedPuzzles || []).length}/${totalPuzzles} puzzles solved · ${formatTime(Math.floor(save.elapsedSeconds || 0))}`;
    resumeBanner.hidden = false;
  } else {
    resumeBanner.hidden = true;
  }

  // Scenario cards
  const grid = $('scenario-grid');
  grid.innerHTML = '';

  for (const meta of SCENARIO_META) {
    const preview = buildScenario(meta.id, diff.id, 4242, profile.schoolFriends);
    const bestStars = store.getBestStars(meta.id, diff.id);
    const starsStr = '★'.repeat(bestStars) + '☆'.repeat(3 - bestStars);
    const previewImgSrc = getFirstPersonBackdropSrc(meta.id, preview.startRoomId);

    const card = document.createElement('article');
    card.className = 'scenario-card';
    card.innerHTML = `
      <div class="scenario-art ${meta.artClass}">
        <div class="scenario-art__scene"><img src="${previewImgSrc}" alt="${escapeHtml(preview.title)} scene" /></div>
        <div class="scenario-art__meta">
          <span class="scenario-tag">${meta.tag}</span>
          <span class="scenario-stars" aria-label="${bestStars} of 3 stars">${starsStr}</span>
        </div>
      </div>
      <div class="scenario-body">
        <h3>${preview.title}</h3>
        <p class="scenario-desc">${preview.description}</p>
        <div class="scenario-cast">
          ${preview.castNames.map((n) => `<span class="cast-chip">${escapeHtml(n)}</span>`).join('')}
        </div>
        <div class="scenario-actions">
          ${meta.customizableCast ? `<button type="button" class="btn btn--soft" data-edit-friends>✏️ Edit Friends</button>` : ''}
          <button type="button" class="btn btn--primary" data-play-scenario="${meta.id}">Start Escape →</button>
        </div>
      </div>
    `;

    const playBtn = card.querySelector('[data-play-scenario]');
    playBtn.addEventListener('click', () => {
      sound.ensureContext();
      sound.playSwitch(true);
      launchScenario(meta.id, diff.id, null);
    });

    const editFriendsBtn = card.querySelector('[data-edit-friends]');
    if (editFriendsBtn) {
      editFriendsBtn.addEventListener('click', () => openFriendsDialog());
    }

    grid.appendChild(card);
  }
}

function launchScenario(scenarioId, difficultyId, savedState = null) {
  const profile = store.getActiveProfile();
  const seed = savedState?.seed ?? (Math.floor(Math.random() * 899999) + 100000);
  const recentHistory = savedState ? null : store.getRecentHistory();
  const scenario = buildScenario(scenarioId, difficultyId, seed, profile.schoolFriends, recentHistory);
  if (!savedState) {
    store.recordScenarioHistory(scenario);
  }
  const viewMode = store.getSettings().viewMode || 'firstPerson';
  currentRunMeta = { scenarioId, difficultyId };

  screenHub.hidden = true;
  screenGame.hidden = false;
  lastInventoryCount = 0;
  setSatchelExpanded(false);

  engine.startRun(scenario, difficultyId, profile.avatar, savedState, viewMode);
  updateDpadUi();
  showToast(savedState
    ? `Welcome back to ${scenario.title}!`
    : (viewMode === 'firstPerson'
      ? `Entered ${scenario.title}! Tap characters, props & locks inside the room.`
      : `Entered ${scenario.title}! Tap or use arrows to explore.`));
}

function returnToHub() {
  engine.saveNow();
  engine.stop();
  screenGame.hidden = true;
  screenHub.hidden = false;
  renderHub();
}

/* ==================== GAMEPLAY HUD & CONTROLS ==================== */
function renderHud(hud) {
  $('hud-scenario-name').textContent = hud.scenarioTitle;
  $('hud-room-name').textContent = hud.roomName;
  $('hud-difficulty-chip').textContent = hud.difficultyName;
  $('hud-progress-text').textContent = `${hud.progress.solved} / ${hud.progress.total}`;
  $('hud-clue-count').textContent = String(hud.journalCount);
  $('hud-objective-text').textContent = hud.objective;
  $('btn-reset-blocks').hidden = !hud.hasBlocks;

  const isFp = hud.viewMode !== 'topDown';
  $('btn-view-mode').textContent = isFp ? '👁️ 1st Person' : '🗺️ Top-Down';
  $('btn-view-mode').classList.toggle('is-active', isFp);
  $('btn-dpad-toggle').hidden = isFp;
  updateDpadUi();

  renderTimer(hud.timer);

  const slotsEl = $('inventory-slots');
  const countEl = $('satchel-count');
  const toggleBtn = $('btn-satchel-toggle');
  if (countEl) {
    countEl.textContent = String(hud.inventory.length);
  }
  if (toggleBtn && hud.inventory.length > lastInventoryCount) {
    toggleBtn.classList.remove('has-new');
    void toggleBtn.offsetWidth;
    toggleBtn.classList.add('has-new');
  }
  lastInventoryCount = hud.inventory.length;

  slotsEl.innerHTML = '';
  if (!hud.inventory.length) {
    const empty = document.createElement('span');
    empty.className = 'inv-empty';
    empty.textContent = 'Empty — chat with characters & click hidden objects in the room!';
    slotsEl.appendChild(empty);
  } else {
    for (const item of hud.inventory) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inv-slot' + (item.id === hud.selectedItemId ? ' is-selected' : '');
      btn.title = item.desc || item.name;
      btn.innerHTML = `
        <span class="inv-slot__icon">${item.icon}</span>
        <span class="inv-slot__meta">
          <strong>${escapeHtml(item.name)}</strong>
          ${item.desc ? `<small>${escapeHtml(item.desc)}</small>` : ''}
        </span>
      `;
      btn.addEventListener('click', () => engine.selectInventoryItem(item.id));
      slotsEl.appendChild(btn);
    }
  }
}

let satchelExpanded = false;
let lastInventoryCount = 0;

function setSatchelExpanded(open) {
  satchelExpanded = Boolean(open);
  const drawer = $('satchel-drawer');
  const toggleBtn = $('btn-satchel-toggle');
  if (drawer) drawer.hidden = !satchelExpanded;
  if (toggleBtn) {
    toggleBtn.classList.toggle('is-open', satchelExpanded);
    toggleBtn.setAttribute('aria-expanded', String(satchelExpanded));
    toggleBtn.title = satchelExpanded ? 'Collapse Satchel' : 'Open Satchel';
  }
}

$('btn-satchel-toggle')?.addEventListener('click', () => {
  sound.ensureContext();
  sound.playSwitch(!satchelExpanded);
  setSatchelExpanded(!satchelExpanded);
});

$('btn-satchel-close')?.addEventListener('click', () => {
  sound.playSwitch(false);
  setSatchelExpanded(false);
});

function renderTimer(timer) {
  $('hud-timer-icon').textContent = timer.timed ? '⏳' : '⏱️';
  $('hud-timer-text').textContent = timer.text;
  $('hud-timer-chip').classList.toggle('hud-chip--warn', Boolean(timer.warn));
}

function renderLeverTimer(info) {
  const bar = $('lever-timer-bar');
  if (!info) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  $('lever-timer-fill').style.width = `${Math.max(0, Math.min(100, (info.rem / info.total) * 100))}%`;
  $('lever-timer-sec').textContent = `${Math.ceil(info.rem)}s`;
}

function renderInteractPill(target) {
  const pill = $('interact-pill');
  if (!target) {
    pill.hidden = true;
    return;
  }
  pill.hidden = false;
  $('interact-pill-icon').textContent = target.icon || '✨';
  $('interact-pill-text').textContent = target.label;
}

function showToast(msg) {
  const el = $('game-toast');
  el.textContent = msg;
  el.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.hidden = true;
  }, 3400);
}

function updateDpadUi() {
  const isFp = engine.viewMode === 'firstPerson';
  $('touch-controls').hidden = isFp || !dpadVisible;
  $('btn-dpad-toggle').classList.toggle('is-active', dpadVisible);
}

/* ==================== NPC & INSPECT DIALOGUE ==================== */
const NPC_CONVERSATION_LORE = {
  hermione: [
    'According to Hogwarts: A History, clever wizards always test the desks, spellbook shelves, and brass instruments—objects glow softly the moment you tap them!',
    'Remember, clues you uncover in one chamber often unlock a riddle or vault seal in another room. Keep checking your Clues Journal!'
  ],
  ron: [
    'Blimey, I swear I saw something tucked under a tapestry rug or glowing near the potion bottles earlier—give them a tap!',
    'Whenever a lock asks for numbers or symbols, it usually connects to something you already spotted in an earlier room.'
  ],
  hagrid: [
    'Shouldn’t have said that, should I—heh! Keep yer eyes peeled on the shelves, lanterns, and iron levers round the stonework.',
    'If a doorway feels stuck, try pushin’ heavy blocks onto floor plates or pullin’ a wall lever first!'
  ],
  dobby: [
    'Dobby loves secrets! Tap anything curious in the room—bookshelves, rugs, jars, or portraits—and watch for a golden shimmer!',
    'Dobby knows that friends love thoughtful gifts from your Satchel too!'
  ],
  julian: [
    'Stay sharp like proper detectives! Tap around the walls, lanterns, crates, and stone alcoves to spot hidden catches.',
    'Don’t forget you can travel back through earlier chambers anytime using the Map or doorway buttons.'
  ],
  dick: [
    'My pocket torch says there are always secret compartments near wooden chests, maps, and wall stones!',
    'Check every note saved in your Clues Journal—smugglers love splitting codes across two rooms.'
  ],
  anne: [
    'I always check cozy corners first—rugs, baskets, shelves, and tidy little boxes hide the best surprises!',
    'If you find a tasty treat or shiny keepsake, open your Satchel on the right edge to inspect it.'
  ],
  george: [
    'Timmy and I never miss a hidden latch! Try tapping the stonework, ropes, and old lanterns around the room.',
    'If a lever has a timer, dash straight for the archway before it clicks shut!'
  ],
  timmy: [
    'Woof! *Timmy taps his paw toward the floor and sniffs curiously around the corners of the room!*',
    'Arf! *Timmy wags his tail happily—he senses hidden treats and secret latches nearby!*'
  ],
  poppy: [
    'Woof-woof! *Poppy’s golden ears perk up as she noses gently toward shiny curiosities tucked around the room!*',
    'Yip! *Poppy does a happy spin—she knows every ribbon, cookie jar, and flower pot might hide a clue!*'
  ],
  miles: [
    'Ruff! *Miles tilts his head with gleaming eyes and points his nose toward the garden benches, pots, and pantry jars!*',
    'Woof! *Miles gives a friendly paw-bump—tap anything interesting in the room and watch it glow!*'
  ],
  barnaby: [
    'Hoo-hoo! From up high I spot everything—tucked-away letters, glowing lanterns, and switches along the walls!',
    'Hoo! Wisdom grows when you ask each friend what hides in their room and check your Clues Journal.'
  ]
};

function describePosition(pos) {
  if (!pos) return 'in this room';
  const horiz = pos.x < 35 ? 'on the left side' : (pos.x > 65 ? 'on the right side' : 'near the center');
  const vert = pos.y < 36 ? 'high up' : (pos.y > 68 ? 'down near the floor' : 'mid-room');
  return `${horiz} (${vert})`;
}

function buildRoomDiscoveryClue(state) {
  if (!state || !state.currentRoom) {
    return 'Look closely around the room and tap anything intriguing—hidden items glow the moment you touch them!';
  }
  const room = state.currentRoom;
  const leads = [];

  for (const obj of room.objects || []) {
    if (obj.itemId && state.hasCollectedItem(obj.itemId)) continue;
    if (obj.puzzleId && state.solvedPuzzles.has(obj.puzzleId)) continue;
    leads.push(`• ${obj.name} — ${describePosition(obj.fp)}`);
  }

  for (const prop of room.liftables || []) {
    if (state.isFlagSet(`lifted_${prop.id}`)) continue;
    leads.push(`• Try lifting the ${prop.name} — ${describePosition(prop.fp)}`);
  }

  for (const sw of room.switches || []) {
    if (!sw.timed && state.isSwitchOn(sw.id)) continue;
    leads.push(`• Look for the ${sw.name} — ${describePosition(sw.fp)}`);
  }

  if ((room.plates || []).length > 0 && room.platesFlag && !state.isFlagSet(room.platesFlag)) {
    const label = room.platesStationName || 'the floor plates mechanism';
    leads.push(`• ${label} — ${describePosition(room.platesFp || { x: 50, y: 76 })}`);
  }

  const sceneProps = getSceneHotspotsForRoom(state.scenario.id, room.id);
  for (const prop of sceneProps) {
    if (state.isFlagSet(`scene_prop_${prop.id}`)) continue;
    leads.push(`• Inspect the ${prop.name} — ${describePosition(prop)}`);
  }

  for (const door of room.doors || []) {
    if (door.label.startsWith('←')) continue;
    const unlocked = state.isDoorUnlocked(door);
    leads.push(`• ${door.label} (${unlocked ? 'ready to open!' : 'locked doorway'}) — ${describePosition(door.fp)}`);
  }

  if (!leads.length) {
    return `You’ve already uncovered every secret in ${room.name}! Check the archway or open your Map to visit another room.`;
  }
  const shown = leads.slice(0, 6).join('\n');
  return `Here’s what I noticed tucked around ${room.name} (tap them directly in the scene to watch them shimmer!):\n${shown}`;
}

function appendDialogueBubble(threadEl, who, text, side = 'npc') {
  const bubble = document.createElement('div');
  bubble.className = `dialogue-bubble dialogue-bubble--${side}`;
  bubble.innerHTML = `
    <span class="dialogue-bubble__who">${escapeHtml(who)}</span>
    <p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>
  `;
  threadEl.appendChild(bubble);
  threadEl.scrollTop = threadEl.scrollHeight;
}

function openInspectDialogue(title, icon, text) {
  const dlg = $('dialog-dialogue');
  $('dialogue-portrait').innerHTML = `<div style="width:100%;height:100%;display:grid;place-items:center;font-size:48px;">${icon || '📜'}</div>`;
  $('dialogue-speaker').textContent = title;
  $('dialogue-role').textContent = 'Added to Detective Journal';
  $('dialogue-text').textContent = text;

  const thread = $('dialogue-thread');
  thread.innerHTML = '';
  appendDialogueBubble(thread, title, text, 'npc');
  $('dialogue-topics').innerHTML = '';

  const actions = $('dialogue-actions');
  actions.innerHTML = '';

  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'btn btn--primary';
  ok.textContent = 'Got it!';
  ok.addEventListener('click', () => dlg.close());
  actions.appendChild(ok);

  engine.setPaused(true);
  dlg.onclose = () => engine.setPaused(false);
  dlg.showModal();
}

function openNpcDialogue(npc, view, handlers) {
  engine.markNpcMet(npc.id);
  const dlg = $('dialog-dialogue');
  const playerName = store.getActiveProfile().name || 'You';
  $('dialogue-portrait').innerHTML = renderNpcPortrait(npc.portraitId, npc.customFriend || null);
  $('dialogue-speaker').textContent = npc.name;
  $('dialogue-role').textContent = npc.role || '';
  $('dialogue-text').textContent = view.text;

  const thread = $('dialogue-thread');
  thread.innerHTML = '';
  appendDialogueBubble(thread, npc.name, view.text, 'npc');

  const topics = $('dialogue-topics');
  topics.innerHTML = '';

  const addTopicButton = (label, playerLine, getReply) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'topic-chip';
    chip.textContent = label;
    chip.addEventListener('click', () => {
      appendDialogueBubble(thread, playerName, playerLine, 'player');
      const reply = getReply();
      appendDialogueBubble(thread, npc.name, reply, 'npc');
      $('dialogue-text').textContent = reply;
      chip.disabled = true;
      sound.playTalk(540);
    });
    topics.appendChild(chip);
    return chip;
  };

  // Topic 1: Discover hidden items/puzzles/switches in this room (replaces floating headers!)
  addTopicButton(
    '🔍 What hidden things should I check in this room?',
    'What hidden things should I look for in this room?',
    () => {
      const discovery = buildRoomDiscoveryClue(engine.state);
      if (engine.state?.currentRoom) {
        const room = engine.state.currentRoom;
        engine.addJournalEntry(
          `chat_leads_${room.id}_${npc.id}`,
          `${npc.name}’s Notes on ${room.name}`,
          discovery
        );
        engine.emitHudUpdate();
        engine.saveNow();
      }
      return discovery;
    }
  );

  // Topic 2: Character-voiced story / friendly secret
  const lorePool = NPC_CONVERSATION_LORE[npc.portraitId] || [
    `I’m so glad you’re here, ${playerName}! Look closely at the furniture, walls, and floor—clicking hidden curiosities makes them shimmer!`,
    `Teamwork makes every escape room easier. Open your Satchel on the right edge whenever you want to inspect artifacts you’ve collected!`
  ];
  let loreIdx = 0;
  addTopicButton(
    `💬 Tell me a secret, ${npc.name}!`,
    `Tell me a secret about this place, ${npc.name}!`,
    () => {
      const line = lorePool[loreIdx % lorePool.length];
      loreIdx += 1;
      return line;
    }
  );

  // Topic 3: Next-step puzzle clue
  addTopicButton(
    '💡 Can you give me a clue for our next step?',
    'Can you give me a clue for our next step?',
    () => `💡 ${handlers.onAskHint()}`
  );

  const actions = $('dialogue-actions');
  actions.innerHTML = '';

  if (handlers.canTrade && handlers.tradeLabel) {
    const tradeBtn = document.createElement('button');
    tradeBtn.type = 'button';
    tradeBtn.className = 'btn btn--gold';
    tradeBtn.textContent = `🎁 ${handlers.tradeLabel}`;
    tradeBtn.addEventListener('click', () => {
      appendDialogueBubble(thread, playerName, `Here you go, ${npc.name}! (${handlers.tradeLabel})`, 'player');
      const thanks = handlers.onTrade();
      appendDialogueBubble(thread, npc.name, thanks, 'npc');
      $('dialogue-text').textContent = thanks;
      tradeBtn.remove();
    });
    actions.appendChild(tradeBtn);
  }

  const byeBtn = document.createElement('button');
  byeBtn.type = 'button';
  byeBtn.className = 'btn btn--primary';
  byeBtn.textContent = 'Continue Exploring';
  byeBtn.addEventListener('click', () => dlg.close());
  actions.appendChild(byeBtn);

  dlg.onclose = () => {
    if (handlers.onClose) handlers.onClose();
  };
  dlg.showModal();
}

$('dialogue-close-x').addEventListener('click', () => $('dialog-dialogue').close());

/* ==================== JOURNAL & MINI-MAP ==================== */
function openJournal() {
  if (!engine.state) return;
  const list = $('journal-list');
  list.innerHTML = '';
  for (const entry of engine.state.journal) {
    const div = document.createElement('div');
    div.className = 'journal-entry';
    div.innerHTML = `<strong>${escapeHtml(entry.title)}</strong><p>${escapeHtml(entry.text)}</p>`;
    list.appendChild(div);
  }
  engine.setPaused(true);
  const dlg = $('dialog-journal');
  dlg.onclose = () => engine.setPaused(false);
  dlg.showModal();
}

function openMiniMap() {
  if (!engine.state) return;
  const s = engine.state;
  const body = $('minimap-body');
  body.innerHTML = '';
  const dlg = $('dialog-map');
  for (const room of s.scenario.rooms) {
    const card = document.createElement('div');
    const isCurrent = room.id === s.currentRoomId;
    const isVisited = s.visitedRooms ? s.visitedRooms.has(room.id) : isCurrent;
    const canTravel = !isCurrent && isVisited;
    const roomPuzzles = (room.objects || []).filter((o) => o.puzzleId);
    const solvedHere = roomPuzzles.filter((o) => s.solvedPuzzles.has(o.puzzleId)).length;
    card.className = 'minimap-room' + (isCurrent ? ' is-current' : '') + (canTravel ? ' is-travel' : '');
    card.innerHTML = `
      <strong>${isCurrent ? '📍 ' : (isVisited ? '🚪 ' : '🔒 ')}${escapeHtml(room.name)}</strong>
      <small>Puzzles: ${solvedHere} / ${roomPuzzles.length}</small>
      <small>Characters: ${(room.npcs || []).map((n) => n.name).join(', ') || 'Quiet chamber'}</small>
      ${canTravel ? '<span class="minimap-travel-tag">Tap to fast-travel here ↗</span>' : ''}
    `;
    if (canTravel) {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      const doTravel = () => {
        if (engine.quickTravelToRoom(room.id)) {
          dlg.close();
        }
      };
      card.addEventListener('click', doTravel);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          doTravel();
        }
      });
    }
    body.appendChild(card);
  }
  engine.setPaused(true);
  dlg.onclose = () => engine.setPaused(false);
  dlg.showModal();
}

/* ==================== PROFILE MANAGER ==================== */
function openProfilesDialog() {
  renderProfilesList();
  $('dialog-profiles').showModal();
}

function renderProfilesList() {
  const list = $('profile-list');
  const active = store.getActiveProfile();
  list.innerHTML = '';

  for (const p of store.getProfiles()) {
    const row = document.createElement('div');
    row.className = 'profile-row' + (p.id === active.id ? ' is-active' : '');
    const stars = Object.values(p.bestStars || {}).reduce((a, b) => a + b, 0);
    row.innerHTML = `
      <div class="profile-row__left">
        <span class="avatar-mini">${renderHumanPortrait(p.avatar, '#f3ebd8')}</span>
        <div>
          <strong>${escapeHtml(p.name)}</strong>
          <div style="font-size:0.8rem;color:var(--ink-muted)">⭐ ${stars} stars · 🏆 ${(p.trophies || []).length} trophies</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;">
        ${p.id === active.id ? '<span class="cast-chip">Active</span>' : '<button type="button" class="btn btn--soft btn--sm" data-select>Switch</button>'}
        ${p.isDefault ? '' : '<button type="button" class="btn btn--danger btn--sm" data-delete>Delete</button>'}
      </div>
    `;

    const sel = row.querySelector('[data-select]');
    if (sel) {
      sel.addEventListener('click', () => {
        store.setActiveProfile(p.id);
        sound.playSwitch(true);
        renderProfilesList();
        renderHub();
      });
    }
    const del = row.querySelector('[data-delete]');
    if (del) {
      del.addEventListener('click', () => {
        store.deleteProfile(p.id);
        renderProfilesList();
        renderHub();
      });
    }
    list.appendChild(row);
  }
}

$('profile-create-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('new-profile-input');
  if (store.addProfile(inp.value)) {
    inp.value = '';
    sound.playPickup();
    renderProfilesList();
    renderHub();
  }
});

/* ==================== AVATAR STUDIO ==================== */
let draftAvatar = null;

function openAvatarDialog() {
  const profile = store.getActiveProfile();
  draftAvatar = { ...profile.avatar };
  $('avatar-preview-name').textContent = profile.name;
  renderAvatarStudio();
  $('dialog-avatar').showModal();
}

function renderAvatarStudio() {
  $('avatar-preview-svg').innerHTML = renderHumanPortrait(draftAvatar, '#f3ebd8');
  const controls = $('avatar-controls');
  controls.innerHTML = '';

  const makeSwatches = (label, key, items) => {
    const group = document.createElement('div');
    group.innerHTML = `<div class="avatar-group-label">${label}</div>`;
    const row = document.createElement('div');
    row.className = 'swatch-row';
    for (const it of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (draftAvatar[key] === it.id ? ' is-selected' : '');
      btn.style.background = it.id;
      btn.title = it.label;
      btn.setAttribute('aria-label', `${label}: ${it.label}`);
      btn.addEventListener('click', () => {
        draftAvatar[key] = it.id;
        sound.playTick();
        renderAvatarStudio();
      });
      row.appendChild(btn);
    }
    group.appendChild(row);
    controls.appendChild(group);
  };

  const makeChips = (label, key, items) => {
    const group = document.createElement('div');
    group.innerHTML = `<div class="avatar-group-label">${label}</div>`;
    const row = document.createElement('div');
    row.className = 'swatch-row';
    for (const it of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-chip' + (draftAvatar[key] === it.id ? ' is-selected' : '');
      btn.textContent = it.label;
      btn.addEventListener('click', () => {
        draftAvatar[key] = it.id;
        sound.playTick();
        renderAvatarStudio();
      });
      row.appendChild(btn);
    }
    group.appendChild(row);
    controls.appendChild(group);
  };

  makeChips('Hair Style', 'hairStyle', AVATAR_OPTIONS.hairStyles);
  makeSwatches('Hair Color', 'hairColor', AVATAR_OPTIONS.hairColors);
  makeSwatches('Skin Tone', 'skinTone', AVATAR_OPTIONS.skinTones);
  makeChips('Outfit Style', 'outfitStyle', AVATAR_OPTIONS.outfitStyles);
  makeSwatches('Outfit Color', 'outfitColor', AVATAR_OPTIONS.outfitColors);
  makeChips('Accessory', 'accessory', AVATAR_OPTIONS.accessories);
}

$('btn-avatar-random').addEventListener('click', () => {
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
  draftAvatar = {
    hairStyle: rand(AVATAR_OPTIONS.hairStyles),
    hairColor: rand(AVATAR_OPTIONS.hairColors),
    skinTone: rand(AVATAR_OPTIONS.skinTones),
    outfitStyle: rand(AVATAR_OPTIONS.outfitStyles),
    outfitColor: rand(AVATAR_OPTIONS.outfitColors),
    accessory: rand(AVATAR_OPTIONS.accessories)
  };
  sound.playPickup();
  renderAvatarStudio();
});

$('btn-avatar-save').addEventListener('click', () => {
  store.setAvatar(draftAvatar);
  sound.playSolved();
  $('dialog-avatar').close();
  renderHub();
});

/* ==================== SCHOOL FRIENDS CUSTOMIZER ==================== */
let draftFriends = [];

function openFriendsDialog() {
  draftFriends = store.getActiveProfile().schoolFriends.map((f) => ({ ...f }));
  renderFriendsEditor();
  $('dialog-friends').showModal();
}

function renderFriendsEditor() {
  const list = $('friends-editor-list');
  list.innerHTML = '';

  draftFriends.forEach((friend, idx) => {
    const row = document.createElement('div');
    row.className = 'friend-row';

    const avBox = document.createElement('div');
    avBox.className = 'friend-avatar-box';
    avBox.innerHTML = renderNpcPortrait(null, friend);

    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.maxLength = 18;
    nameInp.value = friend.name;
    nameInp.placeholder = `Friend #${idx + 1} name`;
    nameInp.setAttribute('aria-label', `School friend ${idx + 1} name`);
    nameInp.addEventListener('input', () => {
      friend.name = nameInp.value;
    });

    const roleSel = document.createElement('select');
    roleSel.setAttribute('aria-label', `Role for friend ${idx + 1}`);
    for (const r of FRIEND_ROLES) {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = `${r.icon} ${r.label}`;
      if (r.id === friend.role) opt.selected = true;
      roleSel.appendChild(opt);
    }
    roleSel.addEventListener('change', () => {
      friend.role = roleSel.value;
      avBox.innerHTML = renderNpcPortrait(null, friend);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn--danger btn--sm';
    removeBtn.textContent = 'Remove';
    removeBtn.disabled = draftFriends.length <= 3;
    removeBtn.addEventListener('click', () => {
      if (draftFriends.length > 3) {
        draftFriends.splice(idx, 1);
        renderFriendsEditor();
      }
    });

    row.append(avBox, nameInp, roleSel, removeBtn);
    list.appendChild(row);
  });

  $('btn-add-friend').disabled = draftFriends.length >= 5;
}

$('btn-add-friend').addEventListener('click', () => {
  if (draftFriends.length >= 5) return;
  const role = FRIEND_ROLES[draftFriends.length % FRIEND_ROLES.length].id;
  draftFriends.push({ id: `f_${Date.now()}`, name: `Friend ${draftFriends.length + 1}`, role });
  sound.playTick();
  renderFriendsEditor();
});

$('btn-save-friends').addEventListener('click', () => {
  store.setSchoolFriends(draftFriends);
  sound.playPickup();
  $('dialog-friends').close();
  renderHub();
});

$('btn-play-friends').addEventListener('click', () => {
  store.setSchoolFriends(draftFriends);
  $('dialog-friends').close();
  renderHub();
  launchScenario('school', store.getActiveProfile().selectedDifficulty, null);
});

/* ==================== TROPHY ROOM ==================== */
function openTrophyRoom() {
  const profile = store.getActiveProfile();
  const totalStars = store.getTotalStars();
  const unlocked = new Set(profile.trophies || []);

  $('trophy-summary').innerHTML = `
    <div class="stat-pill"><strong>⭐ ${totalStars} / 36</strong><span>Total Stars Earned</span></div>
    <div class="stat-pill"><strong>🏆 ${unlocked.size} / ${TROPHY_CATALOG.length}</strong><span>Trophies Unlocked</span></div>
    <div class="stat-pill"><strong>🗺️ ${(profile.completedScenarios || []).length} / 4</strong><span>Worlds Escaped</span></div>
  `;

  const grid = $('trophy-grid');
  grid.innerHTML = '';
  for (const t of TROPHY_CATALOG) {
    const isOpen = unlocked.has(t.id);
    const card = document.createElement('div');
    card.className = 'trophy-card ' + (isOpen ? 'is-unlocked' : 'is-locked');
    card.innerHTML = `
      <div class="trophy-icon">${isOpen ? t.icon : '🔒'}</div>
      <div class="trophy-name">${escapeHtml(t.name)}</div>
      <div class="trophy-desc">${escapeHtml(t.desc)}</div>
    `;
    grid.appendChild(card);
  }
  $('dialog-trophies').showModal();
}

/* ==================== VICTORY & SHERLOCK TIME-UP ==================== */
function handleVictory(summary) {
  const newlyUnlocked = store.recordVictory(summary);
  $('victory-crest').textContent = '🎉';
  $('victory-eyebrow').textContent = `${summary.difficultyName} · Escape Complete!`;
  $('victory-title').textContent = `You Escaped ${summary.scenarioTitle}!`;
  $('victory-stars').textContent = '⭐'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
  $('victory-story').textContent = summary.endingStory;

  $('victory-stats').innerHTML = `
    <div class="stat-pill"><strong>${formatTime(summary.elapsedSeconds)}</strong><span>Escape Time</span></div>
    <div class="stat-pill"><strong>${summary.hintsUsed}</strong><span>Hints Used</span></div>
  `;

  const trophyBox = $('victory-trophy-unlock');
  if (newlyUnlocked.length > 0) {
    const names = newlyUnlocked
      .map((id) => TROPHY_CATALOG.find((t) => t.id === id))
      .filter(Boolean)
      .map((t) => `${t.icon} ${t.name}`)
      .join(' · ');
    trophyBox.textContent = `🏆 New Trophy Unlocked: ${names}`;
    trophyBox.hidden = false;
  } else {
    trophyBox.hidden = true;
  }

  $('btn-victory-replay').textContent = '🔄 Play Fresh Puzzles';
  $('btn-victory-replay').onclick = () => {
    $('dialog-victory').close();
    launchScenario(summary.scenarioId, summary.difficultyId, null);
  };
  $('btn-victory-hub').onclick = () => {
    $('dialog-victory').close();
    returnToHub();
  };

  $('dialog-victory').showModal();
}

function handleTimeUp() {
  sound.playError();
  $('victory-crest').textContent = '⏳';
  $('victory-eyebrow').textContent = 'Sherlock Holmes Countdown';
  $('victory-title').textContent = 'Time Ran Out!';
  $('victory-stars').textContent = '🎩';
  $('victory-story').textContent = 'The great clock struck midnight! You can add 2 extra minutes to finish this investigation, or start a fresh run.';
  $('victory-stats').innerHTML = '';
  $('victory-trophy-unlock').hidden = true;

  $('btn-victory-replay').textContent = '⏱️ +2 Minutes Extra Time';
  $('btn-victory-replay').onclick = () => {
    $('dialog-victory').close();
    engine.addExtraTime(120);
    showToast('Added 2 extra minutes — keep sleuthing!');
  };
  $('btn-victory-hub').onclick = () => {
    $('dialog-victory').close();
    returnToHub();
  };

  $('dialog-victory').showModal();
}

/* ==================== AUDIO & GLOBAL BUTTON WIRING ==================== */
function syncAudioButtons() {
  const s = store.getSettings();
  const sfxIcon = s.sfx ? '🔊' : '🔇';
  $('btn-sound-toggle').textContent = sfxIcon;
  $('btn-game-sound').textContent = sfxIcon;
  $('btn-music-toggle').textContent = s.music ? '🎵' : '🎶';
  $('btn-music-toggle').style.opacity = s.music ? '1' : '0.6';
}

function toggleSfx() {
  const next = !store.getSettings().sfx;
  store.updateSettings({ sfx: next });
  sound.setSfxEnabled(next);
  syncAudioButtons();
  if (next) sound.playSwitch(true);
}

function toggleMusic() {
  sound.ensureContext();
  const next = !store.getSettings().music;
  store.updateSettings({ music: next });
  sound.setMusicEnabled(next);
  syncAudioButtons();
}

$('btn-sound-toggle').addEventListener('click', toggleSfx);
$('btn-game-sound').addEventListener('click', toggleSfx);
$('btn-music-toggle').addEventListener('click', toggleMusic);

$('btn-profile-open').addEventListener('click', openProfilesDialog);
$('btn-avatar-open').addEventListener('click', openAvatarDialog);
$('btn-trophy-open').addEventListener('click', openTrophyRoom);
$('btn-settings-open').addEventListener('click', openSettingsDialog);
$('btn-game-settings').addEventListener('click', openSettingsDialog);

$('btn-back-hub').addEventListener('click', returnToHub);
$('btn-view-mode').addEventListener('click', () => {
  const next = engine.viewMode === 'firstPerson' ? 'topDown' : 'firstPerson';
  store.updateSettings({ viewMode: next });
  engine.setViewMode(next);
  sound.playSwitch(next === 'firstPerson');
  showToast(next === 'firstPerson' ? 'Switched to First-Person 2D View' : 'Switched to Top-Down 2D Explorer');
  syncSettingsSwitches();
});
$('btn-journal').addEventListener('click', openJournal);
$('btn-minimap').addEventListener('click', openMiniMap);
$('btn-reset-blocks').addEventListener('click', () => engine.resetCurrentRoomBlocks());
$('btn-dpad-toggle').addEventListener('click', () => {
  dpadVisible = !dpadVisible;
  store.updateSettings({ showDpad: dpadVisible });
  updateDpadUi();
  syncSettingsSwitches();
});

/* ==================== FULL SCREEN MODE (PC, ANDROID & IPHONE) ==================== */
let immersiveFullscreen = false;
let nativeFullscreenEntered = false;
let nativeFullscreenEnteredAt = 0;
let shownIosFullscreenTip = false;

function getNativeFullscreenEl() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null;
}

function isIosMobile() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPod|iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isStandalonePwa() {
  return Boolean(
    window.navigator.standalone ||
    (window.matchMedia && (
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches
    ))
  );
}

function isFullscreenActive() {
  return Boolean(getNativeFullscreenEl() || immersiveFullscreen);
}

function syncFullscreenUi() {
  const active = isFullscreenActive();
  document.body.classList.toggle('is-fullscreen', active);

  const hubBtn = $('btn-hub-fullscreen');
  if (hubBtn) {
    hubBtn.textContent = active ? '✕' : '⛶';
    hubBtn.classList.toggle('is-active', active);
    hubBtn.title = active ? 'Exit Full Screen (Esc / F)' : 'Full Screen (F)';
    hubBtn.setAttribute('aria-pressed', String(active));
  }

  const gameBtn = $('btn-game-fullscreen');
  if (gameBtn) {
    gameBtn.textContent = active ? '✕ Exit Full' : '⛶ Full';
    gameBtn.classList.toggle('is-active', active);
    gameBtn.title = active ? 'Exit Full Screen (Esc / F)' : 'Full Screen (F)';
    gameBtn.setAttribute('aria-pressed', String(active));
  }

  const toggleEl = $('toggle-fullscreen');
  if (toggleEl) {
    toggleEl.setAttribute('aria-checked', String(active));
  }

  if (engine.running && engine.viewMode === 'topDown') {
    window.requestAnimationFrame(() => engine.renderer.resizeToContainer($('canvas-stage')));
  }
}

async function enterFullscreen() {
  const root = document.documentElement;
  const req = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;

  immersiveFullscreen = true;
  nativeFullscreenEntered = false;
  nativeFullscreenEnteredAt = 0;
  syncFullscreenUi();

  if (typeof req === 'function' && !isIosMobile()) {
    try {
      await req.call(root, { navigationUI: 'hide' });
    } catch {
      try {
        await req.call(root);
      } catch {
        // Fallback smoothly to CSS immersive full-screen mode
      }
    }
    if (getNativeFullscreenEl()) {
      nativeFullscreenEntered = true;
      nativeFullscreenEnteredAt = Date.now();
    }
  } else {
    // iPhone / iPad Safari does not expose Fullscreen API on documentElement:
    // use 100dvh immersive full-screen layout + scroll to minimize Safari chrome
    window.scrollTo(0, 1);
    if (isIosMobile() && !isStandalonePwa() && !shownIosFullscreenTip) {
      shownIosFullscreenTip = true;
      showToast('Full Screen active! Tip for iPhone: tap Share → Add to Home Screen for edge-to-edge full screen without Safari bars.');
    }
  }
  syncFullscreenUi();
}

async function exitFullscreen() {
  immersiveFullscreen = false;
  nativeFullscreenEntered = false;
  nativeFullscreenEnteredAt = 0;
  const nativeEl = getNativeFullscreenEl();
  if (nativeEl) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (typeof exit === 'function') {
      try {
        await exit.call(document);
      } catch {
        // Ignore if already exited
      }
    }
  }
  syncFullscreenUi();
}

async function toggleFullscreen() {
  sound.ensureContext();
  if (isFullscreenActive()) {
    await exitFullscreen();
    sound.playSwitch(false);
    showToast('Exited Full Screen');
  } else {
    await enterFullscreen();
    sound.playSwitch(true);
    if (!isIosMobile() || isStandalonePwa()) {
      showToast('Full Screen Mode enabled! Press Esc or tap Exit Full anytime.');
    }
  }
}

function handleNativeFullscreenChange() {
  if (getNativeFullscreenEl()) {
    nativeFullscreenEntered = true;
    nativeFullscreenEnteredAt = Date.now();
    immersiveFullscreen = true;
  } else if (nativeFullscreenEntered) {
    const elapsed = Date.now() - nativeFullscreenEnteredAt;
    nativeFullscreenEntered = false;
    // If the browser/webview bounced out of native fullscreen immediately (<800ms),
    // stay in immersive CSS full screen instead of canceling the user's click.
    if (elapsed >= 800) {
      immersiveFullscreen = false;
    }
  }
  syncFullscreenUi();
}

document.addEventListener('fullscreenchange', handleNativeFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleNativeFullscreenChange);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && immersiveFullscreen && !getNativeFullscreenEl()) {
    if (!document.querySelector('dialog[open]')) {
      exitFullscreen();
    }
    return;
  }
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    toggleFullscreen();
  }
});

$('btn-hub-fullscreen')?.addEventListener('click', toggleFullscreen);
$('btn-game-fullscreen')?.addEventListener('click', toggleFullscreen);

/* ==================== SETTINGS PAGE ==================== */
const LIVE_GAME_URL = 'https://ajnayar.github.io/zoyas-escapequest/';

function getShareUrl() {
  const loc = window.location;
  if (loc && /^https?:$/i.test(loc.protocol) && !/^(localhost|127\.0\.0\.1)$/i.test(loc.hostname)) {
    return `${loc.origin}${loc.pathname}`;
  }
  return LIVE_GAME_URL;
}

function applyDarkMode(enabled) {
  document.body.dataset.mode = enabled ? 'dark' : 'light';
}

function syncSettingsSwitches() {
  const s = store.getSettings();
  $('toggle-view-mode').setAttribute('aria-checked', String((s.viewMode || 'firstPerson') === 'firstPerson'));
  $('toggle-fullscreen')?.setAttribute('aria-checked', String(isFullscreenActive()));
  $('toggle-dark-mode').setAttribute('aria-checked', String(Boolean(s.darkMode)));
  $('toggle-sfx').setAttribute('aria-checked', String(Boolean(s.sfx)));
  $('toggle-music').setAttribute('aria-checked', String(Boolean(s.music)));
  $('toggle-dpad').setAttribute('aria-checked', String(Boolean(dpadVisible)));
}

function openSettingsDialog() {
  const profile = store.getActiveProfile();
  const url = getShareUrl();

  syncSettingsSwitches();
  $('settings-share-url').textContent = url;
  $('settings-qr-frame').innerHTML = renderQrSvg(url, 152);
  $('settings-share-status').textContent = '';
  $('settings-reset-profile').textContent = profile.name;
  $('settings-reset-status').textContent = '';
  $('reset-confirm-box').hidden = true;
  $('btn-reset-run').disabled = !profile.activeSave && !engine.running;

  const dlg = $('dialog-settings');
  const wasPlaying = !screenGame.hidden && engine.running;
  if (wasPlaying) engine.setPaused(true);
  dlg.onclose = () => {
    if (wasPlaying && !screenGame.hidden && engine.running) {
      engine.setPaused(false);
    }
  };
  dlg.showModal();
}

$('toggle-view-mode').addEventListener('click', () => {
  const next = (store.getSettings().viewMode || 'firstPerson') === 'firstPerson' ? 'topDown' : 'firstPerson';
  store.updateSettings({ viewMode: next });
  if (engine.running) engine.setViewMode(next);
  sound.playSwitch(next === 'firstPerson');
  syncSettingsSwitches();
  if (screenGame.hidden) renderHub();
});

$('toggle-fullscreen')?.addEventListener('click', () => {
  toggleFullscreen();
});

$('toggle-dark-mode').addEventListener('click', () => {
  const next = !store.getSettings().darkMode;
  store.updateSettings({ darkMode: next });
  applyDarkMode(next);
  sound.playSwitch(next);
  syncSettingsSwitches();
});

$('toggle-sfx').addEventListener('click', () => {
  toggleSfx();
  syncSettingsSwitches();
});

$('toggle-music').addEventListener('click', () => {
  toggleMusic();
  syncSettingsSwitches();
});

$('toggle-dpad').addEventListener('click', () => {
  dpadVisible = !dpadVisible;
  store.updateSettings({ showDpad: dpadVisible });
  updateDpadUi();
  sound.playSwitch(dpadVisible);
  syncSettingsSwitches();
});

async function copyShareLink(statusMessage = '✓ Link copied to clipboard!') {
  const url = getShareUrl();
  const statusEl = $('settings-share-status');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    statusEl.textContent = statusMessage;
    sound.playPickup();
  } catch {
    statusEl.textContent = `Copy this link: ${url}`;
  }
}

$('btn-copy-link').addEventListener('click', () => {
  copyShareLink('✓ Link copied to clipboard!');
});

$('btn-share-link').addEventListener('click', async () => {
  const url = getShareUrl();
  const statusEl = $('settings-share-status');
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Zoya's EscapeQuest",
        text: "Play Zoya's EscapeQuest — a cozy top-down room escape adventure!",
        url
      });
      statusEl.textContent = '✓ Shared!';
      sound.playPickup();
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyShareLink('✓ Share sheet unavailable here — link copied instead!');
});

$('btn-reset-run').addEventListener('click', () => {
  store.clearActiveRun();
  sound.playSwitch(false);
  if (!screenGame.hidden && engine.running) {
    engine.stop();
    screenGame.hidden = true;
    screenHub.hidden = false;
  }
  $('btn-reset-run').disabled = true;
  $('settings-reset-status').textContent = '✓ Saved mid-escape run cleared.';
  renderHub();
});

$('btn-reset-arm').addEventListener('click', () => {
  const profile = store.getActiveProfile();
  $('reset-confirm-text').textContent = `Reset ALL stars, best times, trophies, and saved escape for ${profile.name}? (Avatar & School Friends are kept.)`;
  $('reset-confirm-box').hidden = false;
  $('settings-reset-status').textContent = '';
  sound.playTick();
});

$('btn-reset-cancel').addEventListener('click', () => {
  $('reset-confirm-box').hidden = true;
});

$('btn-reset-confirm').addEventListener('click', () => {
  const profile = store.getActiveProfile();
  store.resetActiveProfileProgress();
  sound.playSwitch(false);
  if (!screenGame.hidden && engine.running) {
    engine.stop();
    screenGame.hidden = true;
    screenHub.hidden = false;
  }
  $('reset-confirm-box').hidden = true;
  $('btn-reset-run').disabled = true;
  $('settings-reset-status').textContent = `✓ All progress reset for ${profile.name}.`;
  renderHub();
});

$('interact-pill').addEventListener('click', () => engine.interactWithNearest());
$('touch-action-btn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  engine.interactWithNearest();
});

// D-pad press & release bindings
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const start = (e) => {
    e.preventDefault();
    btn.classList.add('is-pressed');
    engine.setDpadDirection(dir);
  };
  const end = () => {
    btn.classList.remove('is-pressed');
    engine.setDpadDirection(null);
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('pointerleave', end);
});

// Difficulty tab switching
document.querySelectorAll('.diff-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    store.setDifficulty(btn.dataset.difficulty);
    sound.playTick();
    renderHub();
  });
});

// Exploration view tab switching
document.querySelectorAll('.view-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    store.updateSettings({ viewMode: btn.dataset.viewMode });
    sound.playTick();
    renderHub();
  });
});

// Resume banner actions
$('btn-resume-play').addEventListener('click', () => {
  const save = store.getActiveProfile().activeSave;
  if (save) {
    sound.ensureContext();
    launchScenario(save.scenarioId, save.difficultyId, save);
  }
});

$('btn-resume-discard').addEventListener('click', () => {
  store.clearActiveRun();
  sound.playSwitch(false);
  renderHub();
});

// Generic close buttons inside <dialog>
document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dlg = btn.closest('dialog');
    if (dlg && dlg.open) dlg.close();
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Initial render
renderHub();
