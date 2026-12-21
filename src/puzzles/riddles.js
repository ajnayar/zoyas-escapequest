/**
 * Rich, non-repeating Riddle & Brainteaser Vault for Zoya's EscapeQuest.
 * Organized by difficulty (cozy / detective / sherlock) and world theme,
 * with enough variety so back-to-back replays feel fresh every single time.
 */

export const RIDDLE_VAULT = {
  wizard: {
    cozy: [
      {
        id: 'wz_c1',
        q: 'I have pages full of spells and stories, a leather spine, yet no bones at all. What am I?',
        choices: ['Spellbook', 'Broomstick', 'Cauldron', 'Owl'],
        answers: ['spellbook', 'book'],
        hint1: 'Hermione carries me everywhere to study magic!'
      },
      {
        id: 'wz_c2',
        q: 'I fly silently through the midnight sky delivering wizard mail with big round golden eyes. What am I?',
        choices: ['Owl', 'Bat', 'Feather', 'Cloud'],
        answers: ['owl'],
        hint1: 'Harry\'s snowy pet Hedwig is one!'
      },
      {
        id: 'wz_c3',
        q: 'I wear a pointed brim, sit atop new students\' heads, and sing out which castle house they belong to! What am I?',
        choices: ['Sorting Hat', 'Magic Wand', 'Velvet Cloak', 'Quill'],
        answers: ['sorting hat', 'hat'],
        hint1: 'You wear me on your head during the Hogwarts feast!'
      },
      {
        id: 'wz_c4',
        q: 'I have no legs to stand on, yet I sweep across the sky when a wizard holds my wooden handle tight. What am I?',
        choices: ['Broomstick', 'Lantern', 'Mirror', 'Tapestry'],
        answers: ['broomstick', 'broom'],
        hint1: 'Quidditch seekers ride me high above the pitch!'
      },
      {
        id: 'wz_c5',
        q: 'I bubble and steam over a dungeon fire with three iron legs, brewing shimmering potions inside my belly. What am I?',
        choices: ['Cauldron', 'Goblet', 'Clock', 'Trunk'],
        answers: ['cauldron', 'pot'],
        hint1: 'Ron hid his Fizzing Sherbet right underneath my lid!'
      },
      {
        id: 'wz_c6',
        q: 'I glow bright when you whisper "Lumos!" at my wooden tip, though I am not a candle or a lamp. What am I?',
        choices: ['Wand', 'Chalk', 'Compass', 'Key'],
        answers: ['wand', 'magic wand'],
        hint1: 'Every witch and wizard picks one at Ollivanders!'
      }
    ],
    detective: [
      {
        id: 'wz_d1',
        q: 'I eat wax to stay tall and bright, yet a single strong puff of wind makes me vanish in smoke. What am I?',
        answers: ['flame', 'candle', 'fire'],
        hint1: 'Look atop the brass candlesticks lighting the castle study!'
      },
      {
        id: 'wz_d2',
        q: 'I fly without wings, roar around castle turrets, and whisper through tall trees, yet nobody has ever seen my face. What am I?',
        answers: ['wind', 'breeze', 'air'],
        hint1: 'Broomsticks soar right into me!'
      },
      {
        id: 'wz_d3',
        q: 'I reflect every wizard who stands before me, show your smile when you smile, yet never speak a word of my own. What am I?',
        answers: ['mirror'],
        hint1: 'Think of the Mirror of Erised!'
      },
      {
        id: 'wz_d4',
        q: 'The more of me there is in a dark dungeon, the less you can see with your own two eyes. What am I?',
        answers: ['darkness', 'dark'],
        hint1: 'Cast Lumos to chase me away!'
      },
      {
        id: 'wz_d5',
        q: 'I have wings that carry no feathers, gold that buys no bread, and I dart faster than any Seeker\'s eye. What am I?',
        answers: ['snitch', 'golden snitch'],
        hint1: 'Catch me to win 150 points in Quidditch!'
      }
    ],
    sherlock: [
      {
        id: 'wz_s1',
        q: 'A wizard brews a doubling potion that doubles its volume every minute. At 12:00 midnight the cauldron is completely full. At what time was it exactly ONE-QUARTER full?',
        answers: ['11:58', '1158'],
        hint1: 'Step backwards 1 minute to 11:59 (half full), then one more minute!'
      },
      {
        id: 'wz_s2',
        q: 'Pronounced as one letter, written with three; two letters there are, and two only in me. I am double, I am single, I am black, blue, and gray; read from both ends, the same either way. What am I?',
        answers: ['eye'],
        hint1: 'It sounds like "I", is a 3-letter palindrome, and lets you see!'
      },
      {
        id: 'wz_s3',
        q: 'Three enchanted owls sit in a row: Hedwig, Errol, and Pigwidgeon. Hedwig is not next to Pigwidgeon. Errol is to the left of Hedwig. Which owl sits in the middle?',
        answers: ['errol'],
        hint1: 'Try placing Errol between Pigwidgeon and Hedwig — does that satisfy both clues?'
      },
      {
        id: 'wz_s4',
        q: 'Two wizards, Hermione and Ron, weigh 110 pounds together. Hermione weighs 10 pounds more than Ron. How many pounds does Ron weigh?',
        answers: ['50', '50 pounds'],
        hint1: 'Be careful not to guess 55 and 45 (difference 10 -> sum 100)! Subtract 10 from 110, then divide by 2.'
      }
    ]
  },

  smuggler: {
    cozy: [
      {
        id: 'sm_c1',
        q: 'I have a tiny spinning needle that always points North, helping sailors find their way home across the waves. What am I?',
        choices: ['Compass', 'Anchor', 'Lantern', 'Bucket'],
        answers: ['compass'],
        hint1: 'George dropped hers right under the folded boat sail!'
      },
      {
        id: 'sm_c2',
        q: 'I shine out from a tall coastal tower at night to warn ships away from hidden rocks. What am I?',
        choices: ['Lighthouse', 'Spyglass', 'Barrel', 'Seagull'],
        answers: ['lighthouse', 'beacon'],
        hint1: 'It has "light" and "house" in its name!'
      },
      {
        id: 'sm_c3',
        q: 'Sailors drop me heavy into the sea on a thick iron chain to keep their boat from drifting away. What am I?',
        choices: ['Anchor', 'Paddle', 'Telescope', 'Hammock'],
        answers: ['anchor'],
        hint1: 'I am shaped like a giant metal hook!'
      },
      {
        id: 'sm_c4',
        q: 'I have cities without people, oceans without water, and a big red X marking buried treasure! What am I?',
        choices: ['Map', 'Journal', 'Coin', 'Shell'],
        answers: ['map', 'treasure map'],
        hint1: 'Explorers unfold me to find Kirrin Castle!'
      },
      {
        id: 'sm_c5',
        q: 'Look through my shiny brass glass tube and far-away cliffs seem right in front of your nose! What am I?',
        choices: ['Spyglass', 'Bell', 'Mirror', 'Kettle'],
        answers: ['spyglass', 'telescope'],
        hint1: 'Captains hold me up to one eye on deck!'
      }
    ],
    detective: [
      {
        id: 'sm_d1',
        q: 'I rise and fall twice each day beneath Kirrin Castle without ever climbing a staircase, pulled silently by the moon. What am I?',
        answers: ['tide', 'tides', 'ocean', 'sea'],
        hint1: 'Wait for me to go low before rowing into Kirrin Cove!'
      },
      {
        id: 'sm_d2',
        q: 'I have no legs, yet I race across the cove; I roar against the cliffs, yet I have no throat. What am I?',
        answers: ['wave', 'waves', 'sea', 'ocean'],
        hint1: 'Rowboats bob up and down on top of me!'
      },
      {
        id: 'sm_d3',
        q: 'Throw me overboard when you need to stay put, and pull me back aboard when you want to sail away. What am I?',
        answers: ['anchor'],
        hint1: 'Heavy iron hook on a ship!'
      },
      {
        id: 'sm_d4',
        q: 'I have teeth that never bite, a bow that shoots no arrow, and I unlock rusted smuggler chests. What am I?',
        answers: ['key'],
        hint1: 'Keep me safe in your satchel!'
      }
    ],
    sherlock: [
      {
        id: 'sm_s1',
        q: 'A rowboat\'s rope ladder has 6 rungs, 1 foot apart, with the bottom rung touching the sea at low tide. If the tide rises 3 feet, how many rungs are underwater now?',
        answers: ['1', 'one'],
        hint1: 'The boat floats ON the water — so as the tide rises, the boat and its ladder rise too!'
      },
      {
        id: 'sm_s2',
        q: 'Feed me air and I grow round and swift across the sea; take my wind away and I droop quietly on deck. What am I?',
        answers: ['sail', 'sails'],
        hint1: 'White canvas stretched on a mast!'
      },
      {
        id: 'sm_s3',
        q: 'Julian rows at 6 mph in still water. With a 2 mph tide helping him, how many hours does a 16-mile trip take?',
        answers: ['2', 'two', '2 hours'],
        hint1: 'Add his rowing speed (6) + the tide speed (2) = 8 mph, then divide 16 by 8!'
      },
      {
        id: 'sm_s4',
        q: 'I can be cracked, made, told, and played, and Anne writes her favorites in a tiny notebook to make Julian laugh. What am I?',
        answers: ['joke', 'jokes', 'riddle', 'riddles'],
        hint1: 'Think of something funny you tell friends!'
      }
    ]
  },

  school: {
    cozy: [
      {
        id: 'sc_c1',
        q: 'I have hands that move around all day and a round face with twelve numbers, yet I can never wave hello. What am I?',
        choices: ['Clock', 'Chalkboard', 'Backpack', 'Eraser'],
        answers: ['clock'],
        hint1: 'Look right above the green chalkboard!'
      },
      {
        id: 'sc_c2',
        q: 'I get shorter and shorter the more you write with me on paper, and my pink hat erases mistakes! What am I?',
        choices: ['Pencil', 'Ruler', 'Notebook', 'Globe'],
        answers: ['pencil'],
        hint1: 'Every student keeps one inside their pencil box!'
      },
      {
        id: 'sc_c3',
        q: 'I am black or dark green, hang wide on the classroom wall, and white chalk turns into math puzzles on my face. What am I?',
        choices: ['Chalkboard', 'Window', 'Locker', 'Bookcase'],
        answers: ['chalkboard', 'blackboard'],
        hint1: 'Teachers write lessons on me with chalk!'
      },
      {
        id: 'sc_c4',
        q: 'I have two straps for your shoulders and pockets full of notebooks, snacks, and secret club clues! What am I?',
        choices: ['Backpack', 'Desk', 'Bell', 'Lamp'],
        answers: ['backpack', 'bag', 'knapsack'],
        hint1: 'Check the colorful cubbies in Homeroom 4B!'
      },
      {
        id: 'sc_c5',
        q: 'I hold numbers from 0 to 12 along my wooden edge and help you draw perfectly straight lines! What am I?',
        choices: ['Ruler', 'Compass', 'Crayon', 'Stapler'],
        answers: ['ruler'],
        hint1: 'You use me in math and art class to measure!'
      }
    ],
    detective: [
      {
        id: 'sc_d1',
        q: 'I am full of keys, yet I cannot open a single classroom door; I sing when touched, yet I have no voice of my own. What am I?',
        answers: ['piano', 'keyboard'],
        hint1: 'Think of the music room instrument with black and white keys!'
      },
      {
        id: 'sc_d2',
        q: 'What starts with T, is filled with T, and ends in T?',
        answers: ['teapot'],
        hint1: 'Think of the letter T... and hot tea inside a pot!'
      },
      {
        id: 'sc_d3',
        q: 'What belongs to you alone, yet your school friends use it far more often than you do?',
        answers: ['name', 'your name'],
        hint1: 'Everyone calls out to you using it!'
      },
      {
        id: 'sc_d4',
        q: 'What has a spine and lots of leaves, yet is not alive and never grows outdoors?',
        answers: ['book', 'notebook', 'textbook'],
        hint1: 'Hundreds of me line the shelves in the Secret Library!'
      }
    ],
    sherlock: [
      {
        id: 'sc_s1',
        q: 'I have cities, rivers, and oceans all drawn inside one round spinning sphere, yet not a single house or drop of water lives on me. What am I?',
        answers: ['globe', 'map'],
        hint1: 'Spin me on the teacher\'s desk in geography class!'
      },
      {
        id: 'sc_s2',
        q: 'If 5 Mystery Club students each solve 1 riddle in 5 minutes working side-by-side, how many minutes does it take 50 students working side-by-side to solve 50 riddles?',
        answers: ['5', 'five', '5 minutes'],
        hint1: 'Every student solves their own riddle at the exact same time!'
      },
      {
        id: 'sc_s3',
        q: 'In a class shelf, Book A is twice as thick as Book B, and Book C is 3 cm thicker than Book B. Together all three books measure 23 cm. How many cm thick is Book B?',
        answers: ['5', '5 cm'],
        hint1: 'Let B = x: x + 2x + (x + 3) = 23 → 4x + 3 = 23!'
      },
      {
        id: 'sc_s4',
        q: 'What English word is spelled INCORRECTLY in every school dictionary?',
        answers: ['incorrectly'],
        hint1: 'Read the question literally — the word is printed right inside it!'
      }
    ]
  },

  pets: {
    cozy: [
      {
        id: 'pt_c1',
        q: 'I have four paws, a wagging tail that thumps when you come home, and I bark happily for squeaky balls! Who am I?',
        choices: ['Puppy', 'Goldfish', 'Turtle', 'Parrot'],
        answers: ['puppy', 'dog', 'poppy', 'miles'],
        hint1: 'Poppy and Miles are both playful ____!'
      },
      {
        id: 'pt_c2',
        q: 'I bounce high across the sunroom rug and go "SQUEAK!" whenever Poppy pounces on me. What am I?',
        choices: ['Ball', 'Pillow', 'Slipper', 'Spoon'],
        answers: ['ball', 'toy'],
        hint1: 'Lift the Velvet Sofa Cushion to find one!'
      },
      {
        id: 'pt_c3',
        q: 'Hoo-hoo! I follow Poppy and Miles everywhere in the bright sunshine, yet I disappear completely in the dark. What am I?',
        choices: ['Shadow', 'Cloud', 'Puddle', 'Blanket'],
        answers: ['shadow'],
        hint1: 'Look down on the sunny grass when you walk outside!'
      },
      {
        id: 'pt_c4',
        q: 'Hoo-hoo! I have four legs and a soft flat back, Poppy naps right on top of me, yet I can never walk across the room. What am I?',
        choices: ['Sofa', 'Squirrel', 'Kite', 'Clock'],
        answers: ['sofa', 'table', 'chair', 'bed'],
        hint1: 'A cozy piece of furniture with four legs!'
      },
      {
        id: 'pt_c5',
        q: 'I wear a golden nametag around a furry neck and jingle whenever Miles runs down the garden path. What am I?',
        choices: ['Collar', 'Whistle', 'Fence', 'Flowerpot'],
        answers: ['collar'],
        hint1: 'Poppy wears a coral one and Miles wears a teal one!'
      }
    ],
    detective: [
      {
        id: 'pt_d1',
        q: 'The more of them Poppy and Miles take on the garden trail, the more they leave behind. What are they?',
        answers: ['footsteps', 'pawprints', 'steps', 'tracks', 'prints'],
        hint1: 'Look behind a puppy walking across soft garden earth!'
      },
      {
        id: 'pt_d2',
        q: 'I speak without a mouth and hear without ears. I have no body, yet I answer right back when Miles barks in the stone pavilion. What am I?',
        answers: ['echo'],
        hint1: 'Shout "hello!" inside a stone courtyard and listen!'
      },
      {
        id: 'pt_d3',
        q: 'I am golden, crunchy, shaped like a bone, and disappear in two seconds flat whenever Poppy hears a jar lid pop. What am I?',
        answers: ['biscuit', 'treat', 'bone'],
        hint1: 'Look inside the Treat Pantry shelves!'
      },
      {
        id: 'pt_d4',
        q: 'I have bark on my outside, leaves in my crown, and Barnaby the Owl loves perching on my branches. What am I?',
        answers: ['tree', 'oak'],
        hint1: 'Not a dog\'s bark — a woody garden giant!'
      }
    ],
    sherlock: [
      {
        id: 'pt_s1',
        q: 'A garden pond doubles its lily-pad patch every single day. On Day 24, the entire pond is covered. On which day was the pond HALF covered?',
        answers: ['23', 'day 23', 'twenty three', 'twenty-three'],
        hint1: 'If it DOUBLES every day, step back just one day from Day 24!'
      },
      {
        id: 'pt_s2',
        q: 'Poppy has 3 treats and Miles has 7 treats. How many treats must Miles give Poppy so they both have the exact same amount?',
        answers: ['2', 'two'],
        hint1: 'Total = 10 treats, so each dog gets 5. Subtract 5 from 7!'
      },
      {
        id: 'pt_s3',
        q: 'Poppy finishes a garden lap every 4 minutes and Miles finishes every 6 minutes. If they start together at 12:00, after how many minutes do they cross the start line together again?',
        answers: ['12', 'twelve', '12 minutes'],
        hint1: 'Find the least common multiple of 4 and 6!'
      },
      {
        id: 'pt_s4',
        q: 'In the Pet Palace garden there are some puppies and some owls. Counting together there are 7 heads and 22 legs. How many puppies are there?',
        answers: ['4', 'four'],
        hint1: 'Each owl has 2 legs and each puppy has 4 legs. 7×2 = 14 legs baseline; the extra 8 legs belong to 8÷2 = 4 puppies!'
      }
    ]
  }
};
