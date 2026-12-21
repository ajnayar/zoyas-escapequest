/**
 * Scenario 4: Secret Pet Palace & Garden (Poppy & Miles — Zoya's two playful dogs!)
 * 4 rooms · 10 varied puzzles & tricks + dog treats, liftables, timed garden gate, and trades.
 */

import {
  createRng,
  buildRiddlePuzzle,
  buildLatinGridPuzzle,
  buildBalanceScalePuzzle,
  buildTargetMathPuzzle,
  buildSequencePuzzle,
  buildOrderLogicPuzzle,
  buildSwitchboardPuzzle,
  buildClockPuzzle,
  buildJigsawPuzzle,
  buildVisualPatternPuzzle,
  buildCrossClueLockPuzzle,
  pickDynamicPuzzle
} from '../puzzles/generator.js';

export function createPetPalaceScenario(difficulty, seed, _customFriends = null, recentHistory = null) {
  const rng = createRng(seed ^ 0x77b41c);
  const usedTrackers = { riddles: new Set(), words: new Set(), patterns: new Set() };

  const p_master_seal = buildCrossClueLockPuzzle(rng, difficulty, {
    title: 'Royal Three-Room Paw Seal',
    storyPrompt: 'Combine the 3 royal pet codes collected across the Cozy Sunroom (Room 1), Treat Pantry (Room 2), and Hedge Garden (Room 3)!',
    separator: '-',
    parts: [
      {
        flag: 'pet_clue_sunroom',
        roomName: 'Cozy Sunroom',
        label: 'Royal Locket Box',
        generate: (r) => ['BARK', 'PAWS', 'BOOP', 'WOOF'][Math.floor(r() * 4)]
      },
      {
        flag: 'pet_clue_pantry',
        roomName: 'Treat Pantry',
        label: 'Bone Vault Menu',
        generate: (r) => Math.floor(r() * 8) + 2
      },
      {
        flag: 'pet_clue_garden',
        roomName: 'Hedge Garden',
        label: 'Hollow Stump Tag',
        generate: (r) => ['SUN', 'OAK', 'SKY', 'DEW'][Math.floor(r() * 4)]
      }
    ]
  });

  const puzzles = {
    // Room 1: Cozy Sunroom (2 puzzles + Squeaky Ball trade with Poppy + Royal Locket Box)
    p_riddle_1: buildRiddlePuzzle(rng, difficulty, {
      title: "Poppy's Toy-Box Riddle",
      theme: 'pets',
      recentRiddles: recentHistory?.riddles,
      usedRiddles: usedTrackers.riddles,
      pools: {
        cozy: [
          {
            q: 'I have four paws, a wagging tail that thumps when you come home, and I bark happily for squeaky balls! Who am I?',
            choices: ['Puppy', 'Goldfish', 'Turtle', 'Parrot'],
            answers: ['puppy', 'dog', 'poppy', 'miles'],
            hint1: 'Poppy and Miles are both playful ____!'
          },
          {
            q: 'I bounce high across the sunroom rug and go "SQUEAK!" whenever Poppy pounces on me. What am I?',
            choices: ['Ball', 'Pillow', 'Slipper', 'Spoon'],
            answers: ['ball', 'toy'],
            hint1: 'Lift the Velvet Sofa Cushion to find one!'
          }
        ],
        detective: [
          {
            q: 'I am always hungry when Miles wakes up, shaped like a letter X or white bone, and crunch loudly when chewed. What am I?',
            answers: ['biscuit', 'bone', 'treat'],
            hint1: 'Look inside the Treat Pantry jars!'
          },
          {
            q: 'What has ears that cannot hear, a neck with no head, and holds cool water for thirsty pups?',
            answers: ['pitcher', 'bottle', 'jug', 'bowl'],
            hint1: 'Think of a water bottle or pitcher on a picnic table!'
          }
        ],
        sherlock: [
          {
            q: 'Poppy has 3 treats and Miles has 7 treats. How many treats must Miles give to Poppy so they both have the exact same number?',
            answers: ['2', 'two'],
            hint1: 'Total treats = 10, so half is 5 each!',
            hint2: 'Miles has 7; giving 2 leaves him with 5 and gives Poppy 5!'
          },
          {
            q: 'Two dogs race around a circular garden track. Poppy finishes one lap every 4 minutes and Miles finishes every 6 minutes. If they start together at 12:00, after how many minutes do they cross together again?',
            answers: ['12', 'twelve', '12 minutes'],
            hint1: 'Find the smallest number that both 4 and 6 divide into evenly!'
          }
        ]
      }
    }),
    p_latin_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildLatinGridPuzzle(r, d, {
        title: 'Toy-Box Treat Logic Grid',
        storyPrompt: 'Arrange Poppy\'s toys and treats so every row and column has each symbol once!',
        symbols: ['🦴', '🎾', '⭐', '🐾']
      }),
      (r, d, rec, used) => buildVisualPatternPuzzle(r, d, {
        title: 'Sunroom Rug Paw Pattern',
        storyPrompt: 'Poppy arranged her favorite toys in a repeating pattern along the rug! Pick the missing tile.',
        icons: ['🦴', '🎾', '⭐', '🐾', '🌻'],
        recentPatterns: rec?.patterns,
        usedPatterns: used.patterns
      })
    ]),

    // Room 2: Treat Pantry (2 puzzles + Cozy Dog Beds plate trick + Honey Bone + Menu Clue)
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Treat Pantry Biscuit Scale',
      symbols: ['🦴', '🍪', '⭐'],
      names: ['Golden Bone', 'Peanut Biscuit', 'Star Treat']
    }),
    p_math_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildTargetMathPuzzle(r, d, {
        title: 'Cookie Jar Number Trick',
        storyPrompt: 'Pick and combine the biscuit jar numbers to hit the exact treat count!',
        tokens: '🍪'
      }),
      (r, d, rec, used) => buildVisualPatternPuzzle(r, d, {
        title: 'Cookie Jar Shelf Pattern',
        storyPrompt: 'Spot the tasty pattern across the top shelf cookie jars! Pick the missing jar.',
        icons: ['🍪', '🦴', '🧺', '🐾', '🐶'],
        recentPatterns: rec?.patterns,
        usedPatterns: used.patterns
      })
    ]),

    // Room 3: Whispering Hedge Garden (3 puzzles + Peanut Biscuit trade + Hollow Stump Key + Timed Gate)
    p_riddle: buildRiddlePuzzle(rng, difficulty, {
      title: "Barnaby the Owl's Garden Riddle",
      theme: 'pets',
      recentRiddles: recentHistory?.riddles,
      usedRiddles: usedTrackers.riddles,
      pools: {
        cozy: [
          {
            q: 'Hoo-hoo! I follow Poppy and Miles everywhere in the bright sunshine, I look just like them, yet I disappear completely in the dark. What am I?',
            choices: ['Shadow', 'Cloud', 'Puddle', 'Blanket'],
            answers: ['shadow'],
            hint1: 'Look down on the sunny grass when you walk outside!',
            hint2: 'It starts with S and is dark on the ground.'
          },
          {
            q: 'Hoo-hoo! I have four legs and a soft flat back, Poppy naps right on top of me, yet I can never walk across the room. What am I?',
            choices: ['Table', 'Squirrel', 'Kite', 'Clock'],
            answers: ['table', 'chair', 'bed', 'sofa'],
            hint1: 'It is a piece of furniture with four legs!'
          }
        ],
        detective: [
          {
            q: 'Hoo-hoo! The more of them Poppy and Miles take on the garden trail, the more they leave behind. What are they?',
            answers: ['footsteps', 'pawprints', 'steps', 'tracks', 'prints'],
            hint1: 'Look down behind a dog walking through soft garden mud!',
            hint2: 'A one-word plural answer: "footsteps" or "pawprints"!'
          },
          {
            q: 'Hoo-hoo! I speak without a mouth and hear without ears. I wake right up when Miles barks in the courtyard. What am I?',
            answers: ['echo'],
            hint1: 'Shout "hello!" inside a stone archway and listen closely!'
          }
        ],
        sherlock: [
          {
            q: 'Hoo-hoo! A garden pond doubles its lily-pad patch every single day. On Day 24, the pond is completely covered. On which day was it HALF covered?',
            answers: ['23', 'day 23', 'twenty three', 'twenty-three'],
            hint1: 'Work backwards just one day from Day 24!',
            hint2: 'If it DOUBLES every day, the day right before full (Day 24) must be half!'
          },
          {
            q: 'Hoo-hoo! I have cities without houses, forests without trees, and rivers without water. What am I?',
            answers: ['map', 'atlas'],
            hint1: 'Explorers unfold me to find treasure or hidden rooms!'
          }
        ]
      }
    }),
    p_sequence: buildSequencePuzzle(rng, difficulty, {
      title: 'Paw-Print Stepping Stone Lock',
      storyPrompt: 'Miles dug up carved numbers along the garden stepping stones! Deduce the next number to unlock the Pavilion trail!'
    }),
    p_order_1: pickDynamicPuzzle(rng, difficulty, recentHistory, usedTrackers, [
      (r, d) => buildOrderLogicPuzzle(r, d, {
        title: 'Prize Garden Blooms',
        storyPrompt: 'Arrange the four prize garden blooms left-to-right (Slots 1–4) using Barnaby\'s clues!',
        items: [
          { id: 'g0', name: 'Sunflower', icon: '🌻' },
          { id: 'g1', name: 'Rose', icon: '🌹' },
          { id: 'g2', name: 'Tulip', icon: '🌷' },
          { id: 'g3', name: 'Daisy', icon: '🌼' }
        ]
      }),
      (r, d, rec, used) => buildVisualPatternPuzzle(r, d, {
        title: 'Blooming Hedge Pattern',
        storyPrompt: 'Barnaby noticed a repeating flower pattern along the garden border! Which bloom completes it?',
        icons: ['🌻', '🌹', '🌷', '🌼', '🦋'],
        recentPatterns: rec?.patterns,
        usedPatterns: used.patterns
      })
    ]),

    // Room 4: Royal Paw Pavilion (4 puzzles incl. Master Seal -> Royal Exit!)
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: 'Garden Fountain Valve Board',
      storyPrompt: 'Flip the brass garden valves ON and OFF until all golden fountain jets sparkle at once!',
      labels: ['P', 'A', 'W', 'S', '★']
    }),
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: 'Royal Treat-Time Sundial Clock',
      storyPrefix: 'Set the Royal Pavilion clock to Poppy & Miles\' treat time!'
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Royal Portrait of Poppy & Miles',
      artTitle: 'Poppy & Miles Royal Portrait',
      artTheme: 'pets',
      recentJigsaws: recentHistory?.jigsaws,
      storyPrompt: 'Swap the tiles back together to finish the golden portrait of Poppy and Miles!'
    }),
    p_master_seal
  };

  const rooms = [
    {
      id: 'sunroom',
      name: 'Cozy Sunroom',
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
          id: 'sun_to_pantry',
          col: 13,
          row: 4,
          label: 'Treat Pantry',
          fp: { x: 89, y: 50 },
          toRoom: 'pantry',
          toCol: 1,
          toRow: 4,
          lock: {
            flag: 'pantry_unlocked',
            itemId: 'pantry_key',
            allPuzzles: ['p_riddle_1', 'p_latin_1'],
            unlockText: 'Click! Poppy\'s Pantry Key opened the sunny Treat Pantry door!',
            hintText: 'Locked! Bring Poppy her Squeaky Star Ball for the Pantry Key AND solve both Sunroom puzzles!'
          }
        }
      ],
      liftables: [
        {
          id: 'sofa_cushion',
          col: 11,
          row: 6,
          fp: { x: 71, y: 62 },
          name: 'Velvet Sofa Cushion',
          icon: '🛋️',
          hiddenItem: {
            id: 'squeaky_ball',
            name: 'Squeaky Star Ball',
            icon: '🎾',
            desc: "Poppy's absolute favorite bouncing toy!"
          }
        }
      ],
      objects: [
        {
          id: 'obj_toybox_riddle',
          col: 2,
          row: 2,
          fp: { x: 18, y: 72 },
          name: "Poppy's Toy-Box Riddle",
          icon: '🧸',
          puzzleId: 'p_riddle_1',
          alwaysLabel: true,
          rewardToast: 'Toy-Box Riddle solved!'
        },
        {
          id: 'obj_treat_grid',
          col: 11,
          row: 2,
          fp: { x: 48, y: 82 },
          name: 'Sunroom Treat Grid',
          icon: '🐾',
          puzzleId: 'p_latin_1',
          alwaysLabel: true,
          rewardToast: 'Treat Logic Grid solved with zero repeats!'
        },
        {
          id: 'obj_sunroom_locket',
          col: 5,
          row: 6,
          fp: { x: 24, y: 52 },
          name: 'Royal Locket Box',
          icon: '🧰',
          requiresItem: 'royal_collar_tag',
          missingItemMessage: 'Locked with a golden paw tag! Lift the Hollow Stump in the Hedge Garden (Room 3) for the Royal Collar Key, then travel back here.',
          unlockMessage: 'YIP! The Royal Collar Key clicks open Poppy\'s Royal Locket Box!',
          rewardItem: {
            id: 'crown_treat_medal',
            name: 'Crown Treat Crest',
            icon: '👑',
            desc: 'Needed for the Royal Three-Room Paw Seal in Room 4!'
          },
          clue: {
            flag: 'pet_clue_sunroom',
            title: 'Royal Locket Box Code (Clue 1)',
            text: `Inside gleams the 👑 Crown Treat Crest! Engraved under the lid is Sunroom Clue 1: "${p_master_seal.parts[0].value}".`
          }
        }
      ],
      npcs: [
        {
          id: 'poppy',
          name: 'Poppy',
          role: 'Playful Golden Pup',
          portraitId: 'poppy',
          voice: 'dog_high',
          col: 6,
          row: 3,
          fp: { x: 48, y: 56 },
          trade: {
            wantsItemId: 'squeaky_ball',
            wantsLabel: '🎾 Squeaky Star Ball',
            rewardItem: {
              id: 'pantry_key',
              name: 'Golden Pantry Key',
              icon: '🗝️',
              desc: 'Opens the door east into the Treat Pantry!'
            },
            thanksText: 'YIP! YIP! *Squeak-squeak!* Poppy bounces in happy circles and drops the shiny Golden Pantry Key into your hand!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return { text: 'Arf! Arf! *Happy tail wags!* Solve the Toy-Box Riddle & Treat Grid, then open the Treat Pantry door on the right!' };
            }
            if (canTrade) {
              return { text: 'YIP! You found my Squeaky Star Ball!! Want to trade it for this shiny Golden Pantry Key?' };
            }
            return {
              text: 'Woof! Welcome to the Secret Pet Palace! Lift that Velvet Sofa Cushion on the right to find my Squeaky Star Ball — I\'ll trade you the Pantry Key! And solve both Sunroom puzzles too!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_poppy')) return 'Lift the Velvet Sofa Cushion (🛋️) on the sofa to find Poppy\'s Squeaky Star Ball!';
            if (!s.solvedPuzzles.has('p_riddle_1')) return 'Check Poppy\'s Toy-Box Riddle (🧸) on the left!';
            if (!s.solvedPuzzles.has('p_latin_1')) return 'Solve the Sunroom Treat Grid (🐾) on the cozy rug!';
            return 'Click the Treat Pantry door on the right with the Golden Pantry Key!';
          }
        }
      ]
    },
    {
      id: 'pantry',
      name: 'Treat Pantry',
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
        { id: 'plate_p1', col: 5, row: 2, icon: '🐾' },
        { id: 'plate_p2', col: 8, row: 2, icon: '🐾' }
      ],
      platesFlag: 'pet_beds_aligned',
      platesStationName: 'Align Cozy Dog Beds',
      platesFp: { x: 26, y: 78 },
      platesPrompt: 'Slide both Cozy Dog Beds (🛏️) onto the two glowing Paw Plates (🐾) to open the Hedge Garden!',
      platesRewardToast: 'DING! Both Cozy Dog Beds rest on the paw plates!',
      blocks: [
        { id: 'bed_1', name: 'Cozy Dog Bed', icon: '🛏️', style: 'dogbed', col: 4, row: 5 },
        { id: 'bed_2', name: 'Cozy Dog Bed', icon: '🛏️', style: 'dogbed', col: 9, row: 5 }
      ],
      doors: [
        {
          id: 'pantry_to_sun',
          col: 0,
          row: 4,
          label: '← Sunroom',
          fp: { x: 10, y: 84 },
          toRoom: 'sunroom',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'pantry_to_garden',
          col: 7,
          row: 0,
          label: 'Hedge Garden',
          fp: { x: 60, y: 46 },
          toRoom: 'garden',
          toCol: 7,
          toRow: 7,
          lock: {
            flag: 'pet_beds_aligned',
            allPuzzles: ['p_scale', 'p_math_1'],
            hintText: 'Garden door latched! Align both Cozy Dog Beds onto paw plates AND solve the Biscuit Scale & Cookie Jar Trick!'
          }
        }
      ],
      liftables: [
        {
          id: 'biscuit_tin',
          col: 11,
          row: 2,
          fp: { x: 86, y: 78 },
          name: 'Wicker Biscuit Basket',
          icon: '🧺',
          hiddenItem: {
            id: 'honey_bone',
            name: 'Honey Dog Bone',
            icon: '🦴',
            desc: 'A crunchy bonus dog treat from the Treat Pantry!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_treat_scale',
          col: 2,
          row: 6,
          fp: { x: 24, y: 48 },
          name: 'Biscuit Balance Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Yum! The Treat Pantry scale balances perfectly!'
        },
        {
          id: 'obj_cookie_math',
          col: 11,
          row: 6,
          fp: { x: 84, y: 36 },
          name: 'Cookie Jar Trick',
          icon: '🍪',
          puzzleId: 'p_math_1',
          alwaysLabel: true,
          rewardToast: 'Cookie jar numbers balanced!'
        },
        {
          id: 'obj_pantry_menu',
          col: 11,
          row: 4,
          fp: { x: 44, y: 66 },
          name: 'Bone Vault Menu',
          icon: '📜',
          clue: {
            flag: 'pet_clue_pantry',
            title: 'Bone Vault Menu (Clue 2)',
            text: `Written in paw ink on the Pantry Menu is Clue 2 for the Royal Paw Seal: "${p_master_seal.parts[1].value}".`
          }
        }
      ],
      npcs: []
    },
    {
      id: 'garden',
      name: 'Whispering Hedge Garden',
      spawn: { col: 7, row: 7 },
      isOutdoor: true,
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
          id: 'sw_pet_pavilion',
          col: 11,
          row: 2,
          fp: { x: 83, y: 54 },
          name: 'Timed Garden Lever',
          timed: true,
          message: 'The Royal Paw Pavilion arch swings open! Enter through before it latches!'
        }
      ],
      doors: [
        {
          id: 'garden_to_pantry',
          col: 7,
          row: 8,
          label: '← Treat Pantry',
          fp: { x: 14, y: 84 },
          toRoom: 'pantry',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'garden_to_pavilion',
          col: 13,
          row: 4,
          label: 'Paw Pavilion',
          fp: { x: 50, y: 38 },
          toRoom: 'pavilion',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_pet_pavilion',
            allPuzzles: ['p_riddle', 'p_sequence', 'p_order_1'],
            hintText: 'Trellis closed! Solve Barnaby\'s Riddle, Stepping Stones & Garden Blooms, then pull the Timed Lever!'
          }
        }
      ],
      liftables: [
        {
          id: 'flower_pot',
          col: 2,
          row: 6,
          fp: { x: 27, y: 68 },
          name: 'Terracotta Flower Pot',
          icon: '🪴',
          hiddenItem: {
            id: 'peanut_biscuit',
            name: 'Crunchy Peanut Biscuit',
            icon: '🥠',
            desc: "Miles' favorite crunchy garden snack!"
          }
        },
        {
          id: 'garden_stump',
          col: 9,
          row: 2,
          fp: { x: 88, y: 76 },
          name: 'Hollow Tree Stump',
          icon: '🪵',
          hiddenItem: {
            id: 'royal_collar_tag',
            name: 'Royal Collar Key',
            icon: '🏷️',
            desc: 'Travel BACK to Cozy Sunroom to unlock Poppy\'s Royal Locket Box!'
          },
          clue: {
            flag: 'pet_clue_garden',
            title: 'Hollow Stump Tag (Clue 3)',
            text: `Inside the hollow stump rests the 🏷️ Royal Collar Key (for the Sunroom Locket back in Room 1) plus Garden Clue 3: "${p_master_seal.parts[2].value}".`
          }
        }
      ],
      objects: [
        {
          id: 'obj_owl_pedestal',
          col: 4,
          row: 2,
          fp: { x: 14, y: 68 },
          name: "Barnaby's Riddle Stone",
          icon: '🦉',
          puzzleId: 'p_riddle',
          alwaysLabel: true,
          rewardToast: 'Hoo-hoo! Barnaby salutes your clever mind!'
        },
        {
          id: 'obj_flower_order',
          col: 9,
          row: 6,
          fp: { x: 73, y: 68 },
          name: 'Prize Garden Blooms',
          icon: '🌻',
          puzzleId: 'p_order_1',
          alwaysLabel: true,
          rewardToast: 'Garden flowers arranged cleanly!'
        },
        {
          id: 'obj_stone_seq',
          col: 11,
          row: 6,
          fp: { x: 52, y: 76 },
          name: 'Stepping-Stone Lock',
          icon: '🐾',
          puzzleId: 'p_sequence',
          alwaysLabel: true,
          rewardToast: 'The garden stepping stones chime with golden light!'
        }
      ],
      npcs: [
        {
          id: 'miles',
          name: 'Miles',
          role: 'Clever Spotted Pup',
          portraitId: 'miles',
          voice: 'dog_low',
          col: 6,
          row: 5,
          fp: { x: 46, y: 54 },
          trade: {
            wantsItemId: 'peanut_biscuit',
            wantsLabel: '🥠 Crunchy Peanut Biscuit',
            rewardItem: {
              id: 'valve_handle',
              name: 'Brass Valve Handle',
              icon: '🔧',
              desc: 'Fits the Garden Fountain Valve Board in the Royal Paw Pavilion!'
            },
            thanksText: 'WOOF! *Munch, crunch!* Miles spins happily and digs up the shiny Brass Valve Handle for the Royal Paw Pavilion fountain!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) return { text: 'Woof! *Proud tail wags!* Use that Brass Valve Handle in the Royal Paw Pavilion!' };
            if (canTrade) return { text: 'Arf! Woof! Miles sniffs your Crunchy Peanut Biscuit and taps his paw on a buried Brass Valve Handle!' };
            return {
              text: 'Woof! I buried the Pavilion\'s Brass Valve Handle right here! Lift that Terracotta Flower Pot for my Crunchy Peanut Biscuit, and peek inside the Hollow Stump too!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_miles')) return 'Lift the Terracotta Flower Pot (🪴) on the lower-left for Miles\' Peanut Biscuit!';
            if (!s.solvedPuzzles.has('p_riddle')) return 'Visit Barnaby\'s Riddle Stone (🦉) on the left!';
            if (!s.solvedPuzzles.has('p_sequence')) return 'Solve the Stepping-Stone Lock (🐾) on the path!';
            if (!s.solvedPuzzles.has('p_order_1')) return 'Sort the Prize Garden Blooms (🌻) on the right!';
            return 'Pull the Timed Garden Lever (🎚️) and step through the Pavilion arch!';
          }
        },
        {
          id: 'barnaby',
          name: 'Barnaby',
          role: 'Wise Garden Owl',
          portraitId: 'barnaby',
          voice: 'owl',
          col: 2,
          row: 2,
          fp: { x: 14, y: 48 },
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_riddle')) {
              return { text: 'Hoo-hoo! Splendid wisdom! Do not forget Miles\' buried handle, the Hollow Tree Stump Key, the Stepping Stones, and the Prize Blooms!' };
            }
            return { text: 'Hoo-hoo! Welcome, young detective! Inspect my Riddle Stone right below me and prove your keen eye!' };
          },
          getHint: () => 'Read every word of a riddle twice — the cleverest clues hide in plain sight!'
        }
      ]
    },
    {
      id: 'pavilion',
      name: 'Royal Paw Pavilion',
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
          id: 'pav_to_garden',
          col: 0,
          row: 4,
          label: '← Hedge Garden',
          fp: { x: 10, y: 84 },
          toRoom: 'garden',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'pets_grand_exit',
          col: 13,
          row: 4,
          label: 'ROYAL EXIT',
          fp: { x: 64, y: 48 },
          isExit: true,
          lock: {
            allPuzzles: Object.keys(puzzles),
            hintText: `The Royal Garden Gate opens once all ${Object.keys(puzzles).length} Pet Palace puzzles (including the Royal Paw Seal) are complete!`
          }
        }
      ],
      objects: [
        {
          id: 'obj_fountain_board',
          col: 4,
          row: 2,
          fp: { x: 17, y: 52 },
          name: 'Fountain Valve Board',
          icon: '⛲',
          requiresItem: 'valve_handle',
          missingItemMessage: 'The main valve handle is missing! Trade a Peanut Biscuit with Miles in the Hedge Garden for the Brass Valve Handle.',
          unlockMessage: 'You attach Miles\' Brass Valve Handle! Now switch on all golden fountain jets.',
          puzzleId: 'p_switch',
          alwaysLabel: true,
          rewardToast: 'SPLASH! Golden rainbows arc across the Royal Paw Pavilion!'
        },
        {
          id: 'obj_pet_clock',
          col: 7,
          row: 2,
          fp: { x: 39, y: 58 },
          name: 'Royal Sundial Clock',
          icon: '🕰️',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'Treat-time bell chimes across the garden!'
        },
        {
          id: 'obj_pet_portrait',
          col: 7,
          row: 6,
          fp: { x: 90, y: 44 },
          name: 'Poppy & Miles Portrait',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'Adorable! The Royal Portrait of Poppy & Miles snaps into place!'
        },
        {
          id: 'obj_pavilion_pedestal',
          col: 10,
          row: 6,
          fp: { x: 78, y: 72 },
          name: 'Royal Three-Room Paw Seal',
          icon: '🔐',
          requiresItem: 'crown_treat_medal',
          missingItemMessage: 'Needs the 👑 Crown Treat Crest! Grab the Royal Collar Key in the Hedge Garden Hollow Stump, travel back to the Sunroom to open the Locket Box, then return here!',
          unlockMessage: 'The Crown Treat Crest gleams! Enter the 3 codes from Sunroom, Treat Pantry & Hedge Garden.',
          puzzleId: 'p_master_seal',
          alwaysLabel: true,
          rewardToast: 'YIP-HOORAY! The Royal Three-Room Paw Seal opens!'
        }
      ],
      npcs: []
    }
  ];

  return {
    id: 'pets',
    title: 'Secret Pet Palace & Garden',
    subtitle: 'Poppy & Miles · 4 Rooms · 11 Puzzles',
    theme: 'pets',
    seed,
    startRoomId: 'sunroom',
    castNames: ['Poppy 🐕', 'Miles 🐕', 'Barnaby 🦉'],
    description: 'Explore the sunny Pet Palace with Poppy & Miles! Play fetch for treats, solve toy-box logic grids, balance biscuit scales, outwit Barnaby, and combine cross-room paw clues.',
    introJournal: 'Poppy and Miles accidentally locked the Royal Garden Gate during hide-and-seek! Travel back & forth across all 4 chambers to help both pups escape.',
    endingStory: 'YIP! WOOF! The Royal Garden Gate bursts open with fluttering petals! Poppy leaps into your arms, Miles does zoomies around the fountain, and Barnaby crowns you with the Royal Paw Trophy!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.flags.has('traded_poppy') || !['p_riddle_1', 'p_latin_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Bring Poppy her Squeaky Ball & solve the Toy-Box Riddle and Treat Grid in the Sunroom!';
      }
      if (!s.flags.has('pet_beds_aligned') || !['p_scale', 'p_math_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Align both Cozy Dog Beds & solve the Biscuit Scale and Cookie Jar Trick in the Pantry!';
      }
      if (!s.flags.has('traded_miles') || !['p_riddle', 'p_sequence', 'p_order_1'].every((id) => s.solvedPuzzles.has(id))) {
        return 'Trade Miles his Peanut Biscuit, check the Hollow Stump & solve Barnaby\'s Garden locks!';
      }
      if (s.solvedPuzzles.size < Object.keys(puzzles).length) {
        return 'Solve the Pavilion puzzles and travel between Sunroom, Pantry & Garden for the Royal Paw Seal!';
      }
      return 'All 11 Pet Palace puzzles solved! Walk out the shining Royal Exit!';
    }
  };
}
