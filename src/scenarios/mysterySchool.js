/**
 * Scenario 3: Mystery School After-Hours (Customizable School Friends!)
 * Dynamically weaves Zoya's 3-5 entered school friend names, roles, and portraits
 * into all 4 rooms · 10 varied puzzles & tricks + treats, liftables, timed bell lever, and trades.
 */

import { DEFAULT_SCHOOL_FRIENDS, FRIEND_ROLES } from '../types.js';
import {
  createRng,
  buildMagicSquarePuzzle,
  buildRiddlePuzzle,
  buildDeductionLockPuzzle,
  buildOrderLogicPuzzle,
  buildCipherPuzzle,
  buildSwitchboardPuzzle,
  buildBalanceScalePuzzle,
  buildClockPuzzle,
  buildTargetMathPuzzle,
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
    // Room 1: Homeroom 4B (2 puzzles + Rolling Desks plate trick + Strawberry Cupcake treat)
    p_magic: buildMagicSquarePuzzle(rng, difficulty, {
      title: `${f0.name}'s Chalkboard Magic Square`,
      storyPrompt: `${f0.name} spotted a secret math-trick grid on the chalkboard! Fill the missing squares so every row, column, and diagonal adds up to`
    }),
    p_riddle_1: buildRiddlePuzzle(rng, difficulty, {
      title: "Teacher's Desk Riddle Note",
      pools: {
        cozy: [
          {
            q: 'I have hands that move around all day, a round face with twelve numbers, yet I can never wave hello. What am I?',
            choices: ['Clock', 'Chalkboard', 'Backpack', 'Eraser'],
            answers: ['clock'],
            hint1: 'Look right above the chalkboard in Homeroom 4B!'
          },
          {
            q: 'I get shorter and shorter the more you write with me on paper, and my pink hat erases mistakes! What am I?',
            choices: ['Pencil', 'Ruler', 'Notebook', 'Globe'],
            answers: ['pencil'],
            hint1: 'Every student keeps one inside their pencil box!'
          }
        ],
        detective: [
          {
            q: 'I am full of keys, yet I cannot open a single classroom door; I sing when touched, yet I have no voice of my own. What am I?',
            answers: ['piano', 'keyboard'],
            hint1: 'Think of the music room instrument with black and white keys!'
          },
          {
            q: 'What starts with T, is filled with T, and ends in T?',
            answers: ['teapot'],
            hint1: 'Think of the letter T... and hot tea inside a pot!'
          }
        ],
        sherlock: [
          {
            q: 'I have cities, rivers, and oceans all drawn inside one round spinning sphere, yet not a single house, drop of water, or person lives on me. What am I?',
            answers: ['globe', 'map'],
            hint1: 'Look on the teacher\'s desk in geography class — you can spin it with one finger!'
          },
          {
            q: 'If 5 mystery-club students take 5 minutes to solve 5 riddles each, how many minutes does it take 100 students to solve 100 riddles (one riddle per student, wait: 1 riddle per student)? Wait: if 5 students each solve 1 riddle in 5 minutes, how long does it take 50 students working side-by-side to solve 50 riddles?',
            answers: ['5', 'five', '5 minutes'],
            hint1: 'Each student works on their own riddle at the exact same time!'
          }
        ]
      }
    }),

    // Room 2: Secret Library (3 puzzles + Golden Hall Pass trade)
    p_deduction: buildDeductionLockPuzzle(rng, difficulty, {
      title: 'Secret Library Locker Padlock',
      storyPrompt: `${f1.name} found the hidden club locker! Use pure logic on the clue notes taped to the locker to dial the exact 3-digit code.`
    }),
    p_order_1: buildOrderLogicPuzzle(rng, difficulty, {
      title: 'Encyclopedia Shelf Lineup',
      storyPrompt: 'Four secret reference books unlock the library latch when placed in exact order (Slots 1–4)!',
      items: [
        { id: 'b0', name: 'Math Atlas', icon: '📘' },
        { id: 'b1', name: 'Botany Book', icon: '📗' },
        { id: 'b2', name: 'History Log', icon: '📙' },
        { id: 'b3', name: 'Art Album', icon: '📕' }
      ]
    }),
    p_cipher: buildCipherPuzzle(rng, difficulty, {
      title: 'Bookmark Secret Cipher',
      storyPrompt: 'A coded bookmark inside the mystery shelf reveals the password to the Science Lab!',
      words: ['RECESS', 'LIBRARY', 'SCIENCE', 'PUZZLE', 'SCHOOL']
    }),

    // Room 3: Inventor's Science Lab (2 puzzles + Timed Bell Lever)
    p_switch: buildSwitchboardPuzzle(rng, difficulty, {
      title: "Inventor's Lab Circuit Board",
      storyPrompt: `${f2.name}'s fuse powered up the board! Flip the linked breaker switches ON and OFF until every lab lamp glows bright gold!`,
      labels: ['1', '2', '3', '4', '5']
    }),
    p_scale: buildBalanceScalePuzzle(rng, difficulty, {
      title: 'Chemistry Beaker Scale',
      symbols: ['⚗️', '🧲', '🔬'],
      names: ['Blue Beaker', 'Horseshoe Magnet', 'Prism Lens']
    }),

    // Room 4: Principal's Clock Lobby (3 puzzles -> Front Exit)
    p_clock: buildClockPuzzle(rng, difficulty, {
      title: "Principal's Dismissal Clock",
      storyPrefix: 'Ring the dismissal bell by setting the Lobby Clock!'
    }),
    p_math_1: buildTargetMathPuzzle(rng, difficulty, {
      title: 'Trophy Case Combination Trick',
      storyPrompt: 'Combine the numbered brass plaques inside the trophy case to hit the secret code!',
      tokens: '🏅'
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
      fp: { x: 86, y: 66 },
      pitch: 470,
      trade: {
        wantsItemId: 'cupcake',
        wantsLabel: '🧁 Strawberry Cupcake',
        rewardJournal: {
          title: `${f3.name}'s Thank-You Clue`,
          text: `${f3.name} cheers: "Yum, strawberry frosting! Remember: in the Trophy Case Math Trick, test multiplying or adding the largest cards first!"`
        },
        thanksText: `WAIT — is that a Strawberry Cupcake?! You are the best friend EVER!! Let's solve the Dismissal Clock, the Trophy Case Math Trick, and the Campus Mural so we can all celebrate outside!`
      },
      getDialogue: (s, { canTrade }) => {
        if (canTrade) {
          return { text: `Ooh, is that a Strawberry Cupcake from Homeroom 4B?!` };
        }
        const total = Object.keys(puzzles).length;
        if (s.solvedPuzzles.size >= total) {
          return { text: `WE DID IT!! Every bell and lock is open! Let's run out the shining Front Exit together!` };
        }
        return {
          text: `Hey! I made it to the Principal's Clock Lobby! Solve the Dismissal Clock (🕰️), Trophy Case Trick (🏅), and Campus Mural (🖼️). (${s.solvedPuzzles.size}/${total} solved)`
        };
      },
      getHint: (s) => {
        if (!s.solvedPuzzles.has('p_clock')) return 'Check the Dismissal Bell Clock (🕰️) on the left!';
        if (!s.solvedPuzzles.has('p_math_1')) return 'Try the Trophy Case Combination Trick (🏅) in the middle!';
        if (!s.solvedPuzzles.has('p_jigsaw')) return 'Restore the Painted Campus Mural (🖼️) on the wall!';
        return 'Walk right through the golden Front Exit!';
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
      fp: { x: 56, y: 74 },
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
      platesStationName: 'Align Rolling Desks',
      platesFp: { x: 52, y: 78 },
      platesPrompt: 'Slide both Rolling Desks (🪑) onto the two golden Star Mats (⭐) to unlock the Secret Library door!',
      platesRewardToast: 'CLICK! Both rolling desks snap onto the star mats!',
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
          fp: { x: 77, y: 50 },
          toRoom: 'library',
          toCol: 1,
          toRow: 4,
          lock: {
            flag: 'school_desks_aligned',
            allPuzzles: ['p_magic', 'p_riddle_1'],
            hintText: 'Locked! Solve the Chalkboard Magic Square, Teacher\'s Desk Riddle, AND align both Rolling Desks!'
          }
        }
      ],
      liftables: [
        {
          id: 'backpack_cubby',
          col: 11,
          row: 7,
          fp: { x: 91, y: 70 },
          name: 'Backpack Cubby',
          icon: '🎒',
          hiddenItem: {
            id: 'cupcake',
            name: 'Strawberry Cupcake',
            icon: '🧁',
            desc: 'A tasty frosted Mystery Club treat!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_teacher_desk',
          col: 2,
          row: 6,
          fp: { x: 24, y: 66 },
          name: "Teacher's Desk Riddle",
          icon: '🍎',
          puzzleId: 'p_riddle_1',
          alwaysLabel: true,
          rewardToast: 'Teacher\'s Desk Riddle solved!'
        },
        {
          id: 'obj_chalkboard',
          col: 2,
          row: 2,
          fp: { x: 46, y: 34 },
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
          fp: { x: 64, y: 60 },
          pitch: 490,
          getDialogue: (s) => {
            if (s.flags.has('school_desks_aligned') && s.solvedPuzzles.has('p_magic') && s.solvedPuzzles.has('p_riddle_1')) {
              return { text: `Awesome teamwork! Head right into the Secret Library — ${f1.name} is waiting by the hidden club locker!` };
            }
            return {
              text: `Uh-oh, we stayed late for Mystery Club and the school doors locked! Solve the Chalkboard Magic Square (🧮), the Teacher's Desk Riddle (🍎), and align both Rolling Desks (🪑) onto the star mats!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_magic')) return 'Check the Chalkboard (🧮) — center cell = Magic Sum ÷ 3!';
            if (!s.solvedPuzzles.has('p_riddle_1')) return 'Inspect the Teacher\'s Desk (🍎) on the left for a riddle!';
            if (!s.flags.has('school_desks_aligned')) return 'Align both Rolling Desks (🪑) onto the golden Star Mats!';
            return `Enter the Secret Library door to meet ${f1.name}!`;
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
          label: '← Homeroom 4B',
          fp: { x: 10, y: 84 },
          toRoom: 'homeroom',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'lib_to_lab',
          col: 7,
          row: 0,
          label: 'Science Lab',
          fp: { x: 56, y: 50 },
          toRoom: 'lab',
          toCol: 7,
          toRow: 7,
          lock: {
            allPuzzles: ['p_deduction', 'p_order_1', 'p_cipher'],
            hintText: 'Locked! Solve the Book Stack Lineup, Bookmark Cipher, and Club Locker Padlock!'
          }
        }
      ],
      liftables: [
        {
          id: 'reading_mat',
          col: 11,
          row: 6,
          fp: { x: 82, y: 78 },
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
          id: 'obj_book_stack',
          col: 2,
          row: 2,
          fp: { x: 23, y: 46 },
          name: 'Encyclopedia Shelf',
          icon: '📚',
          puzzleId: 'p_order_1',
          alwaysLabel: true,
          rewardToast: 'Encyclopedias sorted cleanly!'
        },
        {
          id: 'obj_bookmark_cipher',
          col: 5,
          row: 2,
          fp: { x: 40, y: 46 },
          name: 'Coded Bookmark',
          icon: '🔖',
          puzzleId: 'p_cipher',
          alwaysLabel: true,
          rewardToast: 'Bookmark cipher cracked!'
        },
        {
          id: 'obj_locker_lock',
          col: 11,
          row: 2,
          fp: { x: 76, y: 48 },
          name: 'Club Locker Padlock',
          icon: '🔐',
          puzzleId: 'p_deduction',
          alwaysLabel: true,
          rewardToast: 'Snap! The club locker sprang open!'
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
          fp: { x: 34, y: 72 },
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
            thanksText: `My Golden Hall Pass! Thank you!! Here — take this Glowing Lab Fuse for ${f2.name}'s Science Lab Circuit Board!`
          },
          getDialogue: (s, { canTrade, tradeDone }) => {
            if (tradeDone) {
              return { text: `Bring that Glowing Lab Fuse to ${f2.name} in the Science Lab once all 3 Library puzzles are solved!` };
            }
            if (canTrade) {
              return { text: `Whoa, you found my Golden Hall Pass! Trade it for this Glowing Lab Fuse?` };
            }
            return {
              text: `Psst! Lift the Reading Corner Cushion (🛋️) on the bottom-right to find my Golden Hall Pass — I'll trade you a Lab Fuse! Also solve the Encyclopedia Shelf (📚), Coded Bookmark (🔖), and Locker Padlock (🔐)!`
            };
          },
          getHint: (s) => {
            if (!s.flags.has('traded_friend_1')) return 'Lift the Reading Corner Cushion (🛋️) in the bottom-right corner for the Golden Hall Pass!';
            if (!s.solvedPuzzles.has('p_order_1')) return 'Sort the Encyclopedia Shelf (📚) on the left!';
            if (!s.solvedPuzzles.has('p_cipher')) return 'Decode the Coded Bookmark (🔖) on the center bookshelf!';
            if (!s.solvedPuzzles.has('p_deduction')) return 'Crack the Club Locker Padlock (🔐) on the right!';
            return `Enter the Science Lab archway to meet ${f2.name}!`;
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
          fp: { x: 68, y: 44 },
          name: 'Timed Bell Lever',
          timed: true,
          message: 'BRRRING! The lobby security shutter lifts — enter the Clock Lobby before it drops!'
        }
      ],
      doors: [
        {
          id: 'lab_to_lib',
          col: 7,
          row: 8,
          label: '← Library',
          fp: { x: 14, y: 84 },
          toRoom: 'library',
          toCol: 7,
          toRow: 1
        },
        {
          id: 'lab_to_lobby',
          col: 13,
          row: 4,
          label: 'Clock Lobby',
          fp: { x: 80, y: 50 },
          toRoom: 'lobby',
          toCol: 1,
          toRow: 4,
          lock: {
            switchId: 'sw_school_bell',
            allPuzzles: ['p_switch', 'p_scale'],
            hintText: 'Security shutter down! Solve the Lab Circuit Board & Beaker Scale, then pull the Timed Bell Lever!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_lab_circuit',
          col: 4,
          row: 2,
          fp: { x: 28, y: 40 },
          name: 'Lab Circuit Board',
          icon: '⚡',
          requiresItem: 'lab_fuse',
          missingItemMessage: `The circuit board has no power! Trade the Golden Hall Pass with ${f1.name} in the Library for a Glowing Lab Fuse.`,
          unlockMessage: 'BZZT! The Glowing Lab Fuse clicks in — now switch on every lamp!',
          puzzleId: 'p_switch',
          alwaysLabel: true,
          rewardToast: 'All lab circuits glow bright gold!'
        },
        {
          id: 'obj_lab_scale',
          col: 7,
          row: 4,
          fp: { x: 48, y: 60 },
          name: 'Chemistry Beaker Scale',
          icon: '⚖️',
          puzzleId: 'p_scale',
          alwaysLabel: true,
          rewardToast: 'Beaker weights balanced cleanly!'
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
          fp: { x: 24, y: 74 },
          pitch: 370,
          getDialogue: (s) => {
            if (s.solvedPuzzles.has('p_switch') && s.solvedPuzzles.has('p_scale')) {
              return { text: `Genius lab work! Now pull the Timed Bell Lever on the pillar and step into the Principal's Clock Lobby!` };
            }
            return {
              text: `Welcome to the Inventor's Lab! Plug ${f1.name}'s Lab Fuse into the Circuit Board (⚡) and balance the Chemistry Beaker Scale (⚖️)!`
            };
          },
          getHint: (s) => {
            if (!s.solvedPuzzles.has('p_switch')) return `Bring the Lab Fuse from ${f1.name} to the Circuit Board (⚡)!`;
            if (!s.solvedPuzzles.has('p_scale')) return 'Solve the Chemistry Beaker Scale (⚖️) on the lab bench!';
            return 'Flip the Timed Bell Lever (🎚️) on the right pillar and enter the Clock Lobby!';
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
          label: '← Science Lab',
          fp: { x: 10, y: 84 },
          toRoom: 'lab',
          toCol: 12,
          toRow: 4
        },
        {
          id: 'school_grand_exit',
          col: 13,
          row: 4,
          label: 'FRONT EXIT',
          fp: { x: 72, y: 50 },
          isExit: true,
          lock: {
            allPuzzles: Object.keys(puzzles),
            hintText: 'The Front School Doors unlock once all 10 Mystery School puzzles are solved!'
          }
        }
      ],
      objects: [
        {
          id: 'obj_lobby_clock',
          col: 4,
          row: 2,
          fp: { x: 24, y: 40 },
          name: 'Dismissal Bell Clock',
          icon: '🕰️',
          puzzleId: 'p_clock',
          alwaysLabel: true,
          rewardToast: 'DING-DONG! The dismissal clock chimes down the hall!'
        },
        {
          id: 'obj_trophy_math',
          col: 7,
          row: 2,
          fp: { x: 40, y: 54 },
          name: 'Trophy Case Trick',
          icon: '🏅',
          puzzleId: 'p_math_1',
          alwaysLabel: true,
          rewardToast: 'Trophy case latch snapped open!'
        },
        {
          id: 'obj_school_mural',
          col: 7,
          row: 6,
          fp: { x: 55, y: 36 },
          name: 'School Campus Mural',
          icon: '🖼️',
          puzzleId: 'p_jigsaw',
          alwaysLabel: true,
          rewardToast: 'The campus mural snaps back into place!'
        }
      ],
      npcs: lobbyNpcs
    }
  ];

  return {
    id: 'school',
    title: 'Mystery School After-Hours',
    subtitle: `Your School Friends (${friends.length}) · 4 Rooms · 10 Puzzles`,
    theme: 'school',
    seed,
    startRoomId: 'homeroom',
    castNames: friends.map((f) => f.name),
    description: `Team up with ${castListText} after Mystery Club! Solve magic squares, riddles, locker codes, circuits, beaker scales, dismissal clocks & the campus mural.`,
    introJournal: `You and your friends (${castListText}) got locked in after Mystery Club! Solve every riddle, trick, and treat trade across all 4 school rooms.`,
    endingStory: `DING-DONG! The big front doors burst open to golden afternoon sunshine! ${castListText} all high-five you and present the Golden School Bell Trophy!`,
    puzzles,
    rooms,
    getObjective: (s) => {
      if (!s.flags.has('school_desks_aligned') || !['p_magic', 'p_riddle_1'].every((id) => s.solvedPuzzles.has(id))) {
        return `Solve ${f0.name}'s Chalkboard Magic Square, Teacher's Riddle & align both Rolling Desks!`;
      }
      if (!s.flags.has('traded_friend_1') || !['p_deduction', 'p_order_1', 'p_cipher'].every((id) => s.solvedPuzzles.has(id))) {
        return `Find ${f1.name}'s Hall Pass & solve the Library Shelves, Bookmark Cipher & Locker Padlock!`;
      }
      if (!['p_switch', 'p_scale'].every((id) => s.solvedPuzzles.has(id))) {
        return `Power up ${f2.name}'s Lab Circuit Board & balance the Chemistry Beaker Scale!`;
      }
      if (s.solvedPuzzles.size < Object.keys(puzzles).length) {
        return 'Solve the Dismissal Clock, Trophy Case Trick & Campus Mural in the Clock Lobby!';
      }
      return 'All 10 school locks solved! Walk out the shining Front Exit!';
    }
  };
}
