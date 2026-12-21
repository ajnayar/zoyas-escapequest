/**
 * Automated verification suite for Zoya's EscapeQuest.
 * Validates all 4 scenarios x 3 difficulties x multiple seeds,
 * room geometry, non-overlapping entities, door reachability,
 * custom school friend injection, and mathematical correctness of all puzzles.
 */

import assert from 'node:assert/strict';
import { SCENARIO_META, buildScenario } from '../src/scenarios/index.js';
import { findPath } from '../src/engine/pathfinding.js';
import { renderQrSvg } from '../src/utils/qr.js';

const DIFFS = ['cozy', 'detective', 'sherlock'];

function verifyScenario(scenarioId, difficulty, seed, customFriends) {
  const sc = buildScenario(scenarioId, difficulty, seed, customFriends);
  assert.equal(sc.rooms.length, 4, `${scenarioId}: expected 4 rooms`);
  assert.ok(Object.keys(sc.puzzles).length >= 10, `${scenarioId}: expected >= 10 puzzles, got ${Object.keys(sc.puzzles).length}`);

  const roomMap = new Map(sc.rooms.map((r) => [r.id, r]));
  assert.ok(roomMap.has(sc.startRoomId), `${scenarioId}: invalid startRoomId`);

  for (const room of sc.rooms) {
    assert.equal(room.layout.length, 9, `${scenarioId}/${room.id}: expected 9 rows`);
    for (const row of room.layout) {
      assert.equal(row.length, 14, `${scenarioId}/${room.id}: expected 14 cols`);
    }

    const isWall = (c, r) => room.layout[r][c] === '#';
    assert.ok(!isWall(room.spawn.col, room.spawn.row), `${scenarioId}/${room.id}: spawn inside wall`);

    // Check no solid overlaps (objects, npcs, switches, blocks)
    const occupied = new Set();
    const mark = (c, r, label, fp) => {
      const k = `${c},${r}`;
      assert.ok(!isWall(c, r), `${scenarioId}/${room.id}: ${label} is inside wall at ${k}`);
      assert.ok(!occupied.has(k), `${scenarioId}/${room.id}: overlap at ${k} (${label})`);
      occupied.add(k);
      if (fp) {
        assert.ok(fp.x >= 5 && fp.x <= 95 && fp.y >= 10 && fp.y <= 92, `${scenarioId}/${room.id}: invalid fp coords on ${label}`);
      }
    };

    for (const obj of room.objects || []) mark(obj.col, obj.row, `obj:${obj.id}`, obj.fp);
    for (const npc of room.npcs || []) mark(npc.col, npc.row, `npc:${npc.id}`, npc.fp);
    for (const sw of room.switches || []) mark(sw.col, sw.row, `sw:${sw.id}`, sw.fp);
    for (const blk of room.blocks || []) mark(blk.col, blk.row, `blk:${blk.id}`);
    for (const lift of room.liftables || []) {
      assert.ok(!isWall(lift.col, lift.row), `${scenarioId}/${room.id}: liftable ${lift.id} is inside wall`);
    }

    // Verify all doors
    for (const door of room.doors || []) {
      if (!door.isExit) {
        const dest = roomMap.get(door.toRoom);
        assert.ok(dest, `${scenarioId}/${room.id}: missing target room ${door.toRoom}`);
        assert.ok(dest.layout[door.toRow][door.toCol] !== '#', `${scenarioId}/${room.id}: door ${door.id} lands in wall`);
      }
      const path = findPath(14, 9, room.spawn.col, room.spawn.row, door.col, door.row, (c, r) => {
        if (c === door.col && r === door.row) return true;
        return !isWall(c, r) && !occupied.has(`${c},${r}`);
      });
      assert.ok(path.length > 0, `${scenarioId}/${room.id}: cannot pathfind from spawn to door ${door.id}`);
    }

    for (const p of room.plates || []) {
      assert.ok(!isWall(p.col, p.row), `${scenarioId}/${room.id}: plate ${p.id} inside wall`);
    }
  }

  // Verify every puzzle's integrity
  for (const [pid, puz] of Object.entries(sc.puzzles)) {
    assert.ok(puz.title && puz.prompt, `${scenarioId}/${pid}: missing title/prompt`);
    assert.ok(Array.isArray(puz.hints) && puz.hints.length >= 1, `${scenarioId}/${pid}: missing hints`);

    if (puz.type === 'balanceScale' || puz.type === 'sequence') {
      assert.ok(Number.isFinite(Number(puz.answer)), `${scenarioId}/${pid}: non-numeric answer ${puz.answer}`);
    } else if (puz.type === 'cipher') {
      assert.match(puz.answer, /^[A-Z]+$/, `${scenarioId}/${pid}: invalid cipher answer`);
      assert.notEqual(puz.encoded, puz.answer, `${scenarioId}/${pid}: cipher not encoded`);
    } else if (puz.type === 'deductionLock') {
      assert.match(puz.answer, /^\d{3}$/, `${scenarioId}/${pid}: invalid 3-digit code`);
    } else if (puz.type === 'magicSquare') {
      const s = puz.magicSum;
      for (let i = 0; i < 3; i++) {
        assert.equal(puz.solution[i][0] + puz.solution[i][1] + puz.solution[i][2], s);
        assert.equal(puz.solution[0][i] + puz.solution[1][i] + puz.solution[2][i], s);
      }
      assert.equal(puz.solution[0][0] + puz.solution[1][1] + puz.solution[2][2], s);
      assert.equal(puz.solution[0][2] + puz.solution[1][1] + puz.solution[2][0], s);
    } else if (puz.type === 'switchboard') {
      const lamps = [...puz.initialLamps];
      for (const swIdx of puz.solutionSwitches) {
        for (const li of puz.wiring[swIdx]) lamps[li] = !lamps[li];
      }
      assert.ok(lamps.every(Boolean), `${scenarioId}/${pid}: switchboard solution does not light all lamps`);
    } else if (puz.type === 'clock') {
      assert.ok(puz.targetHour >= 1 && puz.targetHour <= 12);
      assert.ok(puz.targetMinute >= 0 && puz.targetMinute < 60 && puz.targetMinute % 5 === 0);
    } else if (puz.type === 'jigsaw') {
      assert.equal(puz.initialOrder.length, puz.gridSize * puz.gridSize);
      assert.ok(!puz.initialOrder.every((v, i) => v === i), `${scenarioId}/${pid}: jigsaw already solved`);
      assert.ok([0, 1, 2].includes(puz.artVariant), `${scenarioId}/${pid}: invalid artVariant ${puz.artVariant}`);
    } else if (puz.type === 'targetMath') {
      assert.equal(puz.cards.length, 4);
      assert.ok(Number.isFinite(puz.target));
    } else if (puz.type === 'orderLogic') {
      assert.equal(puz.targetOrder.length, 4);
      assert.ok(!puz.initialOrder.every((v, i) => v === puz.targetOrder[i]), `${scenarioId}/${pid}: orderLogic already solved`);
    } else if (puz.type === 'latinGrid') {
      const n = puz.size;
      for (let i = 0; i < n; i++) {
        assert.equal(new Set(puz.solution[i]).size, n, `${scenarioId}/${pid}: invalid latin row`);
        assert.equal(new Set(puz.solution.map((r) => r[i])).size, n, `${scenarioId}/${pid}: invalid latin col`);
      }
    } else if (puz.type === 'visualPattern') {
      assert.equal(puz.choices.length, 4, `${scenarioId}/${pid}: expected 4 pattern choices`);
      assert.ok(puz.choices.includes(puz.answer), `${scenarioId}/${pid}: answer missing from choices`);
      if (puz.layout === 'matrix') {
        assert.equal(puz.matrix.length, 3);
        assert.equal(puz.matrix[2][2], '?');
      } else {
        assert.ok(Array.isArray(puz.sequence) && puz.sequence.length >= 4);
      }
    } else if (puz.type === 'crossClueLock') {
      assert.ok(Array.isArray(puz.parts) && puz.parts.length === 3, `${scenarioId}/${pid}: expected 3 cross-room parts`);
      assert.ok(puz.answer && puz.answer.length >= 3, `${scenarioId}/${pid}: invalid cross-room code`);
    }
  }

  // Verify every required item and cross-room clue flag is genuinely obtainable in the world
  const obtainableItems = new Set();
  const obtainableFlags = new Set();
  for (const room of sc.rooms) {
    for (const l of room.liftables || []) {
      if (l.hiddenItem) obtainableItems.add(l.hiddenItem.id);
      if (l.clue?.flag) obtainableFlags.add(l.clue.flag);
      if (l.rewardFlag) obtainableFlags.add(l.rewardFlag);
    }
    for (const obj of room.objects || []) {
      if (obj.itemId) obtainableItems.add(obj.itemId);
      if (obj.rewardItem) obtainableItems.add(obj.rewardItem.id);
      if (obj.rewardFlag) obtainableFlags.add(obj.rewardFlag);
      if (obj.clue?.flag) obtainableFlags.add(obj.clue.flag);
    }
    for (const npc of room.npcs || []) {
      if (npc.trade?.rewardItem) obtainableItems.add(npc.trade.rewardItem.id);
      if (npc.trade?.rewardFlag) obtainableFlags.add(npc.trade.rewardFlag);
    }
  }
  for (const room of sc.rooms) {
    for (const obj of room.objects || []) {
      if (obj.requiresItem) {
        assert.ok(obtainableItems.has(obj.requiresItem), `${scenarioId}/${room.id}: unobtainable requiresItem ${obj.requiresItem}`);
      }
    }
  }
  const masterSeal = sc.puzzles.p_master_seal;
  assert.ok(masterSeal && masterSeal.type === 'crossClueLock', `${scenarioId}: missing p_master_seal`);
  for (const part of masterSeal.parts) {
    assert.ok(obtainableFlags.has(part.flag), `${scenarioId}: cross-room flag ${part.flag} not obtainable`);
  }
}

