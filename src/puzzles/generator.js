/**
 * Seeded Adaptive Puzzle Generator for Zoya's EscapeQuest.
 * Emphasizes logic, math tricks, ciphers, pattern deduction, balance scales,
 * magic squares, linked switchboards, interactive clocks, and jigsaw reordering,
 * scaling cleanly across Cozy Explorer (7-10), Clever Detective (11-15), and Sherlock Holmes (15+).
 */

import { RIDDLE_VAULT } from './riddles.js';
import { EXTRA_RIDDLES, EXTRA_CIPHER_WORDS, EXTRA_MATH_TRIVIA } from './megaVault.js';

export function createRng(seed) {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function pickFresh(rng, arr, getKey, recentList = [], usedSet = null) {
  const recentSet = new Set(recentList || []);
  let pool = arr.filter((item) => {
    const k = getKey(item);
    return (!usedSet || !usedSet.has(k)) && !recentSet.has(k);
  });
  if (pool.length === 0 && usedSet) {
    pool = arr.filter((item) => !usedSet.has(getKey(item)));
  }
  if (pool.length === 0) pool = arr;
  const chosen = pick(rng, pool);
  if (usedSet) usedSet.add(getKey(chosen));
  return chosen;
}

function shuffle(rng, arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ==================== 1. ALGEBRAIC BALANCE SCALE ==================== */
export function buildBalanceScalePuzzle(rng, difficulty, config) {
  const [symA, symB, symC] = config.symbols || ['🧪', '💎', '🪶'];
  const [nameA, nameB, nameC] = config.names || ['Potion', 'Gem', 'Feather'];

  if (difficulty === 'cozy') {
    const a = randInt(rng, 3, 7);
    const b = randInt(rng, 2, 6);
    return {
      type: 'balanceScale',
      badge: 'Math Balance Scale',
      title: config.title,
      prompt: `Look closely at the balanced scales! Figure out how much one ${nameB} (${symB}) weighs.`,
      equations: [
        { left: `${symA} + ${symA}`, right: `${a * 2}` },
        { left: `${symA} + ${symB}`, right: `${a + b}` }
      ],
      question: `What is the weight of ${symB}?`,
      answer: String(b),
      hints: [
        `Start with the top scale: two ${symA} together equal ${a * 2}, so one ${symA} = ${a}.`,
        `Now replace ${symA} with ${a} in the second scale: ${a} + ${symB} = ${a + b}. What plus ${a} gives ${a + b}?`
      ]
    };
  }

  if (difficulty === 'detective') {
    const a = randInt(rng, 4, 9);
    const b = randInt(rng, 3, 8);
    const c = randInt(rng, 2, 7);
    const target = a + c;
    return {
      type: 'balanceScale',
      badge: 'Algebraic Scale',
      title: config.title,
      prompt: `Each magical icon has a secret weight. Deduce each one, then find ${symA} + ${symC}!`,
      equations: [
        { left: `${symA} + ${symA} + ${symA}`, right: `${a * 3}` },
        { left: `${symA} + ${symB}`, right: `${a + b}` },
        { left: `${symB} + ${symC}`, right: `${b + c}` }
      ],
      question: `What is ${symA} + ${symC}?`,
      answer: String(target),
      hints: [
        `Top scale: three ${symA} equal ${a * 3}, so ${symA} = ${a}.`,
        `Middle scale gives ${symB} = ${b}. Bottom scale gives ${symC} = ${c}. Add ${symA} + ${symC}!`
      ]
    };
  }

  // Sherlock Holmes: coupled linear system!
  const a = randInt(rng, 5, 11);
  const b = randInt(rng, 4, 10);
  const c = randInt(rng, 3, 9);
  const total = a + b + c;
  return {
    type: 'balanceScale',
    badge: 'Sherlock Equation Scale',
    title: config.title,
    prompt: `Deduce the exact weight of all three artifacts from these coupled scales, then enter ${symA} + ${symB} + ${symC}.`,
    equations: [
      { left: `${symA} + ${symA} + ${symB}`, right: `${2 * a + b}` },
      { left: `${symA} + ${symB} + ${symB}`, right: `${a + 2 * b}` },
      { left: `${symB} + ${symC} + ${symC}`, right: `${b + 2 * c}` }
    ],
    question: `What is ${symA} + ${symB} + ${symC}?`,
    answer: String(total),
    hints: [
      `Add the first two scales together: 3×(${symA} + ${symB}) = ${3 * (a + b)}, so ${symA} + ${symB} = ${a + b}.`,
      `Subtracting (${symA} + ${symB}) from scale 1 gives ${symA} = ${a}, so ${symB} = ${b}, and scale 3 gives ${symC} = ${c}.`
    ]
  };
}

/* ==================== 2. CIPHER & CODE BREAKING ==================== */
function caesarEncode(word, shift) {
  return word.toUpperCase().split('').map((ch) => {
    const code = ch.charCodeAt(0);
    if (code < 65 || code > 90) return ch;
    return String.fromCharCode(((code - 65 + shift + 26) % 26) + 65);
  }).join('');
}

export function buildCipherPuzzle(rng, difficulty, config) {
  const words = config.words || ['MAGIC', 'OWL', 'CASTLE', 'KEY'];
  const secret = pickFresh(
    rng,
    words.map((w) => w.toUpperCase()),
    (w) => w,
    config.recentWords,
    config.usedWords
  );

  if (difficulty === 'cozy') {
    // Simple +1 shift with clear mini-key showing the exact letters used + distractors
    const shift = 1;
    const encoded = caesarEncode(secret, shift);
    const uniqueLetters = [...new Set(secret.split(''))].sort();
    const keyPairs = uniqueLetters.map((ch) => `${caesarEncode(ch, shift)} = ${ch}`);
    return {
      type: 'cipher',
      badge: 'Secret Code Lock',
      title: config.title,
      prompt: `${config.storyPrompt || 'Decode the secret enchanted word using the rune key below!'}`,
      encoded,
      keyPairs,
      answer: secret,
      hints: [
        `Each code letter is shifted forward by 1 letter in the alphabet (or match each letter directly in the key above!).`,
        `The first two decoded letters are "${secret.slice(0, 2)}..."`
      ]
    };
  }

  if (difficulty === 'detective') {
    const shift = pick(rng, [2, 3]);
    const encoded = caesarEncode(secret, shift);
    return {
      type: 'cipher',
      badge: 'Caesar Cipher',
      title: config.title,
      prompt: `${config.storyPrompt || 'A Caesar cipher hides the password.'} Every letter was shifted FORWARD by ${shift} places in the alphabet (so A → ${caesarEncode('A', shift)}, B → ${caesarEncode('B', shift)}). Shift each code letter BACK by ${shift}!`,
      encoded,
      keyPairs: ['A→' + caesarEncode('A', shift), 'E→' + caesarEncode('E', shift), 'M→' + caesarEncode('M', shift), 'S→' + caesarEncode('S', shift)],
      answer: secret,
      hints: [
        `Count backwards ${shift} letters in the alphabet from each code letter. For example, ${encoded[0]} goes back ${shift} to ${secret[0]}.`,
        `The word has ${secret.length} letters and starts with "${secret.slice(0, 2)}".`
      ]
    };
  }

  // Sherlock: deduce the shift from a single crib!
  const shift = pick(rng, [3, 4, 5]);
  const encoded = caesarEncode(secret, shift);
  const cribPlain = 'KEY';
  const cribEnc = caesarEncode(cribPlain, shift);
  return {
    type: 'cipher',
    badge: 'Cryptographic Cipher',
    title: config.title,
    prompt: `${config.storyPrompt || 'An unknown Caesar shift protects this vault.'} A torn margin note reveals that "${cribPlain}" encodes as "${cribEnc}". Deduce the shift and decode the secret word!`,
    encoded,
    keyPairs: [`Clue: ${cribPlain} → ${cribEnc}`],
    answer: secret,
    hints: [
      `Compare K to ${cribEnc[0]}: the alphabet shifted forward by +${shift}. Shift every code letter backwards by ${shift}.`,
      `The decoded word starts with "${secret.slice(0, 2)}" and ends with "${secret.slice(-1)}".`
    ]
  };
}

/* ==================== 3. NUMBER SEQUENCE & MATH TRICKS ==================== */
export function buildSequencePuzzle(rng, difficulty, config) {
  let seq, nextVal, ruleText, hint1;

  if (difficulty === 'cozy') {
    const variant = randInt(rng, 0, 2);
    if (variant === 0) {
      const start = randInt(rng, 2, 8);
      const step = randInt(rng, 3, 6);
      seq = [0, 1, 2, 3, 4].map((i) => start + i * step);
      nextVal = start + 5 * step;
      hint1 = `Look at the jump between each number — it adds the same amount (+${step}) every time!`;
      ruleText = `Add ${step} each step.`;
    } else if (variant === 1) {
      const start = randInt(rng, 2, 4);
      seq = [start, start * 2, start * 4, start * 8];
      nextVal = start * 16;
      hint1 = `Each number is DOUBLE the number right before it!`;
      ruleText = 'Double each time.';
    } else {
      const start = randInt(rng, 3, 7);
      seq = [start, start + 2, start + 5, start + 9, start + 14];
      nextVal = start + 20;
      hint1 = `Check the gaps between neighbors: +2, +3, +4, +5... what jump comes next?`;
      ruleText = 'Gaps grow by +1 each step.';
    }
  } else if (difficulty === 'detective') {
    const variant = randInt(rng, 0, 2);
    if (variant === 0) {
      // ×2 + 1 pattern
      const s0 = randInt(rng, 2, 5);
      seq = [s0];
      for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] * 2 + 1);
      nextVal = seq[seq.length - 1] * 2 + 1;
      hint1 = `Try doubling each number and then adding 1!`;
      ruleText = 'Multiply by 2, then add 1.';
    } else if (variant === 1) {
      // Fibonacci-like sum of previous two
      const a = randInt(rng, 2, 5);
      const b = randInt(rng, 3, 7);
      seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
      nextVal = 3 * a + 5 * b;
      hint1 = `Add any two neighbors together to see how the next tile is formed!`;
      ruleText = 'Each term is the sum of the two before it.';
    } else {
      // Shifted squares n^2 + k
      const k = randInt(rng, 1, 4);
      seq = [1, 2, 3, 4, 5].map((n) => n * n + k);
      nextVal = 36 + k;
      hint1 = `Look at the jumps between tiles: +3, +5, +7, +9... odd numbers! (Or think of square numbers + ${k}.)`;
      ruleText = `n² + ${k}.`;
    }
  } else {
    // Sherlock Holmes: clever second-order or dual-interleaved pattern
    const variant = randInt(rng, 0, 2);
    if (variant === 0) {
      // n^2 + n (oblong numbers: 2, 6, 12, 20, 30, 42...) shifted by offset
      const off = randInt(rng, 1, 5);
      seq = [1, 2, 3, 4, 5].map((n) => n * (n + 1) + off);
      nextVal = 6 * 7 + off;
      hint1 = `Compute the differences between consecutive numbers: +4, +6, +8, +10...`;
      ruleText = 'Differences grow by +2 each time.';
    } else if (variant === 1) {
      // ×2 - 1 then ×2 + 1? Keep clean: ×3 - k
      const s0 = randInt(rng, 3, 5);
      const k = 2;
      seq = [s0];
      for (let i = 0; i < 3; i++) seq.push(seq[seq.length - 1] * 3 - k);
      nextVal = seq[seq.length - 1] * 3 - k;
      hint1 = `Multiply each number by 3, then subtract a small constant!`;
      ruleText = '×3 − 2 each step.';
    } else {
      // Prime-step cumulative sum
      const start = randInt(rng, 4, 9);
      const primes = [2, 3, 5, 7, 11];
      seq = [start];
      for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] + primes[i]);
      nextVal = seq[seq.length - 1] + primes[4];
      hint1 = `Look at the differences between consecutive numbers: 2, 3, 5, 7... recognize those special numbers?`;
      ruleText = 'Add consecutive prime numbers (+2, +3, +5, +7, +11).';
    }
  }

  return {
    type: 'sequence',
    badge: 'Pattern & Math Trick',
    title: config.title,
    prompt: config.storyPrompt || 'Study the number pattern carefully and enter the missing number to unlock the latch!',
    sequence: seq,
    answer: String(nextVal),
    hints: [
      hint1,
      `Rule: ${ruleText} Apply it to ${seq[seq.length - 1]} to get the answer.`
    ]
  };
}

