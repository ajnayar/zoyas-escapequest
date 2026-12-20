/**
 * Scenario 4: Secret Pet Palace & Garden (Poppy & Miles — Zoya's two playful dogs!)
 * 4 rooms: Cozy Sunroom -> Treat Pantry -> Whispering Hedge Garden -> Royal Paw Pavilion
 */

import {
  createRng,
  buildBalanceScalePuzzle,
  buildRiddlePuzzle,
  buildSequencePuzzle,
  buildSwitchboardPuzzle,
  buildJigsawPuzzle
} from '../puzzles/generator.js';

export function createPetPalaceScenario(difficulty, seed) {
  const rng = createRng(seed ^ 0x77b41c);

  const puzzles = {
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Treat Pantry Biscuit Scale',
      symbols: ['🦴', '🍪', '⭐'],
      names: ['Golden Bone', 'Peanut Biscuit', 'Star Treat']
    }),
    p_riddle: buildRiddlePuzzle(rng, difficulty, {
      title: "Barnaby the Owl's Garden Riddle",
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
            q: 'Hoo-hoo! I speak without a mouth and hear without ears. I have no body, yet I wake right up when Miles barks in the courtyard. What am I?',
            answers: ['echo'],
            hint1: 'Shout "hello!" inside a stone archway and listen closely!'
          }
        ],
        sherlock: [
          {
            q: 'Hoo-hoo! A garden pond doubles the size of its lily-pad patch every single day. On Day 24, the entire pond is completely covered. On which day was the pond exactly HALF covered?',
            answers: ['23', 'day 23', 'twenty three', 'twenty-three'],
            hint1: 'Work backwards just one day from Day 24!',
            hint2: 'If it DOUBLES every day, then the day right before full (Day 24) must be half!'
          },
          {
            q: 'Hoo-hoo! I have cities without houses, forests without trees, and rivers without water. Poppy once tried to bury a bone right on top of me! What am I?',
            answers: ['map', 'atlas'],
            hint1: 'Explorers unfold me to find treasure or hidden rooms!'
          }
        ]
      }
    }),
    p_sequence: buildSequencePuzzle(rng, difficulty, {
      title: 'Paw-Print Stepping Stone Lock',
      storyPrompt: 'Miles dug up carved numbers along the garden stepping stones! Deduce the next number to unlock the Pavilion fountain seal!'
    }),
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: 'Garden Fountain Valve Board',
      storyPrompt: 'Flip the brass garden valves ON and OFF until all golden fountain jets sparkle at once!',
      labels: ['P', 'A', 'W', 'S', '★']
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Royal Portrait of Poppy & Miles',
      artTitle: 'Poppy & Miles Royal Portrait',
      artTheme: 'pets',
      storyPrompt: 'Swap the tiles back together to finish the golden portrait of Poppy and Miles!'
    })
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
          toRoom: 'pantry',
          toCol: 1,
          toRow: 4,
          lock: {
            flag: 'pantry_unlocked',
            itemId: 'pantry_key',
            unlockText: 'Click! Poppy\'s Pantry Key opened the sunny Treat Pantry door!',
            hintText: 'Locked! Help Poppy find her Squeaky Star Ball to earn the Pantry Key!'
          }
        }
      ],
      liftables: [
        {
          id: 'sofa_cushion',
          col: 11,
          row: 6,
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
          id: 'obj_pet_diary',
          col: 2,
          row: 2,
          name: 'Pet Palace Welcome Book',
          icon: '📘',
          clue: {
            title: 'Secret Pet Palace Notes',
            text: 'Poppy hid the Pantry Key while playing fetch, and Miles buried the Pavilion Valve Handle out in the Hedge Garden! Help both pups and solve all 5 Palace puzzles to unlock the Royal Garden Gate!'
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
          trade: {
            wantsItemId: 'squeaky_ball',
            wantsLabel: '🎾 Squeaky Star Ball',
            rewardItem: {
              id: 'pantry_key',
              name: 'Golden Pantry Key',
              icon: '🗝️',
              desc: 'Opens the door east into the Treat Pantry!'
            },
            thanksText: 'YIP! YIP! *Squeak-squeak!* Poppy bounces in happy circles and drops the shiny Golden Pantry Key into your hand! Walk over to the east door to open the Treat Pantry!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Arf! Arf! *Happy tail wags!* Poppy trots playfully beside you, pointing toward the Treat Pantry on the east wall!'
              };
            }
            if (canTrade) {
              return {
                text: 'YIP! You found my Squeaky Star Ball!! Want to trade it for this shiny Golden Pantry Key?'
              };
            }
            return {
              text: 'Woof! Welcome to the Secret Pet Palace! Miles and I accidentally locked the Royal Garden Gate during hide-and-seek! If you lift that Velvet Sofa Cushion in the bottom-right corner and bring me my Squeaky Star Ball, I\'ll give you the Pantry Key!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_poppy')) return 'Lift the Velvet Sofa Cushion (🛋️) in the bottom-right corner to find Poppy\'s Squeaky Star Ball!';
            return 'Walk right up to the east Treat Pantry door with the Golden Pantry Key!';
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
      platesRewardToast: 'DING! Both Cozy Dog Beds rest on the paw plates — the Hedge Garden door slides open!',
      blocks: [
        { id: 'bed_1', name: 'Cozy Dog Bed', icon: '🛏️', style: 'dogbed', col: 4, row: 5 },
        { id: 'bed_2', name: 'Cozy Dog Bed', icon: '🛏️', style: 'dogbed', col: 9, row: 5 }
      ],
      doors: [
        {
          id: 'pantry_to_sun',
          col: 0,
          row: 4,
          label: 'Sunroom',
          toRoom: 'sunroom',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'pantry_to_garden',
          col: 7,
          row: 0,
          label: 'Hedge Garden',
          toRoom: 'garden',
          toCol: 7,
          toRow: 7,
          lock: {
            flag: 'pet_beds_aligned',
            hintText: 'Garden door latched! Push both Cozy Dog Beds (🛏️) onto the two paw plates (🐾) near the top!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_treat_scale',
          col: 11,
          row: 4,
          name: 'Biscuit Balance Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Yum! The Treat Pantry scale balances perfectly!'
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
          name: 'Timed Garden Gate Lever',
          timed: true,
          message: 'The Royal Paw Pavilion arch swings open! Dash east through before it latches!'
        }
      ],
      doors: [
        {
          id: 'garden_to_pantry',
          col: 7,
          row: 8,
          label: 'Treat Pantry',
          toRoom: 'pantry',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'garden_to_pavilion',
          col: 13,
          row: 4,
          label: 'Paw Pavilion',
          toRoom: 'pavilion',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_pet_pavilion',
            hintText: 'Garden trellis closed! Pull the Timed Garden Gate Lever (🎚️) near the top-right and dash east!'
          }
        }
      ],
      liftables: [
        {
          id: 'flower_pot',
          col: 2,
          row: 6,
          name: 'Terracotta Flower Pot',
          icon: '🪴',
          hiddenItem: {
            id: 'peanut_biscuit',
            name: 'Crunchy Peanut Biscuit',
            icon: '🦴',
            desc: "Miles' favorite garden snack!"
          }
        }
      ],
      objects: [
        {
          id: 'obj_owl_pedestal',
          col: 4,
          row: 2,
          name: "Barnaby's Riddle Stone",
          icon: '🦉',
          puzzleId: 'p_riddle',
          alwaysLabel: true,
          rewardToast: 'Hoo-hoo! Barnaby salutes your clever mind!'
        },
        {
          id: 'obj_stone_seq',
          col: 11,
          row: 6,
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
          trade: {
            wantsItemId: 'peanut_biscuit',
            wantsLabel: '🦴 Crunchy Peanut Biscuit',
            rewardItem: {
              id: 'valve_handle',
              name: 'Brass Valve Handle',
              icon: '🔧',
              desc: 'Fits the Garden Fountain Valve Board in the Royal Paw Pavilion!'
            },
            thanksText: 'WOOF! *Munch, crunch!* Miles spins happily and digs up the shiny Brass Valve Handle for the Royal Paw Pavilion fountain!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Woof! *Proud tail wags!* Use that Brass Valve Handle in the Royal Paw Pavilion to the east — just flip the Timed Lever near the top-right and race through!'
              };
            }
            if (canTrade) {
              return {
                text: 'Arf! Woof! Miles sniffs your Crunchy Peanut Biscuit and taps his paw on a buried Brass Valve Handle!'
              };
            }
            return {
              text: 'Woof! I buried the Pavilion\'s Brass Valve Handle right here so no squirrels would take it! Check under that Terracotta Flower Pot in the bottom-left for my Crunchy Peanut Biscuit and we\'ll trade!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_miles')) return 'Lift the Terracotta Flower Pot (🪴) in the bottom-left corner to find Miles\' Peanut Biscuit!';
            if (!s.solvedPuzzles.has('p_riddle')) return 'Visit Barnaby\'s Riddle Stone (🦉) in the top-left of the garden!';
            if (!s.solvedPuzzles.has('p_sequence')) return 'Solve the Stepping-Stone Lock (🐾) in the bottom-right corner!';
            return 'Pull the Timed Lever (🎚️) at the top-right and sprint east into the Royal Paw Pavilion!';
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
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_riddle')) {
              return { text: 'Hoo-hoo! Splendid wisdom! Do not forget Miles\' buried handle and the Stepping-Stone Lock before heading east!' };
            }
            return { text: 'Hoo-hoo! Welcome, young detective! Step up to my Riddle Stone right beside me and prove your keen eye!' };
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
          label: 'Hedge Garden',
          toRoom: 'garden',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'pets_grand_exit',
          col: 13,
          row: 4,
          label: 'ROYAL EXIT',
          isExit: true,
          lock: {
            allPuzzles: ['p_scale', 'p_riddle', 'p_sequence', 'p_switch', 'p_jigsaw'],
            hintText: 'The Royal Garden Gate opens once all 5 Pet Palace puzzles are complete!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_fountain_board',
          col: 7,
          row: 2,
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
          id: 'obj_pet_portrait',
          col: 7,
          row: 6,
          name: 'Poppy & Miles Portrait',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'Adorable! The Royal Portrait of Poppy & Miles snaps into place!'
        }
      ],
      npcs: []
    }
  ];

  return {
    id: 'pets',
    title: 'Secret Pet Palace & Garden',
    subtitle: 'Poppy & Miles · 4 Rooms',
    theme: 'pets',
    seed,
    startRoomId: 'sunroom',
    castNames: ['Poppy 🐕', 'Miles 🐕', 'Barnaby 🦉'],
    description: 'Explore the sunny Pet Palace with playful dogs Poppy & Miles! Play fetch, slide cozy dog beds onto paw plates, balance biscuit scales, and outwit Barnaby the Owl.',
    introJournal: 'Poppy and Miles accidentally locked the Royal Garden Gate during hide-and-seek! Help both pups across the Sunroom, Treat Pantry, Hedge Garden, and Royal Paw Pavilion.',
    endingStory: 'YIP! WOOF! The Royal Garden Gate bursts open with fluttering petals! Poppy leaps into your arms, Miles does zoomies around the fountain, and Barnaby crowns you with the Royal Paw Trophy!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.flags.has('traded_poppy')) return 'Lift the Sofa Cushion in the Sunroom and bring Poppy her Squeaky Star Ball!';
      if (!s.flags.has('pet_beds_aligned') || !s.solvedPuzzles.has('p_scale')) return 'Push both Cozy Dog Beds onto paw plates & solve the Biscuit Scale in the Pantry!';
      if (!s.flags.has('traded_miles')) return 'Find Miles\' Peanut Biscuit under the Flower Pot in the Hedge Garden!';
      if (s.solvedPuzzles.size < 5) return 'Solve Barnaby\'s Riddle, Stepping Stones, and dash through the Timed Lever to the Pavilion!';
      return 'All 5 Pet Palace puzzles solved! Walk out the shining Royal Exit!';
    }
  };
}
