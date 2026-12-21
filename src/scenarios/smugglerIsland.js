/**
 * Scenario 2: Smuggler's Island Castle (Famous Five characters)
 * 4 connected rooms · 10 varied puzzles & tricks + treats, liftables, timed tide lever, and Timmy trade.
 */

import {
  createRng,
  buildDeductionLockPuzzle,
  buildRiddlePuzzle,
  buildTargetMathPuzzle,
  buildSequencePuzzle,
  buildOrderLogicPuzzle,
  buildCipherPuzzle,
  buildLatinGridPuzzle,
  buildClockPuzzle,
  buildBalanceScalePuzzle,
  buildJigsawPuzzle,
  buildVisualPatternPuzzle,
  buildCrossClueLockPuzzle,
  pickDynamicPuzzle
} from '../puzzles/generator.js';

export function createSmugglerScenario(difficulty, seed, _customFriends = null, recentHistory = null) {
  const rng = createRng(seed ^ 0x93f2a1);
  const usedTrackers = { riddles: new Set(), words: new Set(), patterns: new Set() };

  const p_master_seal = buildCrossClueLockPuzzle(rng, difficulty, {
    title: "Smugglers' Three-Chamber Master Lock",
    storyPrompt: 'Combine the 3 harbor codes gathered from Kirrin Courtyard (Room 1), Watchtower Study (Room 2), and Smugglers\' Tunnel (Room 3)!',
    separator: '-',
    parts: [
      {
        flag: 'smug_clue_courtyard',
        roomName: 'Kirrin Courtyard',
        label: 'Iron Map Coffer',
        generate: (r) => ['COVE', 'TIDE', 'REEF', 'GALE'][Math.floor(r() * 4)]
      },
      {
        flag: 'smug_clue_tower',
        roomName: 'Watchtower Study',
        label: 'Spyglass Harbor Log',
        generate: (r) => Math.floor(r() * 8) + 2
      },
      {
        flag: 'smug_clue_tunnel',
        roomName: "Smugglers' Tunnel",
        label: 'Tide-Carved Wall Code',
        generate: (r) => ['N7', 'E4', 'S9', 'W3'][Math.floor(r() * 4)]
      }
    ]
  });

  const puzzles = {
    // Room 1: Kirrin Castle Courtyard (3 puzzles + backtracked Iron Map Coffer)
    p_deduction: buildDeductionLockPuzzle(rng, difficulty, {
      title: 'Watchtower Brass Padlock',
      storyPrompt: 'The Watchtower iron door has a 3-digit smuggler padlock. Use pure deduction on the scratched clues to find the exact code!'
    }),
    p_riddle_1: buildRiddlePuzzle(rng, difficulty, {
      title: "Anne's Coastal Notebook Riddle",
      theme: 'smuggler',
      recentRiddles: recentHistory?.riddles,
      usedRiddles: usedTrackers.riddles,
      pools: {
        cozy: [
          {
            q: 'I have a tiny spinning needle that always points North, helping boats find their way home across the waves. What am I?',
            choices: ['Compass', 'Anchor', 'Lantern', 'Bucket'],
            answers: ['compass'],
            hint1: 'George dropped hers right under the folded boat sail!'
          },
          {
            q: 'I shine out from a tall coastal tower at night to warn ships away from hidden rocks. What am I?',
            choices: ['Lighthouse', 'Spyglass', 'Barrel', 'Seagull'],
            answers: ['lighthouse', 'beacon'],
            hint1: 'It has "light" and "house" in its name!'
          }
        ],
        detective: [
          {
            q: 'I rise and fall twice each day beneath Kirrin Castle without ever climbing a staircase, pulled silently by the moon. What am I?',
            answers: ['tide', 'tides', 'ocean', 'sea'],
            hint1: 'Wait for me to go low before sailing into Kirrin Cove!'
          },
          {
            q: 'I have no legs, yet I can race across the cove; I roar against the cliffs, yet I have no throat. What am I?',
            answers: ['wave', 'waves', 'sea', 'ocean'],
            hint1: 'Surfers and rowboats ride right on top of me!'
          }
        ],
        sherlock: [
          {
            q: 'A captain\'s boat ladder has 6 rungs, each 1 foot apart, with the bottom rung touching the sea at low tide. If the tide rises by 3 feet, how many rungs are underwater now?',
            answers: ['1', 'one'],
            hint1: 'Think carefully! What happens to a floating BOAT when the water rises 3 feet?',
            hint2: 'The boat rises WITH the tide — so the bottom rung still just touches the water!'
          },
          {
            q: 'Feed me air and I grow round and swift across the sea; take my wind away and I droop down quietly on the deck. What am I?',
            answers: ['sail', 'sails'],
            hint1: 'Boats catch the ocean breeze using me!'
          }
        ]
      }
    }),
    p_math_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildTargetMathPuzzle(r, d, {
        title: 'Spyglass Crate Coin Trick',
        storyPrompt: 'Balance the brass pirate tokens inside the spyglass crate to hit the exact weight!',
        tokens: '🪙'
      }),
      (r, d, rec, used) => buildVisualPatternPuzzle(r, d, {
        title: 'Harbor Signal Compass Pattern',
        storyPrompt: 'George spotted a carved compass sequence on the stone crate! Pick the missing direction/symbol.',
        icons: ['🧭', '⚓', '⛵', '🪙', '🐚'],
        recentPatterns: rec?.patterns,
        usedPatterns: used.patterns
      })
    ]),

    // Room 2: Watchtower Study (2 puzzles + Oak Barrels plate trick + Harbor Log)
    p_sequence: buildSequencePuzzle(rng, difficulty, {
      title: "Captain's Tide Log Chest",
      storyPrompt: 'Julian spotted a clever number trick carved onto the Captain\'s chest. Find the next number in the sequence!'
    }),
    p_order_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildOrderLogicPuzzle(r, d, {
        title: 'Nautical Signal Flags',
        storyPrompt: 'Sort the four harbor signal items on Julian\'s chart desk left-to-right (Slots 1–4) using the captain\'s clues!',
        items: [
          { id: 's0', name: 'Red Pennant', icon: '🚩' },
          { id: 's1', name: 'Spyglass', icon: '🔭' },
          { id: 's2', name: 'Sea Anchor', icon: '⚓' },
          { id: 's3', name: 'Ship Bell', icon: '🔔' }
        ]
      }),
      (r, d, rec, used) => buildVisualPatternPuzzle(r, d, {
        title: 'Signal Lantern Grid Pattern',
        storyPrompt: 'Crack the harbor signal grid painted on Julian\'s table! Pick the missing tile.',
        icons: ['🚩', '🔭', '⚓', '🔔', '🧭'],
        recentPatterns: rec?.patterns,
        usedPatterns: used.patterns
      })
    ]),

    // Room 3: Smugglers' Tunnel (2 puzzles + Timmy Biscuit Trade + Driftwood Key + Timed Tide Lever)
    p_cipher: buildCipherPuzzle(rng, difficulty, {
      title: "Smuggler's Code Wheel",
      storyPrompt: 'A faded parchment in the tunnel hides the tide-gate password behind a secret letter shift!',
      words: ['KIRRIN', 'ISLAND', 'HARBOR', 'ANCHOR', 'BEACON', 'COMPASS', 'TREASURE', 'SPYGLASS'],
      recentWords: recentHistory?.words,
      usedWords: usedTrackers.words
    }),
    p_latin_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildLatinGridPuzzle(r, d, {
        title: 'Tunnel Lantern Logic Rack',
        storyPrompt: 'Arrange the smugglers\' tunnel gear so every row and column has each symbol once!',
        symbols: ['🏮', '🧭', '🗝️', '⚓']
      }),
      (r, d, rec, used) => buildRiddlePuzzle(r, d, {
        title: 'Sea-Cave Echo Riddle',
        theme: 'smuggler',
        recentRiddles: rec?.riddles,
        usedRiddles: used.riddles
      })
    ]),

    // Room 4: Tide-Lock Treasure Vault (4 puzzles incl. Master Seal -> Harbor Exit)
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: 'High-Tide Harbor Clock',
      storyPrefix: 'Match the harbor clock to the exact high-tide minute!'
    }),
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Treasure Gold Balance Scale',
      symbols: ['👑', '💎', '🐚'],
      names: ['Gold Crown', 'Sapphire Gem', 'Sea Shell']
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Torn Kirrin Treasure Map',
      artTitle: 'Kirrin Island Treasure Map',
      artTheme: 'smuggler',
      recentJigsaws: recentHistory?.jigsaws,
      storyPrompt: 'Swap the torn map squares until the entire Kirrin Island treasure map is restored!'
    }),
    p_master_seal
  };

  const rooms = [
    {
      id: 'courtyard',
      name: 'Kirrin Castle Courtyard',
      spawn: { col: 3, row: 5 },
      isOutdoor: true,
      layout: [
        '##############',
        '#............#',
        '#..##....##..#',
        '#............#',
        '#............#',
        '#............#',
        '#..##....##..#',
        '#............#',
        '##############'
      ],
      doors: [
        {
          id: 'court_to_tower',
          col: 13,
          row: 4,
          label: 'Watchtower',
          fp: { x: 87, y: 45 },
          toRoom: 'watchtower',
          toCol: 1,
          toRow: 4,
          lock: {
            allPuzzles: ['p_deduction', 'p_riddle_1', 'p_math_1'],
            hintText: 'Locked! Solve Anne\'s Riddle, the Spyglass Coin Trick, and the Watchtower Brass Padlock!'
          }
        }
      ],
      liftables: [
        {
          id: 'canvas_sail',
          col: 5,
          row: 6,
          fp: { x: 56, y: 80 },
          name: 'Folded Boat Sail',
          icon: '⛵',
          hiddenItem: {
            id: 'compass',
            name: 'Brass Compass',
            icon: '🧭',
            desc: "George's favorite brass pocket compass!"
          }
        }
      ],
      objects: [
        {
          id: 'obj_spyglass_math',
          col: 2,
          row: 6,
          fp: { x: 17, y: 72 },
          name: 'Spyglass Crate Trick',
          icon: '🪙',
          puzzleId: 'p_math_1',
          alwaysLabel: true,
          rewardToast: 'Coin weights balanced inside the spyglass crate!'
        },
        {
          id: 'obj_anne_riddle',
          col: 2,
          row: 3,
          fp: { x: 16, y: 48 },
          name: "Anne's Coastal Riddle",
          icon: '📓',
          puzzleId: 'p_riddle_1',
          alwaysLabel: true,
          rewardToast: 'Coastal riddle solved!'
        },
        {
          id: 'obj_padlock_gate',
          col: 11,
          row: 3,
          fp: { x: 86, y: 62 },
          name: 'Watchtower Padlock',
          icon: '🔐',
          puzzleId: 'p_deduction',
          alwaysLabel: true,
          rewardToast: 'Click! The 3-digit brass padlock springs open!'
        },
        {
          id: 'obj_courtyard_coffer',
          col: 11,
          row: 6,
          fp: { x: 69, y: 74 },
          name: 'Iron Map Coffer',
          icon: '🧰',
          requiresItem: 'coffer_key',
          missingItemMessage: 'Padlocked with sea brass! Explore further into Smugglers\' Tunnel to find the Rusted Coffer Key, then travel back here.',
          unlockMessage: 'CRACK! The Rusted Coffer Key unlocks the Iron Map Coffer!',
          rewardItem: {
            id: 'kirrin_sigil',
            name: 'Golden Kirrin Medallion',
            icon: '🪙',
            desc: 'Needed for the Master Harbor Seal in Room 4!'
          },
          clue: {
            flag: 'smug_clue_courtyard',
            title: 'Iron Map Coffer Code (Clue 1)',
            text: `Inside sits the 🪙 Golden Kirrin Medallion! Stamped inside the lid is Courtyard Clue 1: "${p_master_seal.parts[0].value}".`
          }
        }
      ],
      npcs: [
        {
          id: 'george',
          name: 'George',
          role: 'Captain of Kirrin Island',
          portraitId: 'george',
          col: 6,
          row: 2,
          fp: { x: 34, y: 60 },
          pitch: 440,
          trade: {
            wantsItemId: 'compass',
            wantsLabel: '🧭 Brass Compass',
            rewardItem: {
              id: 'ginger_biscuit',
              name: 'Ginger Biscuit',
              icon: '🍪',
              desc: "Timmy's absolute favorite crunchy treat!"
            },
            thanksText: 'My Brass Compass! You found it under the sail! Here — take this crunchy Ginger Biscuit from my pocket. Timmy is down in the Smugglers\' Tunnel and will trade his brass winder for it!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Keep that Ginger Biscuit safe for Timmy! Once all 3 Courtyard mysteries are solved, head right into the Watchtower!'
              };
            }
            if (canTrade) {
              return {
                text: 'Hey — you found my Brass Compass! Swap it for a crunchy Ginger Biscuit for Timmy?'
              };
            }
            return {
              text: 'Welcome to Kirrin Island! Look under that Folded Boat Sail for my Brass Compass, and solve all 3 Courtyard puzzles (Spyglass Crate, Anne\'s Riddle & the Brass Padlock) to open the Watchtower!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_george')) return 'Lift the Folded Boat Sail (⛵) in the foreground to find my Brass Compass!';
            if (!s.solvedPuzzles.has('p_math_1')) return 'Try the Spyglass Crate Coin Trick (🪙) on the lower left!';
            if (!s.solvedPuzzles.has('p_riddle_1')) return 'Solve Anne\'s Coastal Riddle (📓) on the left!';
            if (!s.solvedPuzzles.has('p_deduction')) return 'Crack the 3-digit Watchtower Padlock (🔐) on the right door!';
            return 'Enter the Watchtower door on the right!';
          }
        },
        {
          id: 'anne',
          name: 'Anne',
          role: 'Clever Organizer',
          portraitId: 'anne',
          col: 2,
          row: 2,
          fp: { x: 48, y: 46 },
          pitch: 540,
          getDialogue: () => ({
            text: 'I packed ginger beer, sandwiches, and kept our clue list tidy! Remember: in every padlock riddle, start with the row that says "Nothing is correct" to cross out wrong digits right away!'
          }),
          getHint: () => 'Check every puzzle on the courtyard stones and lift the folded boat sail!'
        }
      ]
    },
    {
      id: 'watchtower',
      name: 'Watchtower Study',
      spawn: { col: 2, row: 4 },
      rug: { col: 5, row: 3, w: 4, h: 3 },
      layout: [
        '##############',
        '#............#',
        '#............#',
        '#....#..#....#',
        '#............#',
        '#............#',
        '#............#',
        '#............#',
        '##############'
      ],
      plates: [
        { id: 'plate_b1', col: 5, row: 6, icon: '⚓' },
        { id: 'plate_b2', col: 8, row: 6, icon: '⚓' }
      ],
      platesFlag: 'smuggler_barrels_set',
      platesStationName: 'Align Oak Barrels',
      platesFp: { x: 16, y: 74 },
      platesPrompt: 'Slide both heavy Oak Barrels (🛢️) onto the two Anchor Floor Plates (⚓) to unlatch the secret tunnel!',
      platesRewardToast: 'RUMBLE! Both smuggler barrels lock down!',
      blocks: [
        { id: 'barrel_1', name: 'Oak Barrel', icon: '🛢️', style: 'barrel', col: 4, row: 2 },
        { id: 'barrel_2', name: 'Oak Barrel', icon: '🛢️', style: 'barrel', col: 9, row: 2 }
      ],
      doors: [
        {
          id: 'tower_to_court',
          col: 0,
          row: 4,
          label: '← Courtyard',
          fp: { x: 10, y: 44 },
          toRoom: 'courtyard',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'tower_to_tunnel',
          col: 7,
          row: 8,
          label: 'Smugglers Tunnel',
          fp: { x: 61, y: 48 },
          toRoom: 'tunnel',
          toCol: 7,
          toRow: 1,
          lock: {
            flag: 'smuggler_barrels_set',
            allPuzzles: ['p_sequence', 'p_order_1'],
            hintText: 'Trapdoor shut! Align both Oak Barrels onto the anchor plates AND solve the Nautical Flags & Tide Chest!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_flag_order',
          col: 3,
          row: 4,
          fp: { x: 30, y: 62 },
          name: 'Nautical Chart Desk',
          icon: '🚩',
          puzzleId: 'p_order_1',
          alwaysLabel: true,
          rewardToast: 'Signal flags sorted cleanly!'
        },
        {
          id: 'obj_tide_chest',
          col: 11,
          row: 4,
          fp: { x: 84, y: 72 },
          name: "Captain's Tide Chest",
          icon: '🧰',
          puzzleId: 'p_sequence',
          alwaysLabel: true,
          rewardToast: 'The tide chest pops open!'
        },
        {
          id: 'obj_tower_log',
          col: 11,
          row: 2,
          fp: { x: 84, y: 38 },
          name: 'Harbor Spyglass Logbook',
          icon: '📒',
          clue: {
            flag: 'smug_clue_tower',
            title: 'Watchtower Logbook (Clue 2)',
            text: `Julian underlined Harbor Log Clue 2 for the Master Sea Lock: "${p_master_seal.parts[1].value}".`
          }
        }
      ],
      npcs: [
        {
          id: 'julian',
          name: 'Julian',
          role: 'Steady Leader',
          portraitId: 'julian',
          col: 2,
          row: 2,
          fp: { x: 45, y: 62 },
          pitch: 330,
          getDialogue: (s) => {
            if (s.flags.has('smuggler_barrels_set') && s.solvedPuzzles.has('p_sequence') && s.solvedPuzzles.has('p_order_1')) {
              return {
                text: 'Grand teamwork! Step through the wooden archway into the Smugglers\' Tunnel — Dick and Timmy went ahead with lanterns!'
              };
            }
            return {
              text: 'Good to see you! Solve the Nautical Chart Desk (🚩), crack the Captain\'s Tide Chest (🧰), and align both Oak Barrels (🛢️) onto the Anchor Plates to open the tunnel!'
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_order_1')) return 'Check the Nautical Chart Desk (🚩) on the left for a logic lineup!';
            if (!s.solvedPuzzles.has('p_sequence')) return 'Crack the Captain\'s Tide Chest (🧰) on the right for a number pattern trick!';
            if (!s.flags.has('smuggler_barrels_set')) return 'Align both Oak Barrels (🛢️) onto the Anchor Floor Plates!';
            return 'Head through the center doorway into the Smugglers\' Tunnel!';
          }
        }
      ]
    },
    {
      id: 'tunnel',
      name: "Smugglers' Tunnel",
      spawn: { col: 7, row: 2 },
      layout: [
        '##############',
        '#............#',
        '#..##....##..#',
        '#............#',
        '#............#',
        '#..##....##..#',
        '#............#',
        '#............#',
        '##############'
      ],
      switches: [
        {
          id: 'sw_harbor_gate',
          col: 10,
          row: 6,
          fp: { x: 85, y: 50 },
          name: 'Timed Tide Lever',
          timed: true,
          message: 'Splash! The iron Tide-Lock grate lifts — enter the Vault arch before it drops!'
        }
      ],
      liftables: [
        {
          id: 'tunnel_driftwood',
          col: 11,
          row: 6,
          fp: { x: 88, y: 74 },
          name: 'Loose Tunnel Driftwood',
          icon: '🪵',
          hiddenItem: {
            id: 'coffer_key',
            name: 'Rusted Coffer Key',
            icon: '🗝️',
            desc: 'Travel BACK to Kirrin Courtyard to unlock the Iron Map Coffer!'
          },
          clue: {
            flag: 'smug_clue_tunnel',
            title: 'Tunnel Wall Carving (Clue 3)',
            text: `Behind the driftwood lies the 🗝️ Rusted Coffer Key (for the Courtyard Coffer back in Room 1) plus Tunnel Clue 3: "${p_master_seal.parts[2].value}".`
          }
        }
      ],
      doors: [
        {
          id: 'tunnel_to_tower',
          col: 7,
          row: 0,
          label: '← Watchtower',
          fp: { x: 14, y: 84 },
          toRoom: 'watchtower',
          toCol: 7,
          toRow: 7
        },
        {
          id: 'tunnel_to_vault',
          col: 13,
          row: 4,
          label: 'Tide-Lock Vault',
          fp: { x: 50, y: 48 },
          toRoom: 'vault',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_harbor_gate',
            allPuzzles: ['p_cipher', 'p_latin_1'],
            hintText: 'Rusty sea-gate! Solve the Code Wheel & Lantern Rack first, then pull the Timed Tide Lever!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_smuggler_cipher',
          col: 2,
          row: 4,
          fp: { x: 15, y: 58 },
          name: 'Smuggler Code Wheel',
          icon: '📜',
          puzzleId: 'p_cipher',
          alwaysLabel: true,
          rewardToast: 'Secret smuggler password decoded!'
        },
        {
          id: 'obj_tunnel_grid',
          col: 2,
          row: 6,
          fp: { x: 28, y: 74 },
          name: 'Lantern Logic Rack',
          icon: '🏮',
          puzzleId: 'p_latin_1',
          alwaysLabel: true,
          rewardToast: 'Tunnel lanterns organized with zero repeats!'
        }
      ],
      npcs: [
        {
          id: 'timmy',
          name: 'Timmy',
          role: 'Loyal & Clever Dog',
          portraitId: 'timmy',
          voice: 'dog_low',
          col: 5,
          row: 6,
          fp: { x: 42, y: 72 },
          trade: {
            wantsItemId: 'ginger_biscuit',
            wantsLabel: '🍪 Ginger Biscuit',
            rewardItem: {
              id: 'clock_key',
              name: 'Harbor Clock Winder',
              icon: '🗝️',
              desc: 'Winds up the High-Tide Harbor Clock in the Vault.'
            },
            thanksText: 'WOOF! WOOF! *Cronch!* Timmy wags his tail furiously and drops a shiny Harbor Clock Winder right at your feet!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) return { text: 'Woof! *Happy tail wags!* Timmy points eagerly toward the Tide-Lock Vault!' };
            if (canTrade) return { text: 'Woof! Arf! Timmy smells a Ginger Biscuit in your satchel and holds up a shiny brass Clock Winder!' };
            return { text: 'Woof! Timmy is guarding a shiny Harbor Clock Winder. Maybe George in the Courtyard has a Ginger Biscuit for him!' };
          },
          getHint: () => 'Woof! (Find George\'s Compass under the Courtyard sail to earn a Ginger Biscuit for Timmy!)'
        },
        {
          id: 'dick',
          name: 'Dick',
          role: 'Tunnel Explorer',
          portraitId: 'dick',
          col: 9,
          row: 3,
          fp: { x: 67, y: 66 },
          pitch: 390,
          getDialogue: () => ({
            text: 'Spooky echoes down here, eh? Crack the Smuggler Code Wheel (📜) and the Lantern Logic Rack (🏮), trade with Timmy, then pull the Timed Tide Lever on the right pillar and dash through the sea-gate!'
          }),
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_cipher')) return 'Inspect the Smuggler Code Wheel (📜) on the crate to the left!';
            if (!s.solvedPuzzles.has('p_latin_1')) return 'Solve the Lantern Logic Rack (🏮) below the code wheel!';
            if (!s.flags.has('traded_timmy')) return 'Trade a Ginger Biscuit with Timmy for the Harbor Clock Winder!';
            return 'Pull the Timed Tide Lever (🎚️) on the right pillar and enter the Tide-Lock Vault!';
          }
        }
      ]
    },
    {
      id: 'vault',
      name: 'Tide-Lock Treasure Vault',
      spawn: { col: 2, row: 4 },
      rug: { col: 5, row: 3, w: 5, h: 3 },
      layout: [
        '##############',
        '#............#',
        '#............#',
        '#....#..#....#',
        '#............#',
        '#....#..#....#',
        '#............#',
        '#............#',
        '##############'
      ],
      doors: [
        {
          id: 'vault_to_tunnel',
          col: 0,
          row: 4,
          label: '← Tunnel',
          fp: { x: 10, y: 84 },
          toRoom: 'tunnel',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'smuggler_grand_exit',
          col: 13,
          row: 4,
          label: 'HARBOR EXIT',
          fp: { x: 85, y: 48 },
          isExit: true,
          lock: {
            allPuzzles: Object.keys(puzzles),
            hintText: `The Harbor Sea-Gate opens once all ${Object.keys(puzzles).length} Kirrin Island mysteries (including the Master Sea Lock) are solved!`
          }
        }
      ],
      objects: [
        {
          id: 'obj_harbor_clock',
          col: 4,
          row: 2,
          fp: { x: 15, y: 40 },
          name: 'High-Tide Clock',
          icon: '🕰️',
          requiresItem: 'clock_key',
          missingItemMessage: 'The clock spring is unwound! Trade a Ginger Biscuit with Timmy in the Tunnel for the Harbor Clock Winder.',
          unlockMessage: 'You wind up the brass spring with Timmy\'s key! Now set the exact high-tide time.',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'The Harbor Clock chimes — the tide bolts slide back!'
        },
        {
          id: 'obj_treasure_scale',
          col: 4,
          row: 6,
          fp: { x: 33, y: 54 },
          name: 'Treasure Gold Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Smuggler treasure weighed cleanly!'
        },
        {
          id: 'obj_map_jigsaw',
          col: 8,
          row: 6,
          fp: { x: 50, y: 38 },
          name: 'Torn Treasure Map',
          icon: '🗺️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'Kirrin Island Treasure Map restored!'
        },
        {
          id: 'obj_vault_master_seal',
          col: 10,
          row: 2,
          fp: { x: 70, y: 36 },
          name: 'Three-Chamber Sea Lock',
          icon: '🔐',
          requiresItem: 'kirrin_sigil',
          missingItemMessage: 'Needs the 🪙 Golden Kirrin Medallion! Grab the Rusted Key behind Tunnel driftwood, travel back to Courtyard to open the Iron Coffer, then return here!',
          unlockMessage: 'The Golden Kirrin Medallion fits! Combine the 3 codes from Courtyard, Watchtower & Tunnel.',
          puzzleId: 'p_master_seal',
          alwaysLabel: true,
          rewardToast: 'CLANG! All three island locks drop away!'
        }
      ],
      npcs: []
    }
  ];

  return {
    id: 'smuggler',
    title: "Smuggler's Island Castle",
    subtitle: 'Famous Five Characters · 4 Rooms · 11 Puzzles',
    theme: 'smuggler',
    seed,
    startRoomId: 'courtyard',
    castNames: ['George', 'Julian', 'Anne', 'Dick', 'Timmy'],
    description: 'Join George, Julian, Anne, Dick & Timmy on Kirrin Island! Crack logic padlocks, solve coastal riddles, decode ciphers, weigh treasure, and combine cross-chamber clues.',
    introJournal: 'The old tide-lock gate on Kirrin Island jammed shut! Travel to & fro across the Courtyard, Watchtower, Tunnel, and Vault to solve all 11 mysteries.',
    endingStory: 'The heavy harbor gate creaks wide to sparkling blue waves! George, Julian, Anne, Dick, and a wildly barking Timmy hoist the Kirrin Tide Compass and cheer!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!['p_deduction', 'p_riddle_1', 'p_math_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Solve Anne\'s Riddle, the Spyglass Trick & the Watchtower Padlock in the Courtyard!';
      }
      if (!s.flags.has('smuggler_barrels_set') || !['p_sequence', 'p_order_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Align both Oak Barrels & solve the Nautical Flags and Tide Chest in the Watchtower!';
      }
      if (!s.flags.has('traded_timmy') || !['p_cipher', 'p_latin_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Give Timmy the Ginger Biscuit, grab the Driftwood Key & solve both Tunnel locks!';
      }
      if (s.solvedPuzzles.size < Object.keys(puzzles).length) {
        return 'Solve the Vault puzzles and travel between Courtyard, Watchtower & Tunnel to crack the Sea Lock!';
      }
      return 'All 11 island mysteries solved! Escape through the shining Harbor Exit!';
    }
  };
}