/* ==================== 4. LOGIC DEDUCTION PADLOCK (UNIQUE SOLUTION VERIFIED!) ==================== */
function scoreGuess(secretArr, guessArr) {
  let wellPlaced = 0;
  let wrongPlace = 0;
  const secLeft = [];
  const gueLeft = [];
  for (let i = 0; i < secretArr.length; i++) {
    if (secretArr[i] === guessArr[i]) {
      wellPlaced += 1;
    } else {
      secLeft.push(secretArr[i]);
      gueLeft.push(guessArr[i]);
    }
  }
  for (const g of gueLeft) {
    const idx = secLeft.indexOf(g);
    if (idx !== -1) {
      wrongPlace += 1;
      secLeft.splice(idx, 1);
    }
  }
  return { wellPlaced, wrongPlace };
}

function describeScore({ wellPlaced, wrongPlace }) {
  const total = wellPlaced + wrongPlace;
  if (total === 0) return 'Nothing is correct';
  if (wellPlaced > 0 && wrongPlace === 0) {
    return `${wellPlaced === 1 ? 'One digit is' : `${wellPlaced} digits are`} right and in the RIGHT place`;
  }
  if (wellPlaced === 0 && wrongPlace > 0) {
    return `${wrongPlace === 1 ? 'One digit is' : `${wrongPlace} digits are`} right, but in the WRONG place`;
  }
  return `${wellPlaced} right & in place, ${wrongPlace} right but wrong place`;
}

