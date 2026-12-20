/**
 * Scenario 3: Mystery School After-Hours (Customizable School Friends!)
 * Dynamically weaves Zoya's 3-5 entered school friend names, roles, and avatars
 * into every room, dialogue line, trade quest, and celebratory ending.
 * 4 rooms: Homeroom 4B -> Secret Library -> Inventor's Science Lab -> Principal's Clock Lobby
 */

import { DEFAULT_SCHOOL_FRIENDS, FRIEND_ROLES } from '../types.js';
import {
  createRng,
  buildMagicSquarePuzzle,
  buildDeductionLockPuzzle,
  buildSwitchboardPuzzle,
  buildClockPuzzle,
  buildJigsawPuzzle
} from '../puzzles/generator.js';

function roleTitle(roleId) {
  return (FRIEND_ROLES.find((r) => r.id === roleId) || FRIEND_ROLES[0]).label;
}

export function createSchoolScenario(difficulty, seed, customFriends = DEFAULT_SCHOOL_FRIENDS) {
  const rng = createRng(seed ^ 0x42c8e7);
  const friends = (customFriends && customFriends.length >= 3 ? customFriends : DEFAULT_SCHOOL_FRIENDS).slice(0, 5);
  const f0 = friends[0];
  const f1 = friends[1];
  const f2 = friends[2];
  const f3 = friends[3] || null;
  const f4 = friends[4] || null;

  const castListText = friends.map((f) => f.name).join(', ');

  const puzzles = {
    p_magic: buildMagicSquarePuzzle(rng, difficulty, {
      title: `${f0.name}'s Chalkboard Magic Square`,
      storyPrompt: `${f0.name} spotted a secret math-trick grid on the chalkboard! Fill the missing squares so every row, column, and diagonal adds up to`
    }),
    p_deduction: buildDeductionLockPuzzle(rng, difficulty, {
      title: 'Secret Library Locker Padlock',
      storyPrompt: `${f1.name} found the hidden club locker! Use pure logic on the clue notes taped to the locker to dial the exact 3-digit code.`
    }),
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: "Inventor's Lab Circuit Board",
      storyPrompt: `${f2.name}'s fuse powered up the board! Flip the linked breaker switches ON and OFF until every lab lamp glows bright gold!`,
      labels: ['1', '2', '3', '4', '5']
    }),
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: "Principal's Dismissal Clock",
      storyPrefix: 'Ring the dismissal bell by setting the Lobby Clock!'
    }),
    p_jigsaw: buildJigsawPuzzle(rng, difficulty, {
      title: 'Painted Campus Mural',
      artTitle: 'School Campus Mural',
      artTheme: 'school',
      storyPrompt: `${(f4 || f3 || f0).name} painted this campus mural — swap the scrambled panels back into place to release the Front Doors!`
    })
  };

  const lobbyNpcs = [];
  if (f3) {
    lobbyNpcs.push({
      id: 'friend_3',
      name: f3.name,
      role: `School Friend · ${roleTitle(f3.role)}`,
      customFriend: f3,
      col: 11,
      row: 2,
      pitch: 470,
      getDialogue: (s) => {
        if (s.solvedPuzzles.size >= 5) {
          return {
            text: `WE DID IT!! Every bell and lock is open! Let's run out the shining Front Exit together — pizza party time!`
          };
        }
        return {
          text: `Hey! I made it to the Principal's Clock Lobby! Solve the Dismissal Clock (🕰️) and snap the Painted Campus Mural (🖼️) back together. Once all 5 school puzzles are solved (${s.solvedPuzzles.size}/5 done), the main doors open!`
        };
      },
      getHint: (s) => {
        if (!s.solvedPuzzles.has('p_clock')) return 'Check the Principal\'s Dismissal Clock (🕰️) near the top of the Lobby!';
        if (!s.solvedPuzzles.has('p_jigsaw')) return 'Restore the Painted Campus Mural (🖼️) at the bottom of the Lobby!';
        if (s.solvedPuzzles.size < 5) return 'Double-check earlier rooms — one of the 5 school puzzles is still unsolved!';
        return 'Walk right through the golden Front Exit on the east wall!';
      }
    });
  }
  if (f4) {
    lobbyNpcs.push({
      id: 'friend_4',
      name: f4.name,
      role: `School Friend · ${roleTitle(f4.role)}`,
      customFriend: f4,
      col: 11,
      row: 6,
      pitch: 520,
      getDialogue: () => ({
        text: `I stayed by the Painted Campus Mural to make sure none of the pieces went missing! Start with the bright blue sky pieces at the top and the green grass along the bottom!`
      }),
      getHint: () => 'Match the corner borders first when putting the School Campus Mural back together!'
    });
  }

  const rooms = [
    {
      id: 'homeroom',
      name: 'Homeroom 4B',
      spawn: { col: 3, row: 5 },
      rug: { col: 4, row: 3, w: 6, h: 3 },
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
        { id: 'plate_d1', col: 10, row: 2, icon: '⭐' },
        { id: 'plate_d2', col: 10, row: 6, icon: '⭐' }
      ],
      platesFlag: 'school_desks_aligned',
      platesRewardToast: 'CLICK! Both rolling desks snap onto the star mats — the Secret Library door unlocks!',
      blocks: [
        { id: 'desk_1', name: 'Rolling Desk', icon: '🪑', style: 'desk', col: 7, row: 2 },
        { id: 'desk_2', name: 'Rolling Desk', icon: '🪑', style: 'desk', col: 7, row: 6 }
      ],
      doors: [
        {
          id: 'home_to_lib',
          col: 13,
          row: 4,
          label: 'Secret Library',
          toRoom: 'library',
          toCol: 1,
          toRow: 4,
          lock: {
            flag: 'school_desks_aligned',
            hintText: 'Locked! Push both Rolling Desks (🪑) onto the two golden star mats (⭐)!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_chalkboard',
          col: 2,
          row: 2,
          name: 'Chalkboard Math Grid',
          icon: '🧮',
          puzzleId: 'p_magic',
          alwaysLabel: true,
          rewardToast: `${f0.name} cheers! Chalkboard Magic Square solved!`
        }
      ],
      npcs: [
        {
          id: 'friend_0',
          name: f0.name,
          role: `School Friend · ${roleTitle(f0.role)}`,
          customFriend: f0,
          col: 5,
          row: 2,
          pitch: 490,
          getDialogue: (s) => {
            if (s.flags.has('school_desks_aligned') && s.solvedPuzzles.has('p_magic')) {
              return {
                text: `Awesome teamwork! Head east into the Secret Library — ${f1.name} is waiting by the hidden club locker!`
              };
            }
            return {
              text: `Uh-oh, we stayed late for Mystery Club and the automatic school doors locked! Solve the Chalkboard Magic Square (🧮) and push both Rolling Desks (🪑) onto the star mats (⭐) to open the Secret Library!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_magic')) return 'Walk up to the Chalkboard (🧮) in the top-left — remember the Magic Square secret: center cell = sum ÷ 3!';
            if (!s.flags.has('school_desks_aligned')) return 'Push the two Rolling Desks (🪑) right onto the two star mats (⭐) near the east wall!';
            return `Go through the open doorway east to meet ${f1.name} in the Secret Library!`;
          }
        }
      ]
    },
    {
      id: 'library',
      name: 'Secret School Library',
      spawn: { col: 2, row: 4 },
      rug: { col: 5, row: 3, w: 4, h: 3 },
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
          id: 'lib_to_home',
          col: 0,
          row: 4,
          label: 'Homeroom 4B',
          toRoom: 'homeroom',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'lib_to_lab',
          col: 7,
          row: 0,
          label: 'Science Lab',
          toRoom: 'lab',
          toCol: 7,
          toRow: 7,
          lock: {
            puzzleId: 'p_deduction',
            hintText: 'Locked! Crack the Secret Library Locker Padlock (🔐) first.'
          }
        }
      ],
      liftables: [
        {
          id: 'reading_mat',
          col: 11,
          row: 6,
          name: 'Reading Corner Cushion',
          icon: '🛋️',
          hiddenItem: {
            id: 'hall_pass',
            name: 'Golden Hall Pass',
            icon: '🎫',
            desc: `${f1.name}'s missing VIP Hall Pass!`
          }
        }
      ],
      objects: [
        {
          id: 'obj_locker_lock',
          col: 11,
          row: 2,
          name: 'Club Locker Padlock',
          icon: '🔐',
          puzzleId: 'p_deduction',
          alwaysLabel: true,
          rewardToast: 'Snap! The locker code unlocked the passage north to the Science Lab!'
        }
      ],
      npcs: [
        {
          id: 'friend_1',
          name: f1.name,
          role: `School Friend · ${roleTitle(f1.role)}`,
          customFriend: f1,
          col: 5,
          row: 6,
          pitch: 440,
          trade: {
            wantsItemId: 'hall_pass',
            wantsLabel: '🎫 Golden Hall Pass',
            rewardItem: {
              id: 'lab_fuse',
              name: 'Glowing Lab Fuse',
              icon: '🔋',
              desc: 'Powers up the Science Lab Circuit Board!'
            },
            thanksText: `My Golden Hall Pass! Thank you!! Here — take this Glowing Lab Fuse I borrowed from the robotics shelf. ${f2.name} needs it for the Science Lab Circuit Board upstairs!`
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return {
                text: `Bring that Glowing Lab Fuse north to ${f2.name} in the Science Lab once you crack the Club Locker Padlock (🔐)!`
              };
            }
            if (canTrade) {
              return {
                text: `Whoa, you found my Golden Hall Pass! Trade it for this Glowing Lab Fuse?`
              };
            }
            return {
              text: `Psst! I dropped my Golden Hall Pass somewhere under the Reading Corner Cushion over on the right! Bring it to me and I'll trade you a Lab Fuse for ${f2.name}'s Science Lab. Also, crack that 3-digit Locker Padlock (🔐)!`
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_friend_1')) return 'Lift the Reading Corner Cushion (🛋️) in the bottom-right corner to find the Golden Hall Pass!';
            if (!s.solvedPuzzles.has('p_deduction')) return 'Use pure logic on the Club Locker Padlock (🔐) at the top-right!';
            return `Head north into the Inventor's Science Lab to meet ${f2.name}!`;
          }
        }
      ]
    },
    {
      id: 'lab',
      name: "Inventor's Science Lab",
      spawn: { col: 7, row: 7 },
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
          id: 'sw_school_bell',
          col: 9,
          row: 2,
          name: 'Timed Bell Lever',
          timed: true,
          message: 'BRRRING! The lobby security shutter lifts — sprint east into the Principal\'s Clock Lobby!'
        }
      ],
      doors: [
        {
          id: 'lab_to_lib',
          col: 7,
          row: 8,
          label: 'Library',
          toRoom: 'library',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'lab_to_lobby',
          col: 13,
          row: 4,
          label: 'Clock Lobby',
          toRoom: 'lobby',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_school_bell',
            hintText: 'Security shutter is down! Pull the Timed Bell Lever (🎚️) near the top-right and race east!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_lab_circuit',
          col: 4,
          row: 2,
          name: 'Lab Circuit Board',
          icon: '⚡',
          requiresItem: 'lab_fuse',
          missingItemMessage: `The circuit board has no power! Trade the Golden Hall Pass with ${f1.name} in the Library for a Glowing Lab Fuse.`,
          unlockMessage: 'BZZT! The Glowing Lab Fuse clicks in — now balance the breaker switches!',
          puzzleId: 'p_switch',
          alwaysLabel: true,
          rewardToast: 'All lab circuits glow bright gold! Power restored to the Principal\'s Clock!'
        }
      ],
      npcs: [
        {
          id: 'friend_2',
          name: f2.name,
          role: `School Friend · ${roleTitle(f2.role)}`,
          customFriend: f2,
          col: 3,
          row: 5,
          pitch: 370,
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_switch')) {
              return {
                text: `Genius circuit work! Now pull that Timed Bell Lever on the top-right and dash east into the Principal's Clock Lobby!`
              };
            }
            return {
              text: `Welcome to the Inventor's Lab! Plug ${f1.name}'s Lab Fuse into the Circuit Board (⚡) and turn on all the lamps. Then flip the Timed Bell Lever to race into the Clock Lobby!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_switch')) return `Bring the Lab Fuse from ${f1.name} to the Circuit Board (⚡) in the top-left!`;
            return 'Flip the Timed Bell Lever (🎚️) at the top-right and dash east through the open archway!';
          }
        }
      ]
    },
    {
      id: 'lobby',
      name: "Principal's Clock Lobby",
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
          id: 'lobby_to_lab',
          col: 0,
          row: 4,
          label: 'Science Lab',
          toRoom: 'lab',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'school_grand_exit',
          col: 13,
          row: 4,
          label: 'FRONT EXIT',
          isExit: true,
          lock: {
            allPuzzles: ['p_magic', 'p_deduction', 'p_switch', 'p_clock', 'p_jigsaw'],
            hintText: 'The Front School Doors unlock once all 5 Mystery School puzzles are solved!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_lobby_clock',
          col: 7,
          row: 2,
          name: 'Dismissal Bell Clock',
          icon: '🕰️',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'DING-DONG! The dismissal clock chimes down the hall!'
        },
        {
          id: 'obj_school_mural',
          col: 7,
          row: 6,
          name: 'School Campus Mural',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'The campus mural snaps back into place — the Front Exit clicks open!'
        }
      ],
      npcs: lobbyNpcs
    }
  ];

  return {
    id: 'school',
    title: 'Mystery School After-Hours',
    subtitle: `Your School Friends (${friends.length}) · 4 Rooms`,
    theme: 'school',
    seed,
    startRoomId: 'homeroom',
    castNames: friends.map((f) => f.name),
    description: `Team up with ${castListText} after Mystery Club! Solve chalkboard magic squares, crack locker deduction codes, wire science circuits, and ring the dismissal bell!`,
    introJournal: `You and your friends (${castListText}) got locked in after Mystery Club! Work together across Homeroom 4B, the Secret Library, Science Lab, and Clock Lobby to unlock the Front Doors.`,
    endingStory: `DING-DONG! The big front doors burst open to golden afternoon sunshine! ${castListText} all high-five you and present the Golden School Bell Trophy for leading the greatest after-hours escape ever!`,
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.solvedPuzzles.has('p_magic') || !s.flags.has('school_desks_aligned')) {
        return `Solve ${f0.name}'s Chalkboard Magic Square & push both Rolling Desks onto the star mats!`;
      }
      if (!s.flags.has('traded_friend_1') || !s.solvedPuzzles.has('p_deduction')) {
        return `Find ${f1.name}'s Hall Pass under the cushion & crack the Library Locker Padlock!`;
      }
      if (!s.solvedPuzzles.has('p_switch')) {
        return `Power up ${f2.name}'s Science Lab Circuit Board with the Lab Fuse!`;
      }
      if (s.solvedPuzzles.size < 5) {
        return 'Pull the Timed Bell Lever to enter the Clock Lobby, set the Clock, and restore the Mural!';
      }
      return 'All 5 school locks solved! Walk out the shining Front Exit!';
    }
  };
}
