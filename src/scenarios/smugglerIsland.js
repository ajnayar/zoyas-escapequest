/**
 * Scenario 2: Smuggler's Island Castle (Famous Five characters)
 * 4 connected rooms: Kirrin Courtyard -> Watchtower Study -> Smugglers' Tunnel -> Tide-Lock Vault
 */

import {
  createRng,
  buildDeductionLockPuzzle,
  buildSequencePuzzle,
  buildCipherPuzzle,
  buildClockPuzzle,
  buildJigsawPuzzle
} from '../puzzles/generator.js';

export function createSmugglerScenario(difficulty, seed) {
  const rng = createRng(seed ^ 0x93f2a1);

  const puzzles = {
    p_deduction: buildDeductionLockPuzzle(rng, difficulty, {
      title: 'Watchtower Brass Padlock',
      storyPrompt: 'The Watchtower iron door has a 3-digit smuggler padlock. Use pure deduction on the scratched clues to find the exact code!'
    }),
    p_sequence: buildSequencePuzzle(rng, difficulty, {
      title: "Julian's Tide Log Chest",
      storyPrompt: 'Julian spotted a clever number trick carved onto the Captain\'s chest. Find the next number in the sequence!'
    }),
    p_cipher: buildCipherPuzzle(rng, difficulty, {
      title: "Smuggler's Code Wheel",
      storyPrompt: 'A faded parchment in the tunnel hides the tide-gate password behind a secret letter shift!',
      words: ['KIRRIN', 'ISLAND', 'HARBOR', 'ANCHOR', 'BEACON']
    }),
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: 'High-Tide Harbor Clock',
      storyPrefix: 'Match the harbor clock to the exact high-tide minute!'
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Torn Kirrin Treasure Map',
      artTitle: 'Kirrin Island Treasure Map',
      artTheme: 'smuggler',
      storyPrompt: 'Swap the torn map squares until the entire Kirrin Island treasure map is restored!'
    })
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
          toRoom: 'watchtower',
          toCol: 1,
          toRow: 4,
          lock: {
            puzzleId: 'p_deduction',
            hintText: 'Padlocked! Crack the 3-digit Watchtower Brass Padlock (🔐) first.'
          }
        }
      ],
      liftables: [
        {
          id: 'canvas_sail',
          col: 5,
          row: 6,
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
          id: 'obj_padlock_gate',
          col: 11,
          row: 3,
          name: 'Watchtower Padlock',
          icon: '🔐',
          puzzleId: 'p_deduction',
          alwaysLabel: true,
          rewardToast: 'Click! The brass padlock springs open — enter the Watchtower!'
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
            thanksText: 'My Brass Compass! You found it under the sail! Here — take this Ginger Biscuit from my pocket. Timmy is down in the Smugglers\' Tunnel and he\'ll happily trade his rusty key for it!'
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: 'Keep that Ginger Biscuit safe for Timmy! Crack the Watchtower Padlock (🔐) to head inside.'
              };
            }
            if (canTrade) {
              return {
                text: 'Hey — you found my Brass Compass! Want to swap it for a crunchy Ginger Biscuit for Timmy?'
              };
            }
            return {
              text: 'Welcome to Kirrin Island! The tide gate jammed while we were exploring the old castle. If you spot my Brass Compass under that folded boat sail, bring it to me!'
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_george')) return 'Lift the Folded Boat Sail (⛵) near the bottom of the courtyard to find my Brass Compass!';
            if (!s.solvedPuzzles.has('p_deduction')) return 'Walk up to the Watchtower Padlock (🔐) on the right and use the clue rows to deduce the 3-digit code!';
            return 'Head east into the Watchtower Study — Julian is waiting there!';
          }
        },
        {
          id: 'anne',
          name: 'Anne',
          role: 'Clever Organizer',
          portraitId: 'anne',
          col: 2,
          row: 2,
          pitch: 540,
          getDialogue: () => ({
            text: 'I packed sandwiches and kept our clue list tidy! Remember: in every padlock riddle, start with the row that says "Nothing is correct" to cross out wrong digits right away!'
          }),
          getHint: () => 'Always inspect rugs, sails, and baskets — smugglers love hiding notes underneath!'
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
      platesRewardToast: 'RUMBLE! Both smuggler barrels lock down — the Secret Tunnel door opens to the south!',
      blocks: [
        { id: 'barrel_1', name: 'Oak Barrel', icon: '🛢️', style: 'barrel', col: 4, row: 2 },
        { id: 'barrel_2', name: 'Oak Barrel', icon: '🛢️', style: 'barrel', col: 9, row: 2 }
      ],
      doors: [
        {
          id: 'tower_to_court',
          col: 0,
          row: 4,
          label: 'Courtyard',
          toRoom: 'courtyard',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'tower_to_tunnel',
          col: 7,
          row: 8,
          label: 'Smugglers Tunnel',
          toRoom: 'tunnel',
          toCol: 7,
          toRow: 1,
          lock: {
            flag: 'smuggler_barrels_set',
            hintText: 'Hidden hatch is shut! Push both Oak Barrels (🛢️) onto the two anchor floor plates (⚓)!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_tide_chest',
          col: 11,
          row: 4,
          name: "Captain's Tide Chest",
          icon: '🧰',
          puzzleId: 'p_sequence',
          alwaysLabel: true,
          rewardToast: 'The tide chest pops open — you logged the secret tide seal!'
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
          pitch: 330,
          getDialogue: (s) => {
            if (s.flags.has('smuggler_barrels_set')) {
              return {
                text: 'Smart work with those heavy barrels! Climb down the south passage into the Smugglers\' Tunnel — Dick and Timmy went ahead with lanterns!'
              };
            }
            return {
              text: 'Good to see you! Look at those two anchor plates near the south wall — if we push both Oak Barrels onto them, the trapdoor to the Smugglers\' Tunnel will slide right open. And crack that Captain\'s Tide Chest too!'
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_sequence')) return 'Check the Captain\'s Tide Chest (🧰) on the right wall for a number pattern trick!';
            if (!s.flags.has('smuggler_barrels_set')) return 'Push the two Oak Barrels (🛢️) down onto the two anchor floor plates (⚓) at the bottom!';
            return 'Head south into the Smugglers\' Tunnel!';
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
          name: 'Timed Tide Lever',
          timed: true,
          message: 'Splash! The iron Tide-Lock grate lifts — sprint east into the Vault before it drops!'
        }
      ],
      doors: [
        {
          id: 'tunnel_to_tower',
          col: 7,
          row: 0,
          label: 'Watchtower',
          toRoom: 'watchtower',
          toCol: 7,
          toRow: 7
        },
        {
          id: 'tunnel_to_vault',
          col: 13,
          row: 4,
          label: 'Tide-Lock Vault',
          toRoom: 'vault',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_harbor_gate',
            hintText: 'Rusty sea-gate! Pull the Timed Tide Lever (🎚️) below and dash east through before it closes!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_smuggler_cipher',
          col: 2,
          row: 4,
          name: 'Smuggler Code Wheel',
          icon: '📜',
          puzzleId: 'p_cipher',
          alwaysLabel: true,
          rewardToast: 'Secret smuggler password decoded!'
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
            if (tradeDone) {
              return { text: 'Woof! *Happy tail wags!* Timmy points his nose eagerly toward the east Tide-Lock Vault!' };
            }
            if (canTrade) {
              return { text: 'Woof! Arf! Timmy smells a Ginger Biscuit in your satchel and holds up a shiny brass Clock Winder!' };
            }
            return { text: 'Woof! Timmy is guarding a shiny Harbor Clock Winder. Maybe George back in the Courtyard has a Ginger Biscuit for him!' };
          },
          getHint: () => 'Woof! (Translation: Find George\'s Compass under the courtyard sail to earn a Ginger Biscuit for Timmy!)'
        },
        {
          id: 'dick',
          name: 'Dick',
          role: 'Tunnel Explorer',
          portraitId: 'dick',
          col: 9,
          row: 3,
          pitch: 390,
          getDialogue: () => ({
            text: 'Spooky echoes down here, eh? Decode that Smuggler Code Wheel on the left wall, trade with Timmy, then pull the Timed Tide Lever below and race east into the Vault!'
          }),
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_cipher')) return 'Inspect the Smuggler Code Wheel (📜) on the west wall to crack the cipher!';
            if (!s.flags.has('traded_timmy')) return 'Trade a Ginger Biscuit with Timmy for the Harbor Clock Winder!';
            return 'Pull the Timed Tide Lever (🎚️) on the lower-right and dash east into the Tide-Lock Vault!';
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
          label: 'Tunnel',
          toRoom: 'tunnel',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'smuggler_grand_exit',
          col: 13,
          row: 4,
          label: 'HARBOR EXIT',
          isExit: true,
          lock: {
            allPuzzles: ['p_deduction', 'p_sequence', 'p_cipher', 'p_clock', 'p_jigsaw'],
            hintText: 'The Harbor Sea-Gate needs all 5 island puzzles solved before it swings open!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_harbor_clock',
          col: 7,
          row: 2,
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
          id: 'obj_map_jigsaw',
          col: 7,
          row: 6,
          name: 'Torn Treasure Map',
          icon: '🗺️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'Kirrin Island Treasure Map restored! The Harbor Exit shines with sunlight!'
        }
      ],
      npcs: []
    }
  ];

  return {
    id: 'smuggler',
    title: "Smuggler's Island Castle",
    subtitle: 'Famous Five Characters · 4 Rooms',
    theme: 'smuggler',
    seed,
    startRoomId: 'courtyard',
    castNames: ['George', 'Julian', 'Anne', 'Dick', 'Timmy'],
    description: 'Join George, Julian, Anne, Dick, and Timmy on Kirrin Island! Crack logic padlocks, slide smuggler barrels, decode harbor ciphers, and restore the torn treasure map.',
    introJournal: 'The old tide-lock gate on Kirrin Island jammed shut! Help the Famous Five solve all 5 island mysteries across the Courtyard, Watchtower, Smugglers\' Tunnel, and Vault.',
    endingStory: 'The heavy harbor gate creaks wide to sparkling blue waves! George, Julian, Anne, Dick, and a wildly barking Timmy hoist the Kirrin Tide Compass and cheer for your brilliant detective work!',
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.flags.has('traded_george')) return 'Find George\'s Brass Compass under the Courtyard sail & crack the Watchtower Padlock!';
      if (!s.solvedPuzzles.has('p_deduction')) return 'Crack the 3-digit Watchtower Brass Padlock in the Courtyard.';
      if (!s.flags.has('smuggler_barrels_set')) return 'Push both Oak Barrels onto the anchor plates & solve the Tide Chest in the Watchtower!';
      if (!s.flags.has('traded_timmy')) return 'Give Timmy the Ginger Biscuit in the Tunnel & decode the Smuggler Code Wheel!';
      if (s.solvedPuzzles.size < 5) return 'Pull the Timed Tide Lever to enter the Vault, wind the Tide Clock, and restore the Map!';
      return 'All 5 mysteries solved! Walk out the shining Harbor Exit!';
    }
  };
}