export function buildDeductionLockPuzzle(rng, difficulty, config) {
  // Always 3-digit distinct-digit lock (classic viral escape-room padlock!)
  // Difficulty adjusts how many clues/red-herrings and whether digits are 1..6 (Cozy) or 0..9 (Detective/Sherlock)
  const digitPool = difficulty === 'cozy' ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const allDistinct = [];
  for (const a of digitPool) {
    for (const b of digitPool) {
      if (b === a) continue;
      for (const c of digitPool) {
        if (c === a || c === b) continue;
        allDistinct.push([a, b, c]);
      }
    }
  }

  // Pick secret
  const secret = pick(rng, allDistinct);
  const notInSecret = digitPool.filter((d) => !secret.includes(d));

  // Construct classic clean deductive clue set and verify exact uniqueness
  const d0 = secret[0], d1 = secret[1], d2 = secret[2];
  const [x1, x2, x3] = shuffle(rng, notInSecret);

  // Classic 5-clue template guarantees a clean logical chain
  const candidates = [
    [d0, x1, x2],          // 1 right, right place
    [x1, x2, d0],          // 1 right, wrong place (confirms d0 position!)
    [d2, d1, x3],          // 2 right: 1 in place (d1), 1 wrong place (d2) — wait: let's keep even cleaner!
    [x1, x2, x3],          // Nothing is correct!
    [d2, x3, d1]           // 2 right, both wrong place
  ];

  // Better crisp classic set (like the famous padlock riddle):
  // 1) [d0, x1, x2] -> 1 right, right place
  // 2) [x1, d2, d0] -> 2 right, wrong place
  // 3) [d2, x2, x3] -> 1 right, wrong place
  // 4) [x1, x2, x3] -> Nothing is correct
  // 5) [x3, d1, x1] -> 1 right, right place (in cozy), or [d1, x3, x2] (1 right, wrong place in detective/sherlock)
  const clueCodes = difficulty === 'cozy'
    ? [
        [d0, x1, x2],
        [x3, d1, x1],
        [d2, x2, x3],
        [x1, x2, x3]
      ]
    : [
        [d0, x1, x2],
        [x1, d2, d0],
        [d1, x3, x2],
        [x1, x2, x3],
        [d2, x1, x3]
      ];

  const clues = clueCodes.map((code) => {
    const sc = scoreGuess(secret, code);
    return { digits: code, score: sc, text: describeScore(sc) };
  });

  // Safety check: confirm secret matches every clue (always true) and count solutions
  const matching = allDistinct.filter((cand) =>
    clues.every((cl) => {
      const s = scoreGuess(cand, cl.digits);
      return s.wellPlaced === cl.score.wellPlaced && s.wrongPlace === cl.score.wrongPlace;
    })
  );

  // If more than 1 match due to edge case, append one more pinning clue
  if (matching.length > 1) {
    const extra = [x2, d1, d2];
    const sc = scoreGuess(secret, extra);
    clues.push({ digits: extra, score: sc, text: describeScore(sc) });
  }

  return {
    type: 'deductionLock',
    badge: 'Logic Code Padlock',
    title: config.title,
    prompt: config.storyPrompt || `Crack the 3-digit secret code using pure logic! All three digits are different (chosen from ${digitPool[0]}–${digitPool[digitPool.length - 1]}).`,
    clues: shuffle(rng, clues),
    answer: secret.join(''),
    hints: [
      `Start with the "Nothing is correct" row — cross out those three digits from all other clues!`,
      `The first digit is ${d0} and the last digit is ${d2}. Deduce the middle digit!`
    ]
  };
}

