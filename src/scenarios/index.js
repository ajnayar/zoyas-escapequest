/**
 * Scenario Registry — instantiates any of the 4 multi-room scenarios
 * with difficulty scaling, fresh run seed, and custom school friend cast.
 */

import { createWizardScenario } from './wizardCastle.js';
import { createSmugglerScenario } from './smugglerIsland.js';
import { createSchoolScenario } from './mysterySchool.js';
import { createPetPalaceScenario } from './petPalace.js';
import {
  createRng,
  buildRiddlePuzzle,
  buildCipherPuzzle,
  buildSequencePuzzle,
  buildBalanceScalePuzzle
} from '../puzzles/generator.js';
import { findPath } from '../engine/pathfinding.js';

export const SCENARIO_META = [
  {
    id: 'wizard',
    title: 'Wizard Castle & Dungeon',
    tag: '4 Rooms · Harry Potter Cast',
    artClass: 'scenario-art--wizard',
    builder: createWizardScenario
  },
  {
    id: 'smuggler',
    title: "Smuggler's Island Castle",
    tag: '4 Rooms · Famous Five Cast',
    artClass: 'scenario-art--smuggler',
    builder: createSmugglerScenario
  },
  {
    id: 'school',
    title: 'Mystery School After-Hours',
    tag: '4 Rooms · Your School Friends',
    artClass: 'scenario-art--school',
    customizableCast: true,
    builder: createSchoolScenario
  },
  {
    id: 'pets',
    title: 'Secret Pet Palace & Garden',
    tag: '4 Rooms · Poppy & Miles',
    artClass: 'scenario-art--pets',
    builder: createPetPalaceScenario
  }
];

const BONUS_STATIONS = {
  wizard: [
    { icon: '📜', name: 'Floating Scroll', title: 'Enchanted Scroll Riddle', badge: 'Bonus Riddle' },
    { icon: '🔮', name: 'Crystal Sphere', title: 'Fortune Orb Math Trick', badge: 'Bonus Math Trick' },
    { icon: '🦉', name: 'Owl Dispatch', title: 'Post-Owl Cipher Note', badge: 'Bonus Cipher' },
    { icon: '⚗️', name: 'Shimmering Vial', title: 'Alchemist Sequence Lock', badge: 'Bonus Pattern' }
  ],
  smuggler: [
    { icon: '🗺️', name: 'Torn Chart', title: 'Smuggler Chart Riddle', badge: 'Bonus Riddle' },
    { icon: '🧭', name: 'Brass Astrolabe', title: 'Captain’s Number Trick', badge: 'Bonus Math Trick' },
    { icon: '✉️', name: 'Bottle Message', title: 'Harbor Cipher Message', badge: 'Bonus Cipher' },
    { icon: '🔭', name: 'Lookout Lens', title: 'Tide Sequence Puzzle', badge: 'Bonus Pattern' }
  ],
  school: [
    { icon: '📓', name: 'Club Notebook', title: 'Secret Club Riddle', badge: 'Bonus Riddle' },
    { icon: '🧮', name: 'Chalk Trick Card', title: 'Math Club Brainteaser', badge: 'Bonus Math Trick' },
    { icon: '🔐', name: 'Locker Note', title: 'After-Hours Cipher', badge: 'Bonus Cipher' },
    { icon: '🧩', name: 'Poster Clue', title: 'Library Pattern Trick', badge: 'Bonus Pattern' }
  ],
  pets: [
    { icon: '🎀', name: 'Ribbon Envelope', title: 'Palace Garden Riddle', badge: 'Bonus Riddle' },
    { icon: '🦴', name: 'Treat Scale', title: 'Puppy Treat Math Trick', badge: 'Bonus Math Trick' },
    { icon: '🐾', name: 'Pawprint Note', title: 'Secret Kennel Cipher', badge: 'Bonus Cipher' },
    { icon: '🌻', name: 'Sunpetal Dial', title: 'Garden Pattern Lock', badge: 'Bonus Pattern' }
  ]
};

function shuffleWithRng(rng, list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomizeNpcsAcrossRooms(scenario, rng) {
  const slots = [];
  const npcs = [];
  for (const room of scenario.rooms) {
    const roomNpcs = room.npcs || [];
    for (let i = 0; i < roomNpcs.length; i++) {
      const n = roomNpcs[i];
      slots.push({ room, index: i, col: n.col, row: n.row, fp: n.fp ? { ...n.fp } : null });
      npcs.push(n);
    }
  }
  if (npcs.length < 2) return;

  const shuffled = shuffleWithRng(rng, npcs);
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const movedNpc = shuffled[i];
    s.room.npcs[s.index] = {
      ...movedNpc,
      col: s.col,
      row: s.row,
      fp: s.fp || movedNpc.fp
    };
  }
}

