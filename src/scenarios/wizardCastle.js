/**
 * Scenario 1: Wizard Castle & Dungeon (Harry Potter characters)
 * 4 connected rooms · 10 varied puzzles & tricks + treats, liftables, timed lever, and NPC trades.
 */

import {
  createRng,
  buildCipherPuzzle,
  buildRiddlePuzzle,
  buildOrderLogicPuzzle,
  buildBalanceScalePuzzle,
  buildLatinGridPuzzle,
  buildClockPuzzle,
  buildSequencePuzzle,
  buildTargetMathPuzzle,
  buildSwitchboardPuzzle,
  buildMagicSquarePuzzle,
  buildJigsawPuzzle
} from '../puzzles/generator.js';

export function createWizardScenario(difficulty, seed) {
  const rng = createRng(seed ^ 0x51a7d1);

  const puzzles = {
    // Room 1: Gryffindor Study (3 puzzles)
    p_cipher: buildCipherPuzzle(rng, difficulty, {
      title: "Hermione's Rune Bookshelf",
      storyPrompt: 'Hermione found an enchanted rune seal locking the staircase to the Potions Dungeon. Decode the magical password!',
      words: ['LUMOS', 'ALOHOMORA', 'PHOENIX', 'NIMBUS', 'HOGWARTS']
    }),
    p_riddle_1: buildRiddlePuzzle(rng, difficulty, {
      title: "Floating Quill's Parchment Riddle",
      pools: {
        cozy: [
          {
            q: 'I have pages full of spells and stories, a leather spine, yet no bones at all. What am I?',
            choices: ['Spellbook', 'Broomstick', 'Cauldron', 'Owl'],
            answers: ['spellbook', 'book'],
            hint1: 'Hermione carries me everywhere to study magic!',
            hint2: 'Think of something you read.'
          },
          {
            q: 'I fly silently through the midnight sky delivering wizard mail with big round eyes. What am I?',
            choices: ['Owl', 'Bat', 'Feather', 'Cloud'],
            answers: ['owl'],
            hint1: 'Harry\'s snowy pet Hedwig is one!'
          }
        ],
        detective: [
          {
            q: 'The more you take away from a magic candle\'s wick, the taller and brighter my shadow grows—wait: I eat wax to stay alive and die when the wind blows hard. What am I?',
            answers: ['flame', 'candle', 'fire'],
            hint1: 'Look at the flickering light atop the candlesticks on the desk!'
          },
          {
            q: 'I fly without wings, I cry without eyes, and wherever I sweep, storm clouds race across the castle towers. What am I?',
            answers: ['wind'],
            hint1: 'Broomsticks ride against me high above the Quidditch pitch!'
          }
        ],
        sherlock: [
          {
            q: 'A wizard brews a truth potion that doubles its volume in a cauldron every minute. At 12:00 midnight the cauldron is completely full. At what time was it exactly ONE-QUARTER full?',
            answers: ['11:58', '1158'],
            hint1: 'Work backwards from 12:00! One minute earlier (11:59) it was half full.',
            hint2: 'Half of a half is one-quarter — step back 2 minutes from 12:00!'
          },
          {
            q: 'Pronounced as one letter, written with three; two letters there are, and two only in me. I am double, I am single, I am black, blue, and gray; I am read from both ends, and the same either way. What am I?',
            answers: ['eye'],
            hint1: 'Look in a mirror — it is part of your face and sounds like the letter "I"!'
          }
        ]
      }
    }),
    p_order_1: buildOrderLogicPuzzle(rng, difficulty, {
      title: 'Enchanted Spellbook Shelf',
      storyPrompt: 'Four ancient spellbooks were knocked out of order! Arrange them left-to-right (Slots 1–4) using Hermione\'s logic notes.',
      items: [
        { id: 'w0', name: 'Charms Tome', icon: '📘' },
        { id: 'w1', name: 'Potions Guide', icon: '📗' },
        { id: 'w2', name: 'Star Atlas', icon: '📙' },
        { id: 'w3', name: 'Dark Defense', icon: '📕' }
      ]
    }),

    // Room 2: Potions Dungeon (2 puzzles + Stone Knights plate trick + Ron's Sherbet trade)
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Potions Master Balance Scale',
      symbols: ['🧪', '🪶', '💎'],
      names: ['Elixir Vial', 'Phoenix Feather', 'Dragon Gem']
    }),
    p_latin_1: buildLatinGridPuzzle(rng, difficulty, {
      title: 'Apothecary Potion Rack',
      storyPrompt: 'Sort the magical potion ingredients so every row and column has each symbol once!',
      symbols: ['🧪', '🪶', '🍄', '💎']
    }),

    // Room 3: Clockwork Astronomy Room (3 puzzles + Timed Vault Lever)
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: 'Grandfather Astronomy Clock',
      storyPrefix: 'The brass gear snaps into place!'
    }),
    p_seq_1: buildSequencePuzzle(rng, difficulty, {
      title: 'Star Chart Sequence Lock',
      storyPrompt: 'Trace the shimmering constellation numbers on the telescope table to unlock the missing star value!'
    }),
    p_math_1: buildTargetMathPuzzle(rng, difficulty, {
      title: 'Astrolabe Gear Trick',
      storyPrompt: 'Combine the brass gear numbers to hit the exact celestial balance!',
      tokens: '⚙️'
    }),

    // Room 4: Vault of the Golden Key (3 puzzles -> Grand Exit!)
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: 'Enchanted Torch Switchboard',
      storyPrompt: 'Flip the iron rune levers until EVERY golden torch-lamp in the Vault blazes at once!',
      labels: ['I', 'II', 'III', 'IV', 'V']
    }),
    p_magic_1: buildMagicSquarePuzzle(rng, difficulty, {
      title: 'Vault Crystal Magic Square',
      storyPrompt: 'Fill the glowing crystal tiles so every row, column, and diagonal adds up to'
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Torn Castle Crest Frame',
      artTitle: 'Wizard Castle Crest',
      artTheme: 'wizard',
      storyPrompt: 'Swap the enchanted tiles back into order to restore the Golden Owl Crest!'
    })
  };

  const rooms = [
    {
      id: 'study',
      name: 'Gryffindor Study',
      spawn: { col: 3, row: 5 },
      rug: { col: 4, row: 3, w: 6, h: 3 },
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
          id: 'study_to_dungeon',
          col: 13,
          row: 4,
          label: 'Potions Dungeon',
          fp: { x: 85, y: 52 },
          toRoom: 'dungeon',
          toCol: 1,
          toRow: 4,
          lock: {
            allPuzzles: ['p_cipher', 'p_riddle_1', 'p_order_1'],
            hintText: 'Sealed by 3 study runes! Solve the Rune Bookshelf, Quill Riddle, and Spellbook Shelf Order to descend!'
          }
        }
      ],
      liftables: [
        {
          id: 'wizard_rug',
          col: 5,
          row: 4,
          fp: { x: 49, y: 84 },
          name: 'Crimson Tapestry Rug',
          icon: '🧶',
          hiddenItem: {
            id: 'choc_frog',
            name: 'Chocolate Frog Treat',
            icon: '🍫',
            desc: 'A delicious wizarding treat — Dobby loves sweets!'
          },
          clue: {
            title: 'Note Under the Rug',
            text: 'Found a Chocolate Frog Treat! Note: "In the Potions Dungeon, align both Stone Knights onto the shield plates and check under the Cauldron Lid for Ron\'s Fizzing Sherbet!"'
          }
        }
      ],
      objects: [
        {
          id: 'obj_quill_riddle',
          col: 2,
          row: 2,
          fp: { x: 22, y: 58 },
          name: 'Floating Quill Desk',
          icon: '🪶',
          puzzleId: 'p_riddle_1',
          alwaysLabel: true,
          rewardToast: 'The golden quill bows — Study Riddle solved!'
        },
        {
          id: 'obj_book_order',
          col: 5,
          row: 2,
          fp: { x: 35, y: 34 },
          name: 'Spellbook Shelf',
          icon: '📚',
          puzzleId: 'p_order_1',
          alwaysLabel: true,
          rewardToast: 'Click! All four spellbooks chime in harmony!'
        },
        {
          id: 'obj_rune_shelf',
          col: 11,
          row: 2,
          fp: { x: 64, y: 34 },
          name: 'Rune Bookshelf',
          icon: '📖',
          puzzleId: 'p_cipher',
          alwaysLabel: true,
          rewardToast: 'The rune cipher shimmers away!'
        }
      ],
      npcs: [
        {
          id: 'hermione',
          name: 'Hermione',
          role: 'Brilliant Witch & Clue Keeper',
          portraitId: 'hermione',
          col: 7,
          row: 2,
          fp: { x: 46, y: 62 },
          pitch: 510,
          getDialogue: (s) => {
            const done = ['p_cipher', 'p_riddle_1', 'p_order_1'].filter((id) => s.solvedPuzzles.has(id)).length;
            if (done === 3) {
              return {
                text: 'Splendid! All 3 Study seals are unlocked! Head through the Gothic oak door on the right into the Potions Dungeon — Ron is waiting down there!'
              };
            }
            return {
              text: `Thank goodness you are here! To open the Potions Dungeon door, we need all 3 Study puzzles solved (${done}/3 done): the Floating Quill Desk, the Spellbook Shelf Order, and the Rune Bookshelf. Oh — and lift that Crimson Rug for a sweet treat!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_riddle_1')) return 'Try the Floating Quill Desk (🪶) on the left for a quick riddle!';
            if (!s.solvedPuzzles.has('p_order_1')) return 'Check the Spellbook Shelf (📚) at the back-left — sort the 4 books by the logic clues!';
            if (!s.solvedPuzzles.has('p_cipher')) return 'Decode the Rune Bookshelf (📖) on the back-right wall!';
            return 'Walk through the Potions Dungeon door on the right!';
          }
        }
      ]
    },
    {
      id: 'dungeon',
      name: 'Potions Dungeon',
      spawn: { col: 2, row: 4 },
      rug: { col: 5, row: 5, w: 4, h: 2 },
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
        { id: 'plate_k1', col: 5, row: 2, icon: '🛡️' },
        { id: 'plate_k2', col: 8, row: 2, icon: '🛡️' }
      ],
      platesFlag: 'wizard_statues_aligned',
      platesStationName: 'Align Stone Knights',
      platesFp: { x: 64, y: 42 },
      platesPrompt: 'Slide both heavy Stone Knights (♞) onto the two glowing Shield Plates (🛡️) flanking the dungeon door!',
      platesRewardToast: 'CLANG! Both Stone Knights lock into place!',
      blocks: [
        { id: 'knight_1', name: 'Stone Knight', icon: '♞', style: 'statue', col: 4, row: 5 },
        { id: 'knight_2', name: 'Stone Knight', icon: '♞', style: 'statue', col: 9, row: 5 }
      ],
      doors: [
        {
          id: 'dungeon_to_study',
          col: 0,
          row: 4,
          label: '← Study',
          fp: { x: 10, y: 46 },
          toRoom: 'study',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'dungeon_to_astro',
          col: 7,
          row: 0,
          label: 'Astronomy Room',
          fp: { x: 49, y: 50 },
          toRoom: 'astronomy',
          toCol: 7,
          toRow: 7,
          lock: {
            flag: 'wizard_statues_aligned',
            allPuzzles: ['p_scale', 'p_latin_1'],
            hintText: 'Locked! Align both Stone Knights onto the shield plates AND solve the Alchemy Scale & Potion Rack!'
          }
        }
      ],
      liftables: [
        {
          id: 'cauldron_lid',
          col: 11,
          row: 6,
          fp: { x: 84, y: 66 },
          name: 'Cauldron Lid',
          icon: '🫕',
          hiddenItem: {
            id: 'sherbet',
            name: 'Fizzing Sherbet',
            icon: '🍬',
            desc: "Ron's favorite magical sweet!"
          }
        }
      ],
      objects: [
        {
          id: 'obj_potion_scale',
          col: 2,
          row: 2,
          fp: { x: 21, y: 62 },
          name: 'Alchemy Balance Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Alchemy balance calibrated!'
        },
        {
          id: 'obj_potion_grid',
          col: 11,
          row: 2,
          fp: { x: 75, y: 46 },
          name: 'Apothecary Vial Rack',
          icon: '🧪',
          puzzleId: 'p_latin_1',
          alwaysLabel: true,
          rewardToast: 'Potion vials arranged with zero repeats!'
        }
      ],
      npcs: [
        {
          id: 'ron',
          name: 'Ron',
          role: 'Wizard Chess Champion',
          portraitId: 'ron',
          col: 6,
          row: 6,
          fp: { x: 35, y: 66 },
          pitch: 360,
          trade: {
            wantsItemId: 'sherbet',
            wantsLabel: '🍬 Fizzing Sherbet',
            rewardItem: {
              id: 'brass_gear',
              name: 'Brass Clock Gear',
              icon: '⚙️',
              desc: 'Fits the Grandfather Astronomy Clock upstairs.'
            },
            thanksText: 'Blimey, Fizzing Sherbet! You are the best! Here — take this shiny Brass Clock Gear for the Astronomy Clock upstairs!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Use that Brass Clock Gear upstairs! Make sure both Stone Knights are aligned AND both Potion puzzles are solved to open the center archway!'
              };
            }
            if (canTrade) {
              return {
                text: 'Wait — is that Fizzing Sherbet?! Trade me for this Brass Clock Gear I found?'
              };
            }
            return {
              text: 'I found a Brass Clock Gear, but I am starving! Someone hid my Fizzing Sherbet under the Cauldron Lid on the lower right. Also solve the Alchemy Scale, the Vial Rack, and align both Stone Knights!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_ron')) return 'Lift the Cauldron Lid (🫕) on the right to grab Fizzing Sherbet and trade with me!';
            if (!s.solvedPuzzles.has('p_scale')) return 'Check the Alchemy Balance Scale (⚖️) on the table to the left!';
            if (!s.solvedPuzzles.has('p_latin_1')) return 'Sort the Apothecary Vial Rack (🧪) on the stone shelf to the right!';
            if (!s.flags.has('wizard_statues_aligned')) return 'Align both Stone Knights (♞) onto the two shield floor plates!';
            return 'Enter the center iron-studded archway to the Astronomy Room!';
          }
        }
      ]
    },
    {
      id: 'astronomy',
      name: 'Clockwork Astronomy Room',
      spawn: { col: 7, row: 7 },
      rug: { col: 4, row: 3, w: 6, h: 3 },
      layout: [
        '##############',
        '#............#',
        '#..#......#..#',
        '#............#',
        '#............#',
        '#............#',
        '#..#......#..#',
        '#............#',
        '##############'
      ],
      switches: [
        {
          id: 'sw_wizard_vault',
          col: 9,
          row: 2,
          fp: { x: 71, y: 49 },
          name: 'Timed Vault Lever',
          timed: true,
          message: 'The Golden Vault arch opens! Enter through the right doorway before the timer runs out!'
        }
      ],
      doors: [
        {
          id: 'astro_to_dungeon',
          col: 7,
          row: 8,
          label: '← Dungeon',
          fp: { x: 14, y: 84 },
          toRoom: 'dungeon',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'astro_to_vault',
          col: 13,
          row: 4,
          label: 'Golden Vault',
          fp: { x: 88, y: 54 },
          toRoom: 'vault',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_wizard_vault',
            allPuzzles: ['p_clock', 'p_seq_1', 'p_math_1'],
            hintText: 'Locked! Solve the Astronomy Clock, Star Chart Sequence & Astrolabe Math Trick, then pull the Timed Lever!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_star_clock',
          col: 4,
          row: 2,
          fp: { x: 13, y: 42 },
          name: 'Astronomy Clock',
          icon: '🕰️',
          requiresItem: 'brass_gear',
          missingItemMessage: 'A gear is missing inside the clock! Trade Fizzing Sherbet with Ron in the Dungeon for the Brass Clock Gear.',
          unlockMessage: 'You fit the Brass Clock Gear into the clockwork! Now set the exact time.',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'The Astronomy Clock chimes across the castle!'
        },
        {
          id: 'obj_star_seq',
          col: 5,
          row: 5,
          fp: { x: 35, y: 68 },
          name: 'Star Chart Table',
          icon: '✨',
          puzzleId: 'p_seq_1',
          alwaysLabel: true,
          rewardToast: 'Constellation pattern unlocked!'
        },
        {
          id: 'obj_astro_math',
          col: 7,
          row: 2,
          fp: { x: 50, y: 48 },
          name: 'Brass Astrolabe',
          icon: '🔭',
          puzzleId: 'p_math_1',
          alwaysLabel: true,
          rewardToast: 'Celestial gears calibrated!'
        }
      ],
      npcs: [
        {
          id: 'dobby',
          name: 'Dobby',
          role: 'Helpful House-Elf',
          portraitId: 'dobby',
          col: 2,
          row: 6,
          fp: { x: 58, y: 74 },
          pitch: 620,
          trade: {
            wantsItemId: 'choc_frog',
            wantsLabel: '🍫 Chocolate Frog Treat',
            rewardJournal: {
              title: "Dobby's Secret Vault Tip",
              text: 'Dobby whispers: "In the Golden Vault, remember that in a 3×3 Magic Square the middle number is always Magic Sum ÷ 3!"'
            },
            thanksText: 'OH!! A Chocolate Frog for Dobby?! Dobby is overjoyed! Here is a secret tip for the Vault: in any 3×3 Magic Square, the middle crystal is ALWAYS the target sum divided by 3!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (canTrade) {
              return {
                text: 'Wait — does kind explorer have a Chocolate Frog Treat?! Dobby loves chocolate frogs!'
              };
            }
            if (['p_clock', 'p_seq_1', 'p_math_1'].every((id) => s.solvedPuzzles.has(id))) {
              return {
                text: 'Dobby is cheering!! All three Astronomy locks are open! Pull that Timed Lever on the pillar and step into the Golden Vault!'
              };
            }
            return {
              text: `${tradeDone ? 'Thank you for the yummy frog! ' : ''}Fix the Grandfather Clock with Ron's gear, solve the Star Chart Table, and calibrate the Brass Astrolabe — then pull the Timed Lever on the right stone pillar!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_clock')) return 'Bring Ron\'s Brass Clock Gear to the Grandfather Astronomy Clock (🕰️) on the left!';
            if (!s.solvedPuzzles.has('p_seq_1')) return 'Check the Star Chart Table (✨) in the foreground for a number sequence!';
            if (!s.solvedPuzzles.has('p_math_1')) return 'Inspect the Brass Astrolabe (🔭) near the telescope!';
            return 'Pull the Timed Lever (🎚️) on the right pillar and enter the Golden Vault!';
          }
        }
      ]
    },
    {
      id: 'vault',
      name: 'Vault of the Golden Key',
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
          id: 'vault_to_astro',
          col: 0,
          row: 4,
          label: '← Astronomy',
          fp: { x: 10, y: 84 },
          toRoom: 'astronomy',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'wizard_grand_exit',
          col: 13,
          row: 4,
          label: 'GRAND EXIT',
          fp: { x: 72, y: 48 },
          isExit: true,
          lock: {
            allPuzzles: Object.keys(puzzles),
            hintText: 'The Grand Exit opens once all 11 castle puzzles are complete!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_torch_board',
          col: 7,
          row: 2,
          fp: { x: 22, y: 44 },
          name: 'Torch Switchboard',
          icon: '🔥',
          puzzleId: 'p_switch',
          alwaysLabel: true,
          rewardToast: 'All golden torches ignite!'
        },
        {
          id: 'obj_vault_magic',
          col: 4,
          row: 6,
          fp: { x: 33, y: 70 },
          name: 'Crystal Pedestal Grid',
          icon: '💎',
          puzzleId: 'p_magic_1',
          alwaysLabel: true,
          rewardToast: 'Crystal magic square illuminated!'
        },
        {
          id: 'obj_crest_jigsaw',
          col: 10,
          row: 6,
          fp: { x: 91, y: 68 },
          name: 'Castle Crest Mosaic',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'The Golden Owl Crest snaps together!'
        }
      ],
      npcs: [
        {
          id: 'hagrid',
          name: 'Hagrid',
          role: 'Keeper of Keys & Grounds',
          portraitId: 'hagrid',
          col: 11,
          row: 2,
          fp: { x: 52, y: 68 },
          pitch: 220,
          getDialogue: (s) => {
            const total = Object.keys(puzzles).length;
            if (s.solvedPuzzles.size >= total) {
              return {
                text: 'Blimey, yeh did it! Every single seal is unlocked! Walk right through the shining Grand Exit doors — Hedwig and the gang are waiting outside!'
              };
            }
            return {
              text: `Welcome to the Golden Vault! Solve the Torch Switchboard (🔥), the Crystal Magic Square (💎), and the Castle Crest Mosaic (🖼️). Once all ${total} castle seals are solved (${s.solvedPuzzles.size}/${total} done), the Grand Exit swings wide!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_switch')) return 'Light up every torch on the Torch Switchboard (🔥) along the left wall!';
            if (!s.solvedPuzzles.has('p_magic_1')) return 'Complete the Crystal Magic Square (💎) on the pedestal!';
            if (!s.solvedPuzzles.has('p_jigsaw')) return 'Restore the Castle Crest Mosaic (🖼️) on the right!';
            return 'Every seal is open — enter the shining Grand Exit doors!';
          }
        }
      ]
    }
  ];

  return {
    id: 'wizard',
    title: 'Wizard Castle & Dungeon',
    subtitle: 'Harry Potter Characters · 4 Rooms · 11 Puzzles',
    theme: 'wizard',
    seed,
    startRoomId: 'study',
    castNames: ['Hermione', 'Ron', 'Dobby', 'Hagrid'],
    description: 'Explore vivid castle chambers with Hermione, Ron, Dobby & Hagrid! Solve riddles, spellbook logic, rune ciphers, alchemy grids, clocks, and treats across 4 rooms.',
    introJournal: 'A mischievous poltergeist sealed the castle wing! Solve the puzzles, tricks, and treat trades in every room to advance and unlock the Grand Vault Exit.',
    endingStory: 'With a shower of golden sparks, the Grand Vault doors swing open! Hermione, Ron, Dobby, and Hagrid cheer as you step out under the starlit sky with the Golden Owl Key!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!['p_cipher', 'p_riddle_1', 'p_order_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Solve the Quill Riddle, Spellbook Order & Rune Bookshelf in the Study!';
      }
      if (!s.flags.has('wizard_statues_aligned') || !['p_scale', 'p_latin_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Solve the Alchemy Scale & Vial Rack, align Stone Knights & trade with Ron!';
      }
      if (!['p_clock', 'p_seq_1', 'p_math_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Set the Astronomy Clock (with Ron\'s gear), Star Chart & Astrolabe, then pull the Timed Lever!';
      }
      if (s.solvedPuzzles.size < Object.keys(puzzles).length) {
        return 'Solve the Torch Switchboard, Crystal Magic Square & Crest Mosaic in the Vault!';
      }
      return 'All 11 castle seals unlocked! Exit through the shining Grand Doors!';
    }
  };
}