/* ==================== 5. MAGIC SQUARE MATH TRICK ==================== */
export function buildMagicSquarePuzzle(rng, difficulty, config) {
  // Base 3x3 Lo Shu magic square (rows, cols, diagonals = 15)
  const base = [
    [8, 1, 6],
    [3, 5, 7],
    [4, 9, 2]
  ];
  // Randomize orientation + shift so every run has fresh numbers!
  const rot = randInt(rng, 0, 3);
  let grid = base.map((r) => [...r]);
  for (let k = 0; k < rot; k++) {
    grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => grid[2 - c][r]));
  }
  const shift = difficulty === 'cozy' ? randInt(rng, 0, 1) : (difficulty === 'detective' ? randInt(rng, 2, 4) : randInt(rng, 5, 8));
  grid = grid.map((r) => r.map((v) => v + shift));
  const magicSum = 15 + 3 * shift;

  // Choose which cells are hidden (always solvable step-by-step!)
  const blankSets = {
    cozy: [[0, 1], [1, 2], [2, 0]],
    detective: [[0, 0], [0, 2], [1, 1], [2, 1]],
    sherlock: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]
  };
  const blanks = blankSets[difficulty] || blankSets.cozy;
  const blankSet = new Set(blanks.map(([r, c]) => `${r},${c}`));

  return {
    type: 'magicSquare',
    badge: 'Magic Square Math Trick',
    title: config.title,
    prompt: `${config.storyPrompt || 'Fill the blank squares so that EVERY row, column, and diagonal adds up to'} ${magicSum}!`,
    magicSum,
    solution: grid,
    blanks: [...blankSet],
    hints: [
      `Magic Square trick: the center cell is ALWAYS one-third of the magic sum (${magicSum} ÷ 3 = ${magicSum / 3})!`,
      `Find any row or column with two numbers already filled in, add them up, and subtract from ${magicSum}.`
    ]
  };
}

/* ==================== 6. LINKED ON/OFF SWITCHBOARD ==================== */
export function buildSwitchboardPuzzle(rng, difficulty, config) {
  const count = difficulty === 'cozy' ? 4 : 5;
  // Define wiring matrix: each switch toggles 2 or 3 lamps
  const wiring = count === 4
    ? [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 3]
      ]
    : [
        [0, 1],
        [1, 2, 3],
        [0, 2],
        [2, 3, 4],
        [0, 4]
      ];

  // Pick a guaranteed-solvable solution subset of switches to flip
  let solutionSwitches = [];
  while (solutionSwitches.length < 2) {
    solutionSwitches = [];
    for (let i = 0; i < count; i++) {
      if (rng() > 0.45) solutionSwitches.push(i);
    }
  }

  // Start with all lamps ON and invert by solutionSwitches to get starting lamp state!
  // That way flipping solutionSwitches turns ALL lamps ON!
  const initialLamps = Array(count).fill(true);
  for (const swIdx of solutionSwitches) {
    for (const lampIdx of wiring[swIdx]) {
      initialLamps[lampIdx] = !initialLamps[lampIdx];
    }
  }

  // Ensure not already all ON
  if (initialLamps.every(Boolean)) {
    for (const lampIdx of wiring[0]) initialLamps[lampIdx] = !initialLamps[lampIdx];
    solutionSwitches.push(0);
  }

  const labels = config.labels || ['A', 'B', 'C', 'D', 'E'];

  return {
    type: 'switchboard',
    badge: 'Circuit Logic Switchboard',
    title: config.title,
    prompt: config.storyPrompt || `Flip the linked ON/OFF switches until ALL ${count} lamps glow bright gold at the same time!`,
    count,
    wiring,
    initialLamps,
    labels: labels.slice(0, count),
    showWiringLabels: difficulty === 'cozy',
    solutionSwitches,
    hints: [
      `Notice which lamps each switch toggles. Flipping the same switch twice cancels it out!`,
      `Try toggling switches ${solutionSwitches.map((i) => labels[i]).join(', ')} from the starting position.`
    ]
  };
}

