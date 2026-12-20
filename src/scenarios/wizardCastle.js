/**
 * Scenario 1: Wizard Castle & Dungeon (Harry Potter characters)
 * 4 connected rooms: Gryffindor Study -> Potions Dungeon -> Astronomy Tower -> Vault of the Golden Key
 */

import {
  createRng,
  buildCipherPuzzle,
  buildBalanceScalePuzzle,
  buildClockPuzzle,
  buildSwitchboardPuzzle,
  buildJigsawPuzzle
} from '../puzzles/generator.js';

export function createWizardScenario(difficulty, seed) {
  const rng = createRng(seed ^ 0x51a7d1);

  const puzzles = {
    p_cipher: buildCipherPuzzle(rng, difficulty, {
      title: "Hermione's Rune Bookshelf",
      storyPrompt: 'Hermione found an enchanted rune seal locking the staircase to the Potions Dungeon. Decode the magical password!',
      words: ['LUMOS', 'ALOHOMORA', 'PHOENIX', 'NIMBUS', 'HOGWARTS']
    }),
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Potions Master Balance Scale',
      symbols: ['🧪', '🪶', '💎'],
      names: ['Elixir Vial', 'Phoenix Feather', 'Dragon Gem']
    }),
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: 'Grandfather Astronomy Clock',
      storyPrefix: 'The brass gear snaps into place!'
    }),
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: 'Enchanted Torch Switchboard',
      storyPrompt: 'Flip the iron rune levers until EVERY golden torch-lamp in the Vault blazes at once!',
      labels: ['I', 'II', 'III', 'IV', 'V']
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
          toRoom: 'dungeon',
          toCol: 1,
          toRow: 4,
          lock: {
            puzzleId: 'p_cipher',
            hintText: 'Sealed by runes! Crack the Rune Bookshelf cipher first.'
          }
        }
      ],
      liftables: [
        {
          id: 'wizard_rug',
          col: 5,
          row: 4,
          name: 'Crimson Tapestry Rug',
          icon: '🧶',
          clue: {
            title: 'Note Under the Rug',
            text: 'A glowing parchment reads: "In the Potions Dungeon, push both Stone Knights onto the brass floor plates, and check under the Cauldron Lid for Ron\'s favorite treat!"'
          }
        }
      ],
      objects: [
        {
          id: 'obj_rune_shelf',
          col: 11,
          row: 2,
          name: 'Rune Bookshelf',
          icon: '📖',
          puzzleId: 'p_cipher',
          alwaysLabel: true,
          rewardToast: 'The rune seal shimmers away — the Potions Dungeon archway is open!'
        },
        {
          id: 'obj_quill_desk',
          col: 2,
          row: 2,
          name: 'Floating Quill Desk',
          icon: '🪶',
          clue: {
            title: 'Castle Escape Checklist',
            text: 'To unlock the Grand Castle Exit in the Vault, you must master 5 magical mechanisms across the 4 rooms: Rune Cipher, Alchemy Scale, Astronomy Clock, Torch Switchboard, and the Castle Crest!'
          }
        }
      ],
      npcs: [
        {
          id: 'hermione',
          name: 'Hermione',
          role: 'Brilliant Witch & Clue Keeper',
          portraitId: 'hermione',
          col: 6,
          row: 2,
          pitch: 510,
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_cipher')) {
              return {
                text: 'Splendid cipher work! Head east through the archway into the Potions Dungeon — Ron is waiting down there, and check that bubbling cauldron!'
              };
            }
            return {
              text: 'Thank goodness you are here! A mischievous poltergeist locked the whole castle wing. Start by checking the Crimson Rug on the floor and decoding the Rune Bookshelf to open the Dungeon!'
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_cipher')) {
              return 'Walk over to the Rune Bookshelf (📖) in the top-right corner of the Study and crack the letter-shift code!';
            }
            return 'Head through the glowing east doorway into the Potions Dungeon!';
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
      platesRewardToast: 'CLANG! Both Stone Knights lock into place — the Astronomy Tower door clicks open!',
      blocks: [
        { id: 'knight_1', name: 'Stone Knight', icon: '♞', style: 'statue', col: 4, row: 5 },
        { id: 'knight_2', name: 'Stone Knight', icon: '♞', style: 'statue', col: 9, row: 5 }
      ],
      doors: [
        {
          id: 'dungeon_to_study',
          col: 0,
          row: 4,
          label: 'Study',
          toRoom: 'study',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'dungeon_to_astro',
          col: 7,
          row: 0,
          label: 'Astronomy Room',
          toRoom: 'astronomy',
          toCol: 7,
          toRow: 7,
          lock: {
            flag: 'wizard_statues_aligned',
            hintText: 'Locked! Push both Stone Knights (♞) onto the two shield floor plates (🛡️)!'
          }
        }
      ],
      liftables: [
        {
          id: 'cauldron_lid',
          col: 11,
          row: 6,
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
          name: 'Alchemy Balance Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Alchemy balance calibrated! One step closer to opening the Vault Exit.'
        }
      ],
      npcs: [
        {
          id: 'ron',
          name: 'Ron',
          role: 'Wizard Chess Champion',
          portraitId: 'ron',
          col: 11,
          row: 2,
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
            thanksText: 'Blimey, Fizzing Sherbet! You are the best! Here — I found this shiny Brass Clock Gear rolling near the stairs. It definitely belongs to the Astronomy Clock upstairs!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Use that Brass Clock Gear on the Astronomy Clock upstairs! And if you haven\'t yet, push both Stone Knights onto the shield floor plates to open the north stairs!'
              };
            }
            if (canTrade) {
              return {
                text: 'Wait — is that Fizzing Sherbet?! Trade me for this mysterious Brass Clock Gear I found?'
              };
            }
            return {
              text: 'I found a Brass Clock Gear, but I am starving! Someone hid my Fizzing Sherbet under a lid in the bottom-right corner of this dungeon. Oh — and try pushing those two Stone Knights onto the shield floor plates!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_ron')) {
              return 'Lift the Cauldron Lid (🫕) in the bottom-right corner to grab the Fizzing Sherbet, then bring it to me!';
            }
            if (!s.flags.has('wizard_statues_aligned')) {
              return 'Walk into the two Stone Knights (♞) to push them onto the two shield floor plates (🛡️) near the top! If one gets stuck, click Reset Blocks in the top bar.';
            }
            if (!s.solvedPuzzles.has('p_scale')) {
              return 'Don\'t forget the Alchemy Balance Scale (⚖️) in the top-left corner!';
            }
            return 'Head north into the Clockwork Astronomy Room!';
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
          name: 'Timed Vault Lever',
          timed: true,
          message: 'The Vault portcullis rises! Dash east through the glowing archway before it closes!'
        }
      ],
      doors: [
        {
          id: 'astro_to_dungeon',
          col: 7,
          row: 8,
          label: 'Dungeon',
          toRoom: 'dungeon',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'astro_to_vault',
          col: 13,
          row: 4,
          label: 'Golden Vault',
          toRoom: 'vault',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_wizard_vault',
            hintText: 'Heavy iron gate! Pull the Timed Vault Lever (🎚️) near the top-right and dash through before time runs out!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_star_clock',
          col: 4,
          row: 2,
          name: 'Astronomy Clock',
          icon: '🕰️',
          requiresItem: 'brass_gear',
          missingItemMessage: 'A gear is missing inside the clock! Talk to Ron in the Potions Dungeon to get the Brass Clock Gear.',
          unlockMessage: 'You fit the Brass Clock Gear into the clockwork! Now set the exact time.',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'The Astronomy Clock chimes across the castle — its golden seal unlocks!'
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
          pitch: 620,
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_clock')) {
              return {
                text: 'Dobby is so proud! The Astronomy Clock is chiming again! Now pull that Timed Lever on the upper right and sprint east into the Golden Vault!'
              };
            }
            return {
              text: 'Welcome to the Astronomy Room! The Grandfather Clock is missing its Brass Gear — Ron downstairs has one! And look at that Timed Lever: pull it and dash east into the Golden Vault!'
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_clock')) {
              return 'Bring Ron\'s Brass Clock Gear to the Astronomy Clock (🕰️) on the upper left!';
            }
            return 'Flip the Timed Lever (🎚️) at the top-right and run straight east through the Vault archway!';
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
          label: 'Astronomy Room',
          toRoom: 'astronomy',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'wizard_grand_exit',
          col: 13,
          row: 4,
          label: 'GRAND EXIT',
          isExit: true,
          lock: {
            allPuzzles: ['p_cipher', 'p_scale', 'p_clock', 'p_switch', 'p_jigsaw'],
            hintText: 'The Grand Exit still has glowing seals! Solve all 5 castle puzzles (check your top counter) to escape!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_torch_board',
          col: 7,
          row: 2,
          name: 'Torch Switchboard',
          icon: '🔥',
          puzzleId: 'p_switch',
          alwaysLabel: true,
          rewardToast: 'All golden torches ignite! The vault trembles with magic!'
        },
        {
          id: 'obj_crest_jigsaw',
          col: 7,
          row: 6,
          name: 'Castle Crest Frame',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'The Golden Owl Crest snaps together — the Grand Exit glows bright!'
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
          pitch: 220,
          getDialogue: (s) => {
            if (s.solvedPuzzles.size >= 5) {
              return {
                text: 'Blimey, yeh did it! Every single seal is unlocked! Walk right through the shining Grand Exit door on the east wall — Hedwig and the gang are waiting outside!'
              };
            }
            return {
              text: `Ah, welcome to the Vault! Light up the Torch Switchboard (🔥) and piece together the Castle Crest (🖼️). Once all 5 seals across the castle are solved (${s.solvedPuzzles.size}/5 done), that Grand Exit opens wide!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_scale')) return 'Go back to the Potions Dungeon and solve the Alchemy Balance Scale (⚖️)!';
            if (!s.solvedPuzzles.has('p_clock')) return 'Head west to the Astronomy Room and set the Grandfather Clock (🕰️)!';
            if (!s.solvedPuzzles.has('p_switch')) return 'Solve the Torch Switchboard (🔥) right here in the Vault!';
            if (!s.solvedPuzzles.has('p_jigsaw')) return 'Restore the Castle Crest Frame (🖼️) at the bottom of the Vault!';
            return 'Every seal is open — walk right through the shining Grand Exit!';
          }
        }
      ]
    }
  ];

  return {
    id: 'wizard',
    title: 'Wizard Castle & Dungeon',
    subtitle: 'Harry Potter Characters · 4 Rooms',
    theme: 'wizard',
    seed,
    startRoomId: 'study',
    castNames: ['Hermione', 'Ron', 'Dobby', 'Hagrid'],
    description: 'Decode Hermione\'s runes, align Stone Knights in the Potions Dungeon, fix the Astronomy Clock with Ron & Dobby, and unlock Hagrid\'s Golden Vault!',
    introJournal: 'A mischievous poltergeist sealed the castle wing! Explore Gryffindor Study, Potions Dungeon, Astronomy Room, and the Golden Vault to unlock all 5 magical seals.',
    endingStory: 'With a shower of golden sparks, the Grand Vault doors swing open! Hermione, Ron, Dobby, and Hagrid cheer as you step out under the starlit sky with the Golden Owl Key!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.solvedPuzzles.has('p_cipher')) return 'Decode Hermione\'s Rune Bookshelf in the Study to open the Dungeon.';
      if (!s.flags.has('wizard_statues_aligned')) return 'Push both Stone Knights onto the shield floor plates & trade with Ron!';
      if (!s.solvedPuzzles.has('p_scale')) return 'Solve the Alchemy Balance Scale in the Potions Dungeon.';
      if (!s.solvedPuzzles.has('p_clock')) return 'Give Ron his Sherbet for the Brass Gear and set the Astronomy Clock!';
      if (s.solvedPuzzles.size < 5) return 'Pull the Timed Lever to enter the Vault and solve the Torch Switchboard & Crest Jigsaw!';
      return 'All 5 seals unlocked! Walk through the shining Grand Exit in the Vault!';
    }
  };
}