function findSafeBonusTile(room) {
  const occupied = new Set();
  const mark = (c, r) => occupied.add(`${c},${r}`);
  mark(room.spawn.col, room.spawn.row);
  for (const d of room.doors || []) mark(d.col, d.row);
  for (const o of room.objects || []) mark(o.col, o.row);
  for (const n of room.npcs || []) mark(n.col, n.row);
  for (const sw of room.switches || []) mark(sw.col, sw.row);
  for (const b of room.blocks || []) mark(b.col, b.row);
  for (const p of room.plates || []) mark(p.col, p.row);
  for (const l of room.liftables || []) mark(l.col, l.row);

  // Prefer tiles around the middle edges so they stay visually well-spaced
  const candidates = [];
  for (let r = 1; r <= 7; r++) {
    for (let c = 1; c <= 12; c++) {
      if (room.layout[r][c] === '#') continue;
      if (occupied.has(`${c},${r}`)) continue;
      candidates.push({ c, r });
    }
  }

  for (const cand of candidates) {
    const path = findPath(14, 9, room.spawn.col, room.spawn.row, cand.c, cand.r, (x, y) => {
      if (x === cand.c && y === cand.r) return true;
      return room.layout[y][x] !== '#' && !occupied.has(`${x},${y}`);
    });
    if (path.length > 0) {
      return cand;
    }
  }
  return null;
}

function injectBonusPuzzles(scenario, scenarioId, difficultyId, rng, recentHistory) {
  const defs = BONUS_STATIONS[scenarioId] || BONUS_STATIONS.wizard;
  const usedRiddles = new Set();
  const usedWords = new Set();
  for (const p of Object.values(scenario.puzzles || {})) {
    if (p.riddleId) usedRiddles.add(p.riddleId);
    if (p.type === 'cipher' && p.answer) usedWords.add(p.answer.toUpperCase());
  }

  const fpSpots = [
    { x: 24, y: 40 },
    { x: 76, y: 42 },
    { x: 30, y: 66 },
    { x: 72, y: 66 }
  ];

  scenario.rooms.forEach((room, idx) => {
    const tile = findSafeBonusTile(room);
    if (!tile) return;
    const def = defs[idx % defs.length];
    const puzzleId = `p_bonus_${scenarioId}_${idx + 1}`;
    const mode = idx % 4;
    let puzzle;

    if (mode === 0) {
      puzzle = buildRiddlePuzzle(rng, difficultyId, {
        title: def.title,
        badge: def.badge,
        theme: scenarioId,
        includeMathTrivia: true,
        recentRiddles: recentHistory?.riddles,
        usedRiddles
      });
    } else if (mode === 1) {
      puzzle = buildBalanceScalePuzzle(rng, difficultyId, {
        title: def.title,
        symbols: ['⭐', '🔮', '🍀'],
        names: ['Star', 'Orb', 'Clover']
      });
    } else if (mode === 2) {
      puzzle = buildCipherPuzzle(rng, difficultyId, {
        title: def.title,
        storyPrompt: 'Decode this bonus secret note hidden in the room!',
        recentWords: recentHistory?.words,
        usedWords
      });
    } else {
      puzzle = buildSequencePuzzle(rng, difficultyId, {
        title: def.title,
        storyPrompt: 'Spot the hidden pattern to unlock this bonus treasure!'
      });
    }

    scenario.puzzles[puzzleId] = puzzle;
    room.objects = room.objects || [];
    room.objects.push({
      id: `bonus_obj_${idx + 1}`,
      name: def.name,
      icon: def.icon,
      col: tile.c,
      row: tile.r,
      fp: fpSpots[idx % fpSpots.length],
      puzzleId,
      rewardToast: `Bonus solved! You unlocked extra clues & sparkles in ${room.name}!`
    });
  });
}

export function buildScenario(scenarioId, difficultyId, seed, customFriends, recentHistory = null) {
  const entry = SCENARIO_META.find((m) => m.id === scenarioId) || SCENARIO_META[0];
  const actualSeed = seed ?? Math.floor(Math.random() * 900000) + 100000;
  const scenario = entry.builder(difficultyId, actualSeed, customFriends, recentHistory);
  const mixRng = createRng(actualSeed ^ 0x9e3779b9);
  randomizeNpcsAcrossRooms(scenario, mixRng);
  injectBonusPuzzles(scenario, entry.id, difficultyId, mixRng, recentHistory);
  return scenario;
}