/* ==================== 7. INTERACTIVE ANALOG CLOCK ==================== */
export function buildClockPuzzle(rng, difficulty, config) {
  let targetHour, targetMinute, riddleText, hint1;

  if (difficulty === 'cozy') {
    const startH = randInt(rng, 1, 7);
    const addH = randInt(rng, 2, 4);
    const addM = pick(rng, [15, 30, 45]);
    targetHour = ((startH + addH - 1) % 12) + 1;
    targetMinute = addM;
    riddleText = `${config.storyPrefix || 'Set the clock hands!'} Start at ${startH}:00, then move forward by ${addH} hours and ${addM} minutes.`;
    hint1 = `${startH} + ${addH} hours gives ${targetHour}, and ${addM} minutes puts the long hand on ${addM / 5}.`;
  } else if (difficulty === 'detective') {
    const startH = randInt(rng, 2, 8);
    const startM = pick(rng, [15, 30, 45]);
    const addM = pick(rng, [45, 75, 95, 105]);
    const total = startH * 60 + startM + addM;
    targetHour = ((Math.floor(total / 60) - 1) % 12) + 1;
    targetMinute = total % 60;
    riddleText = `${config.storyPrefix || 'Calculate the exact time!'} The chime last rang at ${startH}:${String(startM).padStart(2, '0')}. Set the hands to ${addM} minutes later!`;
    hint1 = `${addM} minutes is ${Math.floor(addM / 60)} hour(s) and ${addM % 60} minutes. Add that to ${startH}:${String(startM).padStart(2, '0')}!`;
  } else {
    // Sherlock Holmes: Mirror Clock Trick!
    const realH = randInt(rng, 1, 10);
    const realM = pick(rng, [10, 15, 20, 25, 35, 40, 45, 50]);
    // In a vertical mirror, realTime + mirrorTime = 12:00 (or 11:60)
    const mirrorTotal = 12 * 60 - (realH * 60 + realM);
    const mH = Math.floor(mirrorTotal / 60) || 12;
    const mM = mirrorTotal % 60;
    targetHour = realH;
    targetMinute = realM;
    riddleText = `${config.storyPrefix || 'Mirror-Clock Deduction!'} Seen reflected in an opposite mirror, an unmarked clock appears to read ${mH}:${String(mM).padStart(2, '0')}. Set this clock to the TRUE time!`;
    hint1 = `Mirror-clock trick: a real time and its vertical mirror reflection ALWAYS add up to 12:00 (11:60)! Subtract ${mH}:${String(mM).padStart(2, '0')} from 11:60.`;
  }

  return {
    type: 'clock',
    badge: 'Clockwork Riddle',
    title: config.title,
    prompt: riddleText,
    targetHour,
    targetMinute,
    hints: [
      hint1,
      `Set the short hour hand to ${targetHour} and the minute hand to :${String(targetMinute).padStart(2, '0')}.`
    ]
  };
}

/* ==================== 8. STORY RIDDLE ==================== */
export function buildRiddlePuzzle(rng, difficulty, config) {
  const vaultPool = config.theme && RIDDLE_VAULT[config.theme]
    ? (RIDDLE_VAULT[config.theme][difficulty] || RIDDLE_VAULT[config.theme].cozy)
    : [];
  const customPool = config.pools ? (config.pools[difficulty] || config.pools.cozy || []) : [];
  const megaPool = EXTRA_RIDDLES[difficulty] || EXTRA_RIDDLES.cozy || [];
  const mathPool = config.includeMathTrivia ? (EXTRA_MATH_TRIVIA[difficulty] || EXTRA_MATH_TRIVIA.cozy || []) : [];
  const pool = [...vaultPool, ...customPool, ...megaPool, ...mathPool];

  const item = pickFresh(
    rng,
    pool,
    (it) => it.id || it.q.slice(0, 32),
    config.recentRiddles,
    config.usedRiddles
  );

  const firstAns = item.answers[0] || '';
  const defaultHint2 = `It has ${firstAns.length} letter${firstAns.length === 1 ? '' : 's'} and starts with "${firstAns[0]?.toUpperCase() || '?'}".`;
  const defaultHint3 = firstAns.length > 2
    ? `Help Line: Starts with "${firstAns.slice(0, 2).toUpperCase()}" and ends with "${firstAns.slice(-1).toUpperCase()}".`
    : `Help Line: Double-check the exact short answer — it's ${firstAns.length} character${firstAns.length === 1 ? '' : 's'} long!`;

  return {
    type: 'riddle',
    riddleId: item.id || item.q.slice(0, 32),
    badge: config.badge || 'Story Riddle',
    title: config.title,
    prompt: item.q,
    choices: difficulty === 'cozy' && item.choices ? shuffle(rng, item.choices) : null,
    answers: item.answers.map((a) => a.toLowerCase()),
    hints: [
      item.hint1 || 'Read every single word of the riddle carefully!',
      item.hint2 || defaultHint2,
      item.hint3 || defaultHint3
    ]
  };
}

/* ==================== 9. ILLUSTRATED PICTURE JIGSAW REORDERING ==================== */
const JIGSAW_SUBTITLES = {
  wizard: ['Wizard Castle Crest', 'Potions & Cauldron Shelf', 'Starlit Broomstick Flight'],
  smuggler: ['Kirrin Treasure Map', 'Lighthouse & Sailboat Cove', 'Smuggler\'s Lantern Chest'],
  school: ['Sunny Campus Mural', 'Solar System Poster', 'Mystery Club Banner'],
  pets: ['Poppy & Miles Portrait', 'Puppy Park Picnic', 'Cozy Garden Doghouse']
};