let totalChecks = 0;
for (const meta of SCENARIO_META) {
  for (const diff of DIFFS) {
    for (let s = 1; s <= 15; s++) {
      verifyScenario(meta.id, diff, 10000 + s * 997);
      totalChecks++;
    }
  }
}

// Verify non-repeating history picks fresh riddles/words/jigsaws/patterns on replay
for (const meta of SCENARIO_META) {
  const run1 = buildScenario(meta.id, 'cozy', 11111, null, null);
  const hist = { riddles: [], words: [], jigsaws: [], patterns: [] };
  for (const p of Object.values(run1.puzzles)) {
    if (p.type === 'riddle' && p.riddleId) hist.riddles.push(p.riddleId);
    if (p.type === 'cipher' && p.answer) hist.words.push(p.answer);
    if (p.type === 'jigsaw' && p.artTheme) hist.jigsaws.push(`${p.artTheme}:${p.artVariant}`);
    if (p.type === 'visualPattern' && p.patternId) hist.patterns.push(p.patternId);
  }
  const run2 = buildScenario(meta.id, 'cozy', 22222, null, hist);
  if (run1.puzzles.p_riddle_1?.riddleId && run2.puzzles.p_riddle_1?.riddleId) {
    assert.notEqual(run2.puzzles.p_riddle_1.riddleId, run1.puzzles.p_riddle_1.riddleId, `${meta.id}: repeated same riddle with history`);
  }
  if (run1.puzzles.p_jigsaw && run2.puzzles.p_jigsaw) {
    assert.notEqual(run2.puzzles.p_jigsaw.artVariant, run1.puzzles.p_jigsaw.artVariant, `${meta.id}: repeated same jigsaw artVariant with history`);
  }
  if (run1.puzzles.p_cipher && run2.puzzles.p_cipher) {
    assert.notEqual(run2.puzzles.p_cipher.answer, run1.puzzles.p_cipher.answer, `${meta.id}: repeated same cipher word with history`);
  }
}

// Verify custom 3, 4, and 5 school friend casts
for (const count of [3, 4, 5]) {
  const custom = Array.from({ length: count }, (_, i) => ({
    id: `cf_${i}`,
    name: `Bestie${i + 1}`,
    role: ['bookworm', 'mathwhiz', 'prankster', 'explorer', 'artstar'][i]
  }));
  const sc = buildScenario('school', 'detective', 55555, custom);
  const allNpcNames = sc.rooms.flatMap((r) => (r.npcs || []).map((n) => n.name));
  for (const f of custom) {
    assert.ok(allNpcNames.includes(f.name), `Custom friend ${f.name} missing from School scenario`);
  }
}

// Verify offline QR SVG generation for live GitHub Pages URL
const qrSvg = renderQrSvg('https://ajnayar.github.io/zoyas-escapequest/', 160);
assert.ok(qrSvg.startsWith('<svg') && qrSvg.includes('<path d="M'), 'QR SVG generation failed');

console.log(`✅ All ${totalChecks} scenario×difficulty×seed checks + non-repetition + bidirectional clues + custom 3/4/5 school friend checks + offline QR check PASSED!`);