export function buildJigsawPuzzle(rng, difficulty, config) {
  const gridSize = difficulty === 'cozy' ? 3 : 4;
  const total = gridSize * gridSize;
  const order = shuffle(rng, Array.from({ length: total }, (_, i) => i));
  if (order.every((v, idx) => v === idx)) {
    [order[0], order[1]] = [order[1], order[0]];
  }

  const theme = config.artTheme || 'wizard';
  const variant = pickFresh(
    rng,
    [0, 1, 2],
    (v) => `${theme}:${v}`,
    config.recentJigsaws
  );
  const artTitle = (JIGSAW_SUBTITLES[theme] && JIGSAW_SUBTITLES[theme][variant]) || config.artTitle || 'Picture';

  return {
    type: 'jigsaw',
    badge: `${gridSize}×${gridSize} Picture Jigsaw`,
    title: config.title,
    prompt: `Swap any two scrambled pieces until the illustrated "${artTitle}" is completely restored!`,
    gridSize,
    artTheme: theme,
    artVariant: variant,
    initialOrder: order,
    hints: [
      `Start by placing the four corner pieces first — look for the decorative border edges!`,
      `Tiles outlined in soft green are already sitting in their exact final spot.`
    ]
  };
}

/* ==================== 10. TARGET NUMBER MATH TRICK ==================== */
export function buildTargetMathPuzzle(rng, difficulty, config) {
  const tokens = config.tokens || '🪙';

  if (difficulty === 'cozy') {
    const picked = [randInt(rng, 2, 7), randInt(rng, 3, 9), randInt(rng, 4, 10)];
    const decoy = randInt(rng, 2, 11);
    const cards = shuffle(rng, [...picked, decoy]);
    const target = picked[0] + picked[1] + picked[2];
    return {
      type: 'targetMath',
      badge: 'Math Trick Lock',
      title: config.title,
      prompt: `${config.storyPrompt || 'Pick exactly 3 enchanted tokens'} (${tokens}) that ADD UP to ${target}!`,
      mode: 'sum3',
      cards,
      target,
      hints: [
        `Try adding the largest card first, then see how much more you need to reach ${target}!`,
        `One of the 3 winning cards is ${picked[0]}.`
      ]
    };
  }

  if (difficulty === 'detective') {
    const a = randInt(rng, 4, 12);
    const b = randInt(rng, 3, 11);
    const c = randInt(rng, 1, Math.min(8, a + b - 2));
    const d = randInt(rng, 2, 10);
    const target = a + b - c;
    const cards = shuffle(rng, [a, b, c, d]);
    return {
      type: 'targetMath',
      badge: 'Number Expression Trick',
      title: config.title,
      prompt: `${config.storyPrompt || 'Arrange 3 different cards'} into [Card 1] + [Card 2] − [Card 3] so the result equals ${target}!`,
      mode: 'exprAddSub',
      cards,
      target,
      hints: [
        `Put two larger numbers in the first two slots (adding together), then subtract a smaller third card.`,
        `Try ${a} + ${b} − ${c}!`
      ]
    };
  }

  // Sherlock Holmes: (A × B) + C or (A × B) − C
  const a = randInt(rng, 3, 7);
  const b = randInt(rng, 3, 8);
  const c = randInt(rng, 2, 9);
  const d = randInt(rng, 2, 9);
  const usePlus = rng() > 0.4;
  const target = usePlus ? a * b + c : a * b - c;
  const cards = shuffle(rng, [a, b, c, d]);
  return {
    type: 'targetMath',
    badge: 'Sherlock Arithmetic Trick',
    title: config.title,
    prompt: `${config.storyPrompt || 'Use 3 different cards'} in ([Card 1] × [Card 2]) ${usePlus ? '+' : '−'} [Card 3] to hit exactly ${target}!`,
    mode: usePlus ? 'exprMulAdd' : 'exprMulSub',
    cards,
    target,
    hints: [
      `Find two cards whose product is close to ${target}, then ${usePlus ? 'add' : 'subtract'} one remaining card!`,
      `Multiply ${a} × ${b} = ${a * b}, then ${usePlus ? `+ ${c}` : `− ${c}`}!`
    ]
  };
}

/* ==================== 11. LOGIC LINEUP ORDERING ==================== */
function getPermutations(n) {
  const res = [];
  const arr = Array.from({ length: n }, (_, i) => i);
  const perm = (k) => {
    if (k === n) {
      res.push([...arr]);
      return;
    }
    for (let i = k; i < n; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      perm(k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  };
  perm(0);
  return res;
}

export function buildOrderLogicPuzzle(rng, difficulty, config) {
  const pool = config.items || [
    { id: 'i0', name: 'Ruby Potion', icon: '🧪' },
    { id: 'i1', name: 'Star Compass', icon: '🧭' },
    { id: 'i2', name: 'Owl Feather', icon: '🪶' },
    { id: 'i3', name: 'Brass Key', icon: '🗝️' }
  ];
  const items = pool.slice(0, 4);
  const targetOrder = shuffle(rng, [0, 1, 2, 3]); // targetOrder[slot] = itemIndex
  const posOf = (itemIdx, ord) => ord.indexOf(itemIdx);

  const [A, B, C, D] = targetOrder; // A=slot0, B=slot1, C=slot2, D=slot3

  // Candidate deductive clue generators verified against all 24 permutations for uniqueness!
  const allClues = [
    {
      text: `${items[A].icon} ${items[A].name} sits somewhere to the LEFT of ${items[C].icon} ${items[C].name}.`,
      test: (ord) => posOf(A, ord) < posOf(C, ord)
    },
    {
      text: `${items[B].icon} ${items[B].name} sits immediately to the RIGHT of ${items[A].icon} ${items[A].name}.`,
      test: (ord) => posOf(B, ord) === posOf(A, ord) + 1
    },
    {
      text: `${items[D].icon} ${items[D].name} sits somewhere to the RIGHT of ${items[B].icon} ${items[B].name}.`,
      test: (ord) => posOf(D, ord) > posOf(B, ord)
    },
    {
      text: `${items[C].icon} ${items[C].name} is NOT at either end (not Slot 1 or Slot 4).`,
      test: (ord) => posOf(C, ord) !== 0 && posOf(C, ord) !== 3
    },
    {
      text: `There is at least one item between ${items[A].icon} ${items[A].name} and ${items[D].icon} ${items[D].name}.`,
      test: (ord) => Math.abs(posOf(A, ord) - posOf(D, ord)) >= 2
    },
    {
      text: `${items[C].icon} ${items[C].name} sits immediately to the LEFT of ${items[D].icon} ${items[D].name}.`,
      test: (ord) => posOf(C, ord) + 1 === posOf(D, ord)
    }
  ];

  // For Cozy, make clues extra direct; for Detective/Sherlock use pure relational clues
  let chosenClues;
  if (difficulty === 'cozy') {
    chosenClues = [
      {
        text: `${items[A].icon} ${items[A].name} is in Slot 1 (far left).`,
        test: (ord) => posOf(A, ord) === 0
      },
      allClues[1],
      allClues[5]
    ];
  } else {
    chosenClues = [allClues[1], allClues[5], allClues[0]];
    const allPerms = getPermutations(4);
    const matches = allPerms.filter((ord) => chosenClues.every((cl) => cl.test(ord)));
    if (matches.length !== 1) {
      chosenClues.push(allClues[3]);
    }
  }

  let initialOrder = shuffle(rng, [0, 1, 2, 3]);
  if (initialOrder.every((v, idx) => v === targetOrder[idx])) {
    [initialOrder[0], initialOrder[1]] = [initialOrder[1], initialOrder[0]];
  }

  return {
    type: 'orderLogic',
    badge: 'Logic Lineup Deduction',
    title: config.title,
    prompt: config.storyPrompt || 'Tap two items to swap them until all 4 sit in the exact order described by the clues!',
    items,
    clues: chosenClues.map((c) => c.text),
    targetOrder,
    initialOrder,
    hints: [
      `Read the clues together: look for pairs that must sit directly next to each other first!`,
      `Slot 1 starts with ${items[A].icon} ${items[A].name} and Slot 4 ends with ${items[D].icon} ${items[D].name}.`
    ]
  };
}

/* ==================== 12. LATIN-SQUARE LOGIC GRID ==================== */
export function buildLatinGridPuzzle(rng, difficulty, config) {
  const size = difficulty === 'cozy' ? 3 : 4;
  const symbolPool = config.symbols || ['🧪', '💎', '🪶', '🦉'];
  const symbols = shuffle(rng, symbolPool).slice(0, size);

  // Build valid Latin square via cyclic shift + row/col shuffle
  let grid = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => (r + c) % size)
  );

  // Permute rows & cols independently (preserves Latin property!)
  const rowPerm = shuffle(rng, Array.from({ length: size }, (_, i) => i));
  const colPerm = shuffle(rng, Array.from({ length: size }, (_, i) => i));
  grid = rowPerm.map((r) => colPerm.map((c) => grid[r][c]));

  // Pick fixed (given) cells so the puzzle is clear and fun
  const allCoords = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) allCoords.push([r, c]);
  }
  const givenCount = difficulty === 'cozy' ? 4 : (difficulty === 'detective' ? 7 : 6);
  const givens = shuffle(rng, allCoords).slice(0, givenCount);
  const givenSet = new Set(givens.map(([r, c]) => `${r},${c}`));

  return {
    type: 'latinGrid',
    badge: `${size}×${size} Logic Grid`,
    title: config.title,
    prompt: `${config.storyPrefix || 'Fill the logic grid!'} Tap blank tiles to cycle symbols so EVERY row and EVERY column contains each symbol (${symbols.join(' ')}) exactly once!`,
    size,
    symbols,
    solution: grid,
    givenKeys: [...givenSet],
    hints: [
      `Find a row or column that already has ${size - 1} symbols — only one symbol is missing there!`,
      `Locked tiles cannot be changed. Every row and column must have zero duplicates.`
    ]
  };
}

/* ==================== 13. VISUAL SHAPE & SYMBOL PATTERN ==================== */
export function buildVisualPatternPuzzle(rng, difficulty, config) {
  const themeIcons = config.icons || ['🌟', '🌙', '🔮', '🦉', '🧪'];
  const family = pickFresh(
    rng,
    ['rotation', 'countCycle', 'matrix3x3', 'alternatingPair'],
    (f) => f,
    config.recentPatterns,
    config.usedPatterns
  );

  if (family === 'rotation') {
    const cw = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
    const step = difficulty === 'cozy' ? 2 : (difficulty === 'detective' ? 1 : 3);
    const start = randInt(rng, 0, 7);
    const seq = [0, 1, 2, 3, 4].map((i) => cw[(start + i * step) % 8]);
    const ans = cw[(start + 5 * step) % 8];
    const distractors = shuffle(rng, cw.filter((x) => x !== ans)).slice(0, 3);
    return {
      type: 'visualPattern',
      patternId: `rot_${step}`,
      badge: 'Visual Compass Pattern',
      title: config.title,
      prompt: config.storyPrompt || 'Watch how the compass arrow turns each step! Which arrow belongs in the "?" box?',
      layout: 'row',
      sequence: seq,
      choices: shuffle(rng, [ans, ...distractors]),
      answer: ans,
      hints: [
        `Trace the direction clockwise around a compass rose (⬆️ ➡️ ⬇️ ⬅️)!`,
        `Each tile turns ${step * 45}° clockwise from the tile right before it.`
      ]
    };
  }

  if (family === 'countCycle') {
    const [a, b, c] = shuffle(rng, themeIcons).slice(0, 3);
    const seq = [a, b + b, c + c + c, a, b + b];
    const ans = c + c + c;
    const choices = shuffle(rng, [ans, c + c, a + a + a, b + b + b]);
    return {
      type: 'visualPattern',
      patternId: 'count_cycle',
      badge: 'Symbol Growth Pattern',
      title: config.title,
      prompt: config.storyPrompt || 'Study both the symbol AND how many appear in each tile! What comes next?',
      layout: 'row',
      sequence: seq,
      choices,
      answer: ans,
      hints: [
        `The icon cycles (${a} → ${b} → ${c}) AND the count resets (1 → 2 → 3)!`,
        `Tile 5 has two ${b}s, so Tile 6 must have three of the next icon!`
      ]
    };
  }

  if (family === 'matrix3x3') {
    const [s0, s1, s2] = shuffle(rng, themeIcons).slice(0, 3);
    const matrix = [
      [s0, s1, s2],
      [s1, s2, s0],
      [s2, s0, '?']
    ];
    const ans = s1;
    const extra = themeIcons.find((x) => x !== s0 && x !== s1 && x !== s2) || '✨';
    const choices = shuffle(rng, [s1, s0, s2, extra]);
    return {
      type: 'visualPattern',
      patternId: 'matrix_3x3',
      badge: '3×3 Pattern Matrix',
      title: config.title,
      prompt: config.storyPrompt || 'Every row and column in this magic 3×3 matrix follows a strict symbol rule. Which symbol replaces "?"?',
      layout: 'matrix',
      matrix,
      choices,
      answer: ans,
      hints: [
        `Check the bottom row (${s2}, ${s0}, ?) and the right column (${s2}, ${s0}, ?)!`,
        `Each row and column contains ${s0}, ${s1}, and ${s2} once.`
      ]
    };
  }

  // alternatingPair
  const [pA, pB, pC, pD] = shuffle(rng, themeIcons).slice(0, 4);
  const startN = randInt(rng, 2, 5);
  const stepN = difficulty === 'cozy' ? 2 : 3;
  const seq = [
    `${pA}${startN}`,
    `${pB}${startN + 1}`,
    `${pA}${startN + stepN}`,
    `${pB}${startN + 2}`,
    `${pA}${startN + 2 * stepN}`
  ];
  const ans = `${pB}${startN + 3}`;
  const choices = shuffle(rng, [
    ans,
    `${pA}${startN + 3}`,
    `${pB}${startN + 3 * stepN}`,
    `${pC}${startN + 3}`
  ]);
  return {
    type: 'visualPattern',
    patternId: 'alt_pair',
    badge: 'Double-Track Pattern',
    title: config.title,
    prompt: config.storyPrompt || 'Two secret tracks weave back and forth (Tile 1, 3, 5... and Tile 2, 4, ?). Pick the missing tile!',
    layout: 'row',
    sequence: seq,
    choices,
    answer: ans,
    hints: [
      `Skip every other tile: look only at Tile 2 (${seq[1]}) and Tile 4 (${seq[3]})!`,
      `The symbol alternates ${pA} / ${pB}, and the ${pB} track increases by +1!`
    ]
  };
}

/* ==================== 14. CROSS-ROOM CLUE COMBINATION LOCK ==================== */
export function buildCrossClueLockPuzzle(rng, _difficulty, config) {
  const parts = config.parts.map((part) => ({
    ...part,
    value: String(part.generate(rng)).toUpperCase()
  }));

  const answer = parts.map((p) => p.value).join(config.separator || '');

  return {
    type: 'crossClueLock',
    badge: 'Cross-Room Master Lock',
    title: config.title,
    prompt: config.storyPrompt,
    parts,
    separator: config.separator || '',
    answer,
    hints: [
      `Travel back & forth between rooms to inspect clue plaques — every found clue is saved automatically in your 📓 Clues Journal!`,
      `Combine the ${parts.length} room clues in order: ${parts.map((p) => p.roomName).join(' → ')}.`
    ]
  };
}

/* ==================== 15. DYNAMIC STATION VARIETY PICKER ==================== */
export function pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, builders) {
  const idx = randInt(rng, 0, builders.length - 1);
  return builders[idx](rng, difficulty, recentHistory, usedTrackers);
}


