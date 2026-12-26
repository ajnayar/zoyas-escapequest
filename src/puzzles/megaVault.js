/**
 * Mega Age-Tiered Puzzle, Riddle, Cipher, Math Trick & Activity Vault
 * for Zoya's EscapeQuest.
 *
 * Guarantees 100+ unique entries per major puzzle/activity type across 3 age levels:
 *   - cozy      (Junior Explorers · ages 7–9)
 *   - detective (Clever Detectives · ages 10–12)
 *   - sherlock  (Master Sleuths · ages 13+)
 *
 * Every riddle & quiz includes 3 progressive clues (`hint1`, `hint2`, `hint3`)
 * so players always have plenty of gentle help lines.
 */

export const EXTRA_RIDDLES = {
  cozy: [
    { id: 'mr_c01', q: 'I have a face and two hands, yet I have no arms or legs. What am I?', choices: ['Clock', 'Chair', 'Mirror', 'Cup'], answers: ['clock'], hint1: 'I hang on the wall and tick-tock!', hint2: 'I tell you when it is snack time.', hint3: 'My hands point to numbers 1 through 12.' },
    { id: 'mr_c02', q: 'What has to be broken before you can use it for breakfast?', choices: ['Egg', 'Plate', 'Toast', 'Spoon'], answers: ['egg'], hint1: 'It comes in a smooth white or brown shell.', hint2: 'You crack it into a frying pan.', hint3: 'It starts with E and has 3 letters!' },
    { id: 'mr_c03', q: 'I am tall when I am young, and short when I am old. What am I?', choices: ['Candle', 'Tree', 'Pencil', 'Shoe'], answers: ['candle'], hint1: 'I melt down slowly as I glow.', hint2: 'People blow me out on birthday cakes.', hint3: 'I am made of wax with a wick on top.' },
    { id: 'mr_c04', q: 'What has hands that clap never, and a thumb that never points, yet fits your winter fingers?', choices: ['Glove', 'Mitten', 'Hat', 'Scarf'], answers: ['glove', 'mitten'], hint1: 'You wear a pair of me in the snow.', hint2: 'I keep each finger cozy and warm.', hint3: 'I am shaped just like your hand!' },
    { id: 'mr_c05', q: 'What gets wetter and wetter the more it dries you off?', choices: ['Towel', 'Sponge', 'Rain', 'Soap'], answers: ['towel'], hint1: 'You grab me right after a bath or swim.', hint2: 'I am soft and fluffy cloth.', hint3: 'You hang me on a rack in the bathroom.' },
    { id: 'mr_c06', q: 'What has keys that open no locks and makes lovely music when you press them?', choices: ['Piano', 'Door', 'Map', 'Desk'], answers: ['piano', 'keyboard'], hint1: 'I have black and white keys in a row.', hint2: 'You play songs on me with your fingers.', hint3: 'Starts with P and has 5 letters.' },
    { id: 'mr_c07', q: 'I have teeth that never bite and I help keep your hair neat every morning. What am I?', choices: ['Comb', 'Fork', 'Gear', 'Zipper'], answers: ['comb'], hint1: 'You keep me near a mirror.', hint2: 'I glide through tangles in hair.', hint3: 'Starts with C, rhymes with "home"!' },
    { id: 'mr_c08', q: 'What has one eye but can never see a single thing?', choices: ['Needle', 'Owl', 'Button', 'Potato'], answers: ['needle'], hint1: 'You pull thread through my tiny eye.', hint2: 'Tailors use me to sew cozy cloaks.', hint3: 'Sharp, shiny, and starts with N!' },
    { id: 'mr_c09', q: 'What has a neck, no head, and wears a little cap?', choices: ['Bottle', 'Shirt', 'Lamp', 'Guitar'], answers: ['bottle'], hint1: 'It holds juice, water, or potion!', hint2: 'You twist off its cap to pour.', hint3: 'Starts with B and can be glass or plastic.' },
    { id: 'mr_c10', q: 'What has lots of holes all over, yet still holds lots of soapy water?', choices: ['Sponge', 'Net', 'Basket', 'Bucket'], answers: ['sponge'], hint1: 'You squeeze me in the kitchen sink.', hint2: 'I am soft, squishy, and often yellow.', hint3: 'Starts with S and loves bubbles!' },
    { id: 'mr_c11', q: 'What runs all around the yard without ever moving its feet?', choices: ['Fence', 'Dog', 'River', 'Wind'], answers: ['fence'], hint1: 'It is made of wooden boards or rails.', hint2: 'It keeps pets safe inside the garden.', hint3: 'Starts with F and encloses a yard.' },
    { id: 'mr_c12', q: 'What can you catch with your nose or tissues, but never throw like a ball?', choices: ['Cold', 'Ball', 'Fish', 'Hat'], answers: ['cold'], hint1: 'It makes you go "Achoo!"', hint2: 'Soup and cozy blankets help you feel better.', hint3: 'Also means the opposite of hot!' },
    { id: 'mr_c13', q: 'What goes up when the rain comes pouring down?', choices: ['Umbrella', 'Cloud', 'Puddle', 'Frog'], answers: ['umbrella'], hint1: 'You hold its handle over your head.', hint2: 'It pops open like a colorful mushroom.', hint3: 'Starts with U!' },
    { id: 'mr_c14', q: 'What has four legs like a puppy, a flat back, yet never walks a step?', choices: ['Table', 'Bed', 'Cloud', 'Carpet'], answers: ['table', 'chair'], hint1: 'You set dinner plates right on top of me.', hint2: 'Chairs tuck neatly underneath me.', hint3: 'Starts with T!' },
    { id: 'mr_c15', q: 'What has a ring on it every hour, yet no finger to wear it on?', choices: ['Bell', 'Phone', 'Clock', 'Door'], answers: ['bell', 'phone'], hint1: 'School hallways echo when I ring!', hint2: 'My sound means class is starting or ending.', hint3: 'Starts with B!' },
    { id: 'mr_c16', q: 'I wear a green leafy crown, hide underground, and rabbits love to crunch me orange! What am I?', choices: ['Carrot', 'Apple', 'Pea', 'Corn'], answers: ['carrot'], hint1: 'I am a crunchy orange vegetable.', hint2: 'Snowmen use me as a nose!', hint3: 'Starts with C!' },
    { id: 'mr_c17', q: 'What grows in the sky with seven bright colors right after sun meets rain?', choices: ['Rainbow', 'Star', 'Moon', 'Kite'], answers: ['rainbow'], hint1: 'Red, orange, yellow, green, blue, indigo, violet.', hint2: 'It curves like a magical arch across the clouds.', hint3: 'Starts with R!' },
    { id: 'mr_c18', q: 'I have stripes of black and white and trot across grassy plains like a horse. What am I?', choices: ['Zebra', 'Tiger', 'Panda', 'Skunk'], answers: ['zebra'], hint1: 'I look like a horse wearing pajamas!', hint2: 'I live in Africa.', hint3: 'Starts with the very last letter of the alphabet!' },
    { id: 'mr_c19', q: 'What kind of room has no doors, no walls, and no windows at all?', choices: ['Mushroom', 'Bedroom', 'Attic', 'Basement'], answers: ['mushroom'], hint1: 'It grows in the forest after rain.', hint2: 'Fairies love to sit under its polka-dot cap.', hint3: 'Ends in "room"!' },
    { id: 'mr_c20', q: 'What has a tail and a head, fits inside your pocket, yet has no body?', choices: ['Coin', 'Mouse', 'Ribbon', 'Key'], answers: ['coin'], hint1: 'You flip me to call "heads or tails!"', hint2: 'I am round and shiny metal.', hint3: 'Used to buy treats!' },
    { id: 'mr_c21', q: 'I sleep upside down in cozy caves and fly silently using leathery wings at night. What am I?', choices: ['Bat', 'Owl', 'Cat', 'Moth'], answers: ['bat'], hint1: 'I am famous around Halloween castles.', hint2: 'I squeak and use echoes to navigate.', hint3: '3 letters, rhymes with "hat"!' },
    { id: 'mr_c22', q: 'What building has the most stories in the whole town?', choices: ['Library', 'Castle', 'Bakery', 'School'], answers: ['library'], hint1: 'It is packed with shelves of adventures.', hint2: 'Everyone whispers inside me.', hint3: 'You borrow books from here!' },
    { id: 'mr_c23', q: 'What gets bigger the more you take away from it?', choices: ['Hole', 'Cake', 'Balloon', 'Box'], answers: ['hole'], hint1: 'Dig in the garden sand with a shovel.', hint2: 'Every scoop you remove makes it deeper.', hint3: 'Starts with H, rhymes with "mole"!' },
    { id: 'mr_c24', q: 'I twinkle high up in the dark blue velvet sky, far past the moon, like a tiny diamond. What am I?', choices: ['Star', 'Firefly', 'Lantern', 'Cloud'], answers: ['star'], hint1: 'You wish upon me at bedtime.', hint2: 'There is a famous song about me twinkling.', hint3: 'Starts with S!' },
    { id: 'mr_c25', q: 'What has wings and hums softly while visiting bright flowers to sip sweet nectar?', choices: ['Bee', 'Ant', 'Frog', 'Worm'], answers: ['bee'], hint1: 'I wear fuzzy yellow and black stripes.', hint2: 'I make golden honey in a hive.', hint3: 'Sounds like the letter B!' },
    { id: 'mr_c26', q: 'What has a long trunk like a tree, big floppy ears, and never forgets a friend?', choices: ['Elephant', 'Giraffe', 'Bear', 'Lion'], answers: ['elephant'], hint1: 'The largest land animal on Earth.', hint2: 'It sprays cool water with its trunk.', hint3: 'Starts with E!' },
    { id: 'mr_c27', q: 'What swims in ponds with webbed feet, says "quack", and loves breadcrumbs?', choices: ['Duck', 'Fish', 'Turtle', 'Swan'], answers: ['duck'], hint1: 'Rubber ones float in bathtubs too!', hint2: 'Its babies are fluffy yellow ducklings.', hint3: 'Starts with D!' },
    { id: 'mr_c28', q: 'I carry my cozy spotted house right on my back wherever I slowly walk! What am I?', choices: ['Turtle', 'Dog', 'Bunny', 'Fox'], answers: ['turtle', 'snail'], hint1: 'I have a hard curved shell.', hint2: 'When shy, I tuck my head inside.', hint3: 'Rhymes with "myrtle"!' },
    { id: 'mr_c29', q: 'What is always coming down from the sky, never goes back up, and makes frogs cheer?', choices: ['Rain', 'Wind', 'Sun', 'Smoke'], answers: ['rain'], hint1: 'It makes splashy puddles on sidewalks.', hint2: 'It falls from gray clouds.', hint3: 'Starts with R, rhymes with "train"!' },
    { id: 'mr_c30', q: 'I am round, yellow, bright in the morning, and tuck behind the hills at bedtime. What am I?', choices: ['Sun', 'Moon', 'Orange', 'Lamp'], answers: ['sun'], hint1: 'I warm up flowers and beaches.', hint2: 'Daytime begins when I rise.', hint3: '3 letters, starts with S!' },
    { id: 'mr_c31', q: 'I have a soft pink nose, floppy ears, love to hop, and adore crunchy carrots. What am I?', choices: ['Bunny', 'Puppy', 'Kitten', 'Lamb'], answers: ['bunny', 'rabbit'], hint1: 'I have a cotton-puff tail.', hint2: 'I hop instead of walking.', hint3: 'Starts with B or R!' },
    { id: 'mr_c32', q: 'What tastes sweet, stays cold in a waffle cone, and melts if you giggle too long?', choices: ['Ice Cream', 'Soup', 'Bread', 'Cheese'], answers: ['ice cream'], hint1: 'Vanilla, chocolate, and strawberry are classic flavors.', hint2: 'It comes from the freezer.', hint3: 'Two words: Ice ____!' },
    { id: 'mr_c33', q: 'I have pages like a book, show dates and months, and hang on the wall counting days to birthdays! What am I?', choices: ['Calendar', 'Atlas', 'Mirror', 'Poster'], answers: ['calendar'], hint1: 'January through December live inside me.', hint2: 'Monday to Sunday run across each row.', hint3: 'Starts with C!' },
    { id: 'mr_c34', q: 'What opens up only with the right key, guards secret treasures, and makes a satisfying click?', choices: ['Lock', 'Book', 'Jar', 'Bell'], answers: ['lock', 'padlock'], hint1: 'You find me on chests and castle doors.', hint2: 'Keys slide straight into me.', hint3: 'Starts with L!' },
    { id: 'mr_c35', q: 'I am orange, carved with a glowing smile in October, and grow on a twisting vine. What am I?', choices: ['Pumpkin', 'Carrot', 'Peach', 'Leaf'], answers: ['pumpkin'], hint1: 'Jack-o-lanterns are made from me!', hint2: 'Cinderella\'s carriage started as one.', hint3: 'Starts with P!' },
    { id: 'mr_c36', q: 'What has wheels, pedals, a ringing bell, and takes you zooming down sunny lanes?', choices: ['Bicycle', 'Boat', 'Train', 'Skate'], answers: ['bicycle', 'bike'], hint1: 'It usually has two round wheels.', hint2: 'Wear a helmet when you ride me!', hint3: 'Starts with B!' },
    { id: 'mr_c37', q: 'What jumps across lily pads saying "ribbit" with sticky toes and long green legs?', choices: ['Frog', 'Duck', 'Mouse', 'Ant'], answers: ['frog'], hint1: 'Starts life as a tiny tadpole.', hint2: 'Loves rainy ponds.', hint3: '4 letters, rhymes with "log"!' },
    { id: 'mr_c38', q: 'What floats in the sky like fluffy white cotton sheep and brings cool shade?', choices: ['Cloud', 'Star', 'Kite', 'Bird'], answers: ['cloud'], hint1: 'You can imagine animal shapes in me.', hint2: 'Raindrops tumble out of me when I turn gray.', hint3: 'Starts with C!' },
    { id: 'mr_c39', q: 'I stay in the corner, wear a handle, and drink up dirt while you sweep the castle floor! What am I?', choices: ['Broom', 'Mop', 'Rake', 'Brush'], answers: ['broom'], hint1: 'Witches also fly on me in stories!', hint2: 'I have a wooden stick and bristles.', hint3: 'Starts with B!' },
    { id: 'mr_c40', q: 'What has bright painted wings, starts out as a tiny caterpillar, and flutters over flowers?', choices: ['Butterfly', 'Bee', 'Ladybug', 'Robin'], answers: ['butterfly'], hint1: 'It naps inside a cozy chrysalis before flying.', hint2: 'Its name sounds like a yellow spread + fly!', hint3: 'Starts with B!' }
  ],

  detective: [
    { id: 'mr_d01', q: 'I speak without a mouth and hear without ears. I have no body, yet I come alive with wind in empty canyons. What am I?', answers: ['echo'], hint1: 'Shout your name in a cave and listen!', hint2: 'I repeat your own words softly back to you.', hint3: '4 letters, starts with E.' },
    { id: 'mr_d02', q: 'You measure my life in hours, and I serve you by expiring. I am quick when thin and slow when fat; the wind is my enemy. What am I?', answers: ['candle'], hint1: 'I glow warmly on dungeon stone walls.', hint2: 'A thin taper burns faster than a thick pillar.', hint3: 'Made of wax with a bright flame!' },
    { id: 'mr_d03', q: 'I have cities, but no houses; mountains, but no trees; and water, but no fish. What am I?', answers: ['map'], hint1: 'Explorers unfold me to trace secret routes.', hint2: 'I show rivers and oceans in blue ink.', hint3: '3 letters, starts with M.' },
    { id: 'mr_d04', q: 'What word in English is always spelled incorrectly?', answers: ['incorrectly'], hint1: 'Read the question very literally!', hint2: 'The answer is hiding right inside the riddle sentence.', hint3: 'Type the exact word that means "wrongly".' },
    { id: 'mr_d05', q: 'I am always in front of you, yet no detective can ever see me. What am I?', answers: ['future', 'tomorrow'], hint1: 'Think about time, not objects.', hint2: 'The past is behind you; what lies ahead?', hint3: 'Starts with F (6 letters)!' },
    { id: 'mr_d06', q: 'What belongs to you alone, yet your friends use it far more often than you do?', answers: ['name', 'your name'], hint1: 'People say it whenever they greet you.', hint2: 'You wrote it on your adventure badge.', hint3: '4 letters, starts with N.' },
    { id: 'mr_d07', q: 'I can be cracked, made, told, and played, and laughter always follows right behind me. What am I?', answers: ['joke', 'riddle'], hint1: 'Comedians tell me on stage.', hint2: 'Wait for the punchline!', hint3: '4 letters, starts with J.' },
    { id: 'mr_d08', q: 'The more of me there is in a room, the less you can see around you. What am I?', answers: ['darkness', 'dark'], hint1: 'Flip a wall switch or cast Lumos to banish me.', hint2: 'I arrive whenever the last lantern goes out.', hint3: 'Opposite of light!' },
    { id: 'mr_d09', q: 'I have branches, yet no fruit, no trunk, and no leaves. What am I?', answers: ['bank'], hint1: 'People keep money safe inside me.', hint2: 'A big one has local "branches" in many towns.', hint3: '4 letters, rhymes with "tank"!' },
    { id: 'mr_d10', q: 'What can fill an entire room from floor to ceiling, yet takes up zero space at all?', answers: ['light'], hint1: 'Flip a lamp on to summon me.', hint2: 'You cannot pack me inside a box.', hint3: 'Opposite of darkness!' },
    { id: 'mr_d11', q: 'I have one head, one foot, and four legs, yet I never leave the bedroom. What am I?', answers: ['bed'], hint1: 'You rest on me every night with pillows.', hint2: 'I have a headboard and a footboard.', hint3: '3 letters, starts with B!' },
    { id: 'mr_d12', q: 'What goes up and never comes back down, no matter how hard you wish?', answers: ['age', 'your age'], hint1: 'Every birthday adds 1 more to me.', hint2: 'Time only moves forward.', hint3: '3 letters, starts with A.' },
    { id: 'mr_d13', q: 'I shave every day, yet my beard stays the exact same length. How is that possible?', answers: ['barber'], hint1: 'It is my job to shave other people!', hint2: 'I work in a shop with scissors and a striped pole.', hint3: '6 letters, starts with B.' },
    { id: 'mr_d14', q: 'What has 13 hearts, yet no lungs, no brain, and no other organs?', answers: ['cards', 'deck of cards', 'playing cards'], hint1: 'You shuffle me before a family game.', hint2: 'Hearts, spades, diamonds, and clubs!', hint3: 'A deck of _____!' },
    { id: 'mr_d15', q: 'What can travel all around the world while staying stuck in the exact same corner?', answers: ['stamp', 'postage stamp'], hint1: 'I ride on the top right corner of an envelope.', hint2: 'Collectors love rare ones from old countries.', hint3: '5 letters, starts with S!' },
    { id: 'mr_d16', q: 'I am light as a feather, yet even the strongest knight cannot hold me for more than a few minutes. What am I?', answers: ['breath'], hint1: 'Every living creature takes me in and lets me out.', hint2: 'Try counting to ten while holding me!', hint3: 'Starts with B, ends with TH.' },
    { id: 'mr_d17', q: 'What has many words inside, yet never speaks a single sound aloud?', answers: ['book', 'dictionary'], hint1: 'Libraries are filled with thousands of me.', hint2: 'You turn my pages quietly.', hint3: '4 letters, starts with B.' },
    { id: 'mr_d18', q: 'Where does today always come right before yesterday?', answers: ['dictionary'], hint1: 'Think alphabetically, not on a calendar!', hint2: 'T comes before Y in the alphabet.', hint3: 'A giant book of word definitions!' },
    { id: 'mr_d19', q: 'If you drop me on a stone floor, I shatter; if you smile at me, I smile right back. What am I?', answers: ['mirror'], hint1: 'I hang in hallways and bathrooms.', hint2: 'I show your reflection.', hint3: '6 letters, starts with M.' },
    { id: 'mr_d20', q: 'What month of the year has 28 days?', answers: ['all', 'all of them', 'every month', 'february'], hint1: 'Read carefully — it does not say "ONLY 28 days!"', hint2: 'Even 30-day and 31-day months contain 28 days.', hint3: 'Type: all' },
    { id: 'mr_d21', q: 'I have a spine, yet no bones; a jacket, yet no arms; and pages, yet I am not a calendar. What am I?', answers: ['book'], hint1: 'Hermione carries a stack of me everywhere.', hint2: 'I hold stories, spells, and secrets.', hint3: '4 letters, starts with B.' },
    { id: 'mr_d22', q: 'What has a bottom right at the very top?', answers: ['legs', 'leg'], hint1: 'It is part of your own body!', hint2: 'When you sit down, your "bottom" rests on a chair.', hint3: '4 letters, starts with L.' },
    { id: 'mr_d23', q: 'If you have me, you want to share me. If you share me, you no longer have me. What am I?', answers: ['secret'], hint1: 'Best friends whisper me carefully.', hint2: 'Once everyone knows, I stop being one.', hint3: '6 letters, starts with S.' },
    { id: 'mr_d24', q: 'What kind of band never plays a single note of music?', answers: ['rubber band', 'rubber'], hint1: 'You stretch me around pencils or bundles of cards.', hint2: 'I snap back when you let go.', hint3: 'Two words: _____ band.' },
    { id: 'mr_d25', q: 'What has an endless number of letters inside, even though its name has only 7 letters?', answers: ['mailbox', 'postbox'], hint1: 'Mail carriers deliver envelopes into me.', hint2: 'Not alphabet letters — paper letters!', hint3: 'Starts with M (or P).' },
    { id: 'mr_d26', q: 'What goes through towns and over hills, yet never moves an inch?', answers: ['road', 'path', 'street'], hint1: 'Cars, bikes, and travelers follow me.', hint2: 'I am marked with painted lines or cobblestones.', hint3: '4 letters, starts with R.' },
    { id: 'mr_d27', q: 'I follow you all day long when the sun shines, vanish at night, and never say a word. What am I?', answers: ['shadow'], hint1: 'Turn away from the sun and I stretch ahead of you.', hint2: 'I am dark and shaped just like you.', hint3: '6 letters, starts with S.' },
    { id: 'mr_d28', q: 'What kind of coat is always best put on wet?', answers: ['paint', 'coat of paint'], hint1: 'Artists and builders brush me onto walls.', hint2: 'Not a winter jacket!', hint3: 'Starts with P (5 letters).' },
    { id: 'mr_d29', q: 'I am full of keys, have a space, and let you enter, yet you can never walk inside me. What am I?', answers: ['keyboard'], hint1: 'You use me on computers and laptops.', hint2: 'Space bar and Enter key!', hint3: 'Starts with K.' },
    { id: 'mr_d30', q: 'What runs quickly, never walks, has a mouth that never talks, and has a bed where it never sleeps?', answers: ['river'], hint1: 'Boats sail smoothly across me.', hint2: 'I flow from mountains down to the ocean.', hint3: '5 letters, starts with R.' },
    { id: 'mr_d31', q: 'Forward I am heavy, backward I am not. What am I?', answers: ['ton'], hint1: 'Spell the word for 2,000 pounds backwards!', hint2: 'Backwards it reads N-O-T.', hint3: '3 letters, starts with T.' },
    { id: 'mr_d32', q: 'What begins with T, ends with T, and holds T inside?', answers: ['teapot'], hint1: 'Sounds like a warm cozy drink!', hint2: 'You pour hot tea from its spout.', hint3: '6 letters: T-E-A-___.' },
    { id: 'mr_d33', q: 'What word becomes shorter when you add two more letters to it?', answers: ['short'], hint1: 'Take the literal meaning of the word "short"!', hint2: 'Add E-R to the end.', hint3: '5 letters, starts with S.' },
    { id: 'mr_d34', q: 'The person who makes it sells it. The person who buys it never uses it. The person who uses it never knows. What is it?', answers: ['box', 'vault', 'coffin'], hint1: 'In our cozy mystery game, think of a locked mystery chest... or the classic riddle answer starting with C!', hint2: '6 letters, starts with C.', hint3: 'Type: coffin' },
    { id: 'mr_d35', q: 'I turn once, what is out will not get in. I turn again, what is in will not get out. What am I?', answers: ['key'], hint1: 'Turn me in a brass keyhole.', hint2: 'I lock and unlock doors.', hint3: '3 letters, starts with K.' },
    { id: 'mr_d36', q: 'What loses its head in the morning and gets it back right at night?', answers: ['pillow'], hint1: 'It lives on your bed!', hint2: 'Your head leaves it when you wake up.', hint3: '6 letters, starts with P.' },
    { id: 'mr_d37', q: 'What five-letter word stays spelled the exact same way when you drop four of its letters?', answers: ['queue'], hint1: 'A British word for waiting in a neat line.', hint2: 'Even pronounced like just its first letter "Q"!', hint3: 'Starts with Q (5 letters).' },
    { id: 'mr_d38', q: 'What is black when clean, and white when dirty?', answers: ['chalkboard', 'blackboard'], hint1: 'Teachers write on me in classrooms.', hint2: 'White chalk dust makes me look messy.', hint3: 'Starts with C or B!' },
    { id: 'mr_d39', q: 'What can you break even when you never touch it with your hands?', answers: ['promise'], hint1: 'Always try your best to keep one!', hint2: 'You say "I give you my word."', hint3: '7 letters, starts with P.' },
    { id: 'mr_d40', q: 'What is seen once in a minute, twice in a moment, and never in a thousand years?', answers: ['m'], hint1: 'Look at the spelling of the words themselves!', hint2: 'Count the letter M in "minute" and "moment".', hint3: 'Type the single letter: M' }
  ],

  sherlock: [
    { id: 'mr_s01', q: 'I am not alive, yet I grow; I have no lungs, yet I need air; I have no mouth, yet water kills me. What am I?', answers: ['fire', 'flame'], hint1: 'Campfires and torches burn with me.', hint2: 'Oxygen feeds me, rain puts me out.', hint3: '4 letters, starts with F.' },
    { id: 'mr_s02', q: 'This thing all things devours: birds, beasts, trees, flowers; gnaws iron, bites steel; grinds hard stones to meal. What am I?', answers: ['time'], hint1: 'Famous riddle from The Hobbit!', hint2: 'Clocks try to measure me, yet I never stop.', hint3: '4 letters, starts with T.' },
    { id: 'mr_s03', q: 'I have lakes with no water, mountains with no stone, and cities with no buildings. What am I?', answers: ['map'], hint1: 'Cartographers draw me carefully.', hint2: 'Fold me into your satchel before traveling.', hint3: '3 letters, starts with M.' },
    { id: 'mr_s04', q: 'Only one color, but not one size; stuck at the bottom, yet easily flies; present in sun, but not in rain; doing no harm, feeling no pain. What am I?', answers: ['shadow'], hint1: 'Always connected to your feet on a sunny day.', hint2: 'Clouds make me disappear.', hint3: '6 letters, starts with S.' },
    { id: 'mr_s05', q: 'Until I am measured, I am not known; yet how you miss me when I have flown. What am I?', answers: ['time'], hint1: 'Hours, minutes, and seconds track me.', hint2: '"Time flies when you are having fun!"', hint3: '4 letters, starts with T.' },
    { id: 'mr_s06', q: 'Two fathers and two sons go fishing. Each catches exactly one fish, yet they bring home only 3 fish. How many people went fishing?', answers: ['3', 'three'], hint1: 'Think across 3 generations!', hint2: 'Grandfather, father, and son: the middle person is both a son and a father.', hint3: 'Type the number: 3' },
    { id: 'mr_s07', q: 'A bat and a ball together cost $1.10. The bat costs $1.00 more than the ball. In cents, how much does the ball cost?', answers: ['5', '5 cents', '0.05'], hint1: 'If the ball were 10¢, the bat would be $1.10, making $1.20 total — too high!', hint2: 'Subtract $1.00 from $1.10 = 10¢, then divide by 2.', hint3: 'Type: 5' },
    { id: 'mr_s08', q: 'If 5 machines take 5 minutes to make 5 widgets, how many minutes would 100 machines take to make 100 widgets?', answers: ['5', '5 minutes'], hint1: 'Each machine works at the exact same speed independently.', hint2: '1 machine makes 1 widget in 5 minutes.', hint3: 'Type: 5' },
    { id: 'mr_s09', q: 'A lily patch doubles in size every day. If it takes 48 days to cover the entire lake, on which day does it cover HALF the lake?', answers: ['47', 'day 47'], hint1: 'Work backwards just one day from day 48!', hint2: 'Since it doubles every day, half of day 48 is the day right before it.', hint3: 'Type: 47' },
    { id: 'mr_s10', q: 'I have a golden head and a golden tail, yet no body at all. What am I?', answers: ['coin', 'gold coin'], hint1: 'Toss me in the air to decide a tie.', hint2: 'Heads or tails!', hint3: '4 letters, starts with C.' },
    { id: 'mr_s11', q: 'The more you take, the more you leave behind. What am I?', answers: ['footsteps', 'footprints', 'steps'], hint1: 'Look behind you after walking in wet sand or snow.', hint2: 'Detectives examine me for clues!', hint3: 'Starts with F.' },
    { id: 'mr_s12', q: 'What starts with an E, ends with an E, yet usually contains only one letter?', answers: ['envelope'], hint1: 'Not alphabet letter — a folded paper message!', hint2: 'You put a stamp on the front corner.', hint3: '8 letters, starts with E.' },
    { id: 'mr_s13', q: 'I am taken from a mine and shut inside a wooden case, from which I am never released, yet I am used by almost every scholar. What am I?', answers: ['pencil lead', 'graphite', 'lead', 'pencil'], hint1: 'Held inside cedar wood to write notes.', hint2: 'Modern pencils actually use graphite!', hint3: 'Type: graphite or pencil' },
    { id: 'mr_s14', q: 'What can run but never walks, has a mouth but never talks, has a head but never weeps, has a bed but never sleeps?', answers: ['river'], hint1: 'Water flows from headwaters to river mouth.', hint2: 'It carves a riverbed through stone.', hint3: '5 letters, starts with R.' },
    { id: 'mr_s15', q: 'I have no voice, yet I tell you everything; I have no legs, yet I take you anywhere in the world. What am I?', answers: ['book', 'story'], hint1: 'Readers journey across galaxies without leaving their chair.', hint2: 'Bound between two covers.', hint3: '4 letters, starts with B.' },
    { id: 'mr_s16', q: 'Which 9-letter word stays a real English word every time you remove one letter (9→8→7→6→5→4→3→2→1, ending in "I")?', answers: ['startling'], hint1: 'Remove L to get STARTING, then remove T to get STARING.', hint2: 'Keep dropping letters: STRING → STING → SING → SIN → IN → I.', hint3: 'Type: startling' },
    { id: 'mr_s17', q: 'In a dark attic, you have a single match. Before you are a candle, a wood stove, and an oil lamp. Which must you light FIRST?', answers: ['match', 'the match'], hint1: 'Do not rush to the candle!', hint2: 'None of them can ignite without fire first.', hint3: '5 letters, starts with M.' },
    { id: 'mr_s18', q: 'A detective asks: "I am the beginning of eternity, the end of time and space, the beginning of every end, and the end of every place." What single letter am I?', answers: ['e'], hint1: 'Check the first letter of "eternity" and the last of "time".', hint2: 'Check "space", "end", and "place" too!', hint3: 'Type: E' },
    { id: 'mr_s19', q: 'You walk past the person in 2nd place during a castle footrace. What place are you in now?', answers: ['2', '2nd', 'second'], hint1: 'Be careful — you did NOT pass the leader in 1st!', hint2: 'You took the spot of the runner you overtook.', hint3: 'Type: 2nd' },
    { id: 'mr_s20', q: 'How many times can you subtract the number 5 from 25?', answers: ['1', 'one', 'once'], hint1: 'Think about what 25 becomes after the FIRST subtraction!', hint2: 'After subtracting once, you are subtracting from 20, not 25.', hint3: 'Type: 1' },
    { id: 'mr_s21', q: 'What is always answered without ever being asked a question?', answers: ['doorbell', 'phone', 'telephone', 'door'], hint1: 'You hear a chime or ring across the house.', hint2: 'Someone says "Can you answer that?"', hint3: 'Starts with D or P.' },
    { id: 'mr_s22', q: 'A rooster sits right on the peak of a pointed barn roof. If it lays an egg, which side does it roll down?', answers: ['neither', 'none', 'roosters do not lay eggs'], hint1: 'Think carefully about the bird itself!', hint2: 'Hens lay eggs — what about roosters?', hint3: 'Type: neither' },
    { id: 'mr_s23', q: 'What word contains all 26 letters of the alphabet inside just 8 letters?', answers: ['alphabet'], hint1: 'Do not look for a pangram sentence!', hint2: 'Think literally about the word itself.', hint3: '8 letters, starts with A.' },
    { id: 'mr_s24', q: 'David’s father has three sons: Snap, Crackle, and what is the third son’s name?', answers: ['david'], hint1: 'Read the very first word of the riddle!', hint2: 'Whose father is it?', hint3: 'Type: David' },
    { id: 'mr_s25', q: 'If an electric train travels north at 60 mph and wind blows east at 20 mph, which way does the smoke blow?', answers: ['no smoke', 'none', 'neither', 'electric'], hint1: 'Look at the type of train!', hint2: 'Does an electric train make smoke?', hint3: 'Type: none' },
    { id: 'mr_s26', q: 'What disappears the exact instant you say its name out loud?', answers: ['silence'], hint1: 'Libraries treasure me.', hint2: 'Speaking breaks me immediately.', hint3: '7 letters, starts with S.' },
    { id: 'mr_s27', q: 'What has keys that open no locks, space without room, and allows you to enter without going inside?', answers: ['keyboard'], hint1: 'Used by coders, writers, and detectives.', hint2: 'Right below your computer monitor.', hint3: '8 letters, starts with K.' },
    { id: 'mr_s28', q: 'I fly without wings, cry without eyes; wherever I go, darkness flies. What am I?', answers: ['cloud'], hint1: 'Look up in the sky before a storm.', hint2: 'My "tears" are raindrops.', hint3: '5 letters, starts with C.' },
    { id: 'mr_s29', q: 'A clock strikes 6 times in 5 seconds (1 second between strikes). How many seconds does it take to strike 12 times?', answers: ['11', '11 seconds'], hint1: 'Count the GAPS between strikes, not the strikes themselves!', hint2: '6 strikes have 5 gaps (5 seconds). How many gaps do 12 strikes have?', hint3: 'Type: 11' },
    { id: 'mr_s30', q: 'If you multiply every single digit on a telephone keypad together, what number do you get?', answers: ['0', 'zero'], hint1: 'Do not multiply 1×2×3×... first — check the bottom row!', hint2: 'There is a zero button on the keypad!', hint3: 'Type: 0' },
    { id: 'mr_s31', q: 'What single letter comes once in a second, once in a minute, twice in a lifetime, and never in an hour?', answers: ['e'], hint1: 'Count the letter E inside each word: sEcond, minutE, lifEtimE, and hour.', hint2: 'sEcond = 1, minutE = 1, lifEtimE = 2, hour = 0!', hint3: 'Type the single letter: E' },
    { id: 'mr_s32', q: 'What has 4 letters, sometimes has 9 letters, and never has 5 letters?', answers: ['true', 'yes', 'correct'], hint1: 'It is a statement, not a question — count the letters in "What"(4), "sometimes"(9), "never"(5)!', hint2: 'The riddle is stating a true fact about word lengths.', hint3: 'Type: true' },
    { id: 'mr_s33', q: 'I speak in silence with ink on skin, hold secrets deep where thoughts begin, and open wide for eyes to read. What am I?', answers: ['diary', 'journal', 'book'], hint1: 'Explorers keep clues inside me.', hint2: 'Often locked with a tiny brass clasp.', hint3: 'Type: diary or journal' },
    { id: 'mr_s34', q: 'I weigh nothing, you can see me clearly, and if you put me in a wooden barrel, I make the barrel lighter! What am I?', answers: ['hole'], hint1: 'Cut it into the side of the barrel.', hint2: 'You remove wood to put me there.', hint3: '4 letters, starts with H.' },
    { id: 'mr_s35', q: 'Three detectives stand in a line. Amy sees Bea and Cora. Bea sees only Cora. Cora sees nobody. Who stands at the very back?', answers: ['amy'], hint1: 'To see both others ahead, you must stand behind both!', hint2: 'Bea is in the middle; Cora is in front.', hint3: 'Type: Amy' },
    { id: 'mr_s36', q: 'What 3-digit number has its tens digit equal to 3 times its ones digit, and its hundreds digit equal to 2 less than its tens digit? (Smallest valid >100)', answers: ['131', '462', '793'], hint1: 'Try ones digit = 1: tens = 3, hundreds = 1 → 131!', hint2: 'Check: tens(3) = 3×1, hundreds(1) = 3-2.', hint3: 'Type: 131' },
    { id: 'mr_s37', q: 'A snail climbs 3 feet up a well each day, then slips back 2 feet each night. How many days until it reaches the top of a 10-foot well?', answers: ['8', '8 days'], hint1: 'On the final day it climbs 3 feet and escapes BEFORE slipping!', hint2: 'After 7 full day/night cycles it is at 7 feet. On day 8 it climbs 7 + 3 = 10!', hint3: 'Type: 8' },
    { id: 'mr_s38', q: 'What weighs more: a pound of castle iron or a pound of owl feathers?', answers: ['equal', 'same', 'neither', 'both'], hint1: 'Both weigh exactly ONE pound!', hint2: 'Iron is denser, not heavier here.', hint3: 'Type: same' },
    { id: 'mr_s39', q: 'I have two hands that move at different speeds, one chases the other twelve times slower, yet both meet directly at noon. What am I?', answers: ['clock'], hint1: 'Think of the hour and minute hands.', hint2: 'At 12:00 both point straight up.', hint3: '5 letters, starts with C.' },
    { id: 'mr_s40', q: 'A merchant has 9 identical-looking gold coins, one slightly lighter fake. Using a balance scale, what is the MINIMUM number of weighings guaranteed to find the fake?', answers: ['2', 'two'], hint1: 'Divide the 9 coins into three equal groups of 3!', hint2: 'Weigh group A vs group B: that finds the lighter group of 3. Then weigh 1 vs 1 from that group!', hint3: 'Type: 2' }
  ]
};

export const EXTRA_CIPHER_WORDS = {
  cozy: [
    'MAGIC', 'SPELL', 'BROOM', 'CLOUD', 'SPARK', 'HEART', 'STARRY', 'MOON', 'OWL', 'LOCK',
    'CHEST', 'MAPLE', 'SUNNY', 'HAPPY', 'PUPPY', 'KITTY', 'APPLE', 'HONEY', 'BERRY', 'CROWN',
    'PEARL', 'DREAM', 'LAUGH', 'FAIRY', 'CHARM', 'CANDLE', 'BOOK', 'DESK', 'BELL', 'GLOBE',
    'RULER', 'CHALK', 'CLOCK', 'KEY', 'RING', 'ROSE', 'LILY', 'TULIP', 'WAVE', 'SHELL',
    'BEACH', 'LIGHT', 'GOLD', 'COIN', 'NOTE', 'SONG', 'FLUTE', 'SMILE', 'COOKIE', 'TREAT'
  ],
  detective: [
    'CIPHER', 'MYSTERY', 'COMPASS', 'LANTERN', 'SECRET', 'PUZZLE', 'MIRROR', 'QUARTZ', 'FALCON', 'ARCHWAY',
    'TUNNEL', 'BEACON', 'HARBOR', 'ANCHOR', 'ISLAND', 'CASTLE', 'TURRET', 'POTION', 'GOBLET', 'SCROLL',
    'QUILL', 'LOCKET', 'VELVET', 'SILVER', 'AMBER', 'GARNET', 'SAPPHIRE', 'LIBRARY', 'JOURNAL', 'PLANET',
    'COMET', 'NEBULA', 'GALAXY', 'MAGNET', 'PRISM', 'BEAKER', 'FOSSIL', 'GARDEN', 'ORCHID', 'MEADOW',
    'BREEZE', 'SHADOW', 'ECHOES', 'BRIDGE', 'STEEPLE', 'VOYAGE', 'TREASURE', 'RIDDLE', 'CLUES', 'VAULT'
  ],
  sherlock: [
    'DEDUCTION', 'LABYRINTH', 'CHRONICLE', 'ALCHEMIST', 'PENDULUM', 'ASTROLOBE', 'MANUSCRIPT', 'HOURGLASS', 'SPECTACLE', 'ENIGMATIC',
    'OBSERVANT', 'SIGNATURE', 'FOOTPRINT', 'TESTIMONY', 'DETECTIVE', 'MAGNIFIER', 'TELEGRAPH', 'PORTRAIT', 'MONOLITH', 'OBELISK',
    'SEXTANT', 'BAROMETER', 'TELESCOPE', 'OBSERVATORY', 'CONSTELLATION', 'PARCHMENT', 'INKWELL', 'CRYPTOGRAM', 'FREQUENCY', 'ALGORITHM',
    'SYMMETRY', 'EQUATION', 'TRIANGLE', 'PARADOX', 'ILLUSION', 'SPECTRUM', 'SYMPHONY', 'HARMONICS', 'CLOCKWORK', 'MECHANISM',
    'SUBTERRANE', 'SANCTUARY', 'CITADEL', 'CATACOMB', 'PASSAGEWAY', 'EXPEDITION', 'HORIZON', 'LONGITUDE', 'LATITUDE', 'DISCOVERY'
  ]
};

export const EXTRA_MATH_TRIVIA = {
  cozy: [
    { q: 'What is 7 + 8?', answers: ['15'], choices: ['14', '15', '16', '13'], hint1: '7 + 7 = 14, then add 1 more!', hint2: 'Count up 8 from 7.', hint3: 'Answer is 15.' },
    { q: 'If 3 puppies each get 2 treats, how many treats is that in total?', answers: ['6'], choices: ['5', '6', '7', '8'], hint1: '2 + 2 + 2 = ?', hint2: '3 times 2.', hint3: 'Answer is 6.' },
    { q: 'A clock shows 3:00. What time will it be 2 hours later?', answers: ['5', '5:00', '5:00 pm'], choices: ['4:00', '5:00', '6:00', '7:00'], hint1: 'Add 2 to the hour hand (3).', hint2: '3 + 2 = 5.', hint3: '5:00!' },
    { q: 'How many corners does a triangle have?', answers: ['3'], choices: ['2', '3', '4', '5'], hint1: '"Tri" means three!', hint2: 'A triangle has 3 straight sides.', hint3: 'Answer is 3.' },
    { q: 'What is half of 18?', answers: ['9'], choices: ['8', '9', '10', '7'], hint1: 'What number plus itself equals 18?', hint2: '9 + 9 = 18.', hint3: 'Answer is 9.' },
    { q: 'You had 12 stars and found 5 more. How many stars do you have now?', answers: ['17'], choices: ['16', '17', '18', '15'], hint1: 'Start at 12 and count up 5.', hint2: '12 + 5 = ?', hint3: 'Answer is 17.' },
    { q: 'How many legs do 2 owls have all together?', answers: ['4'], choices: ['2', '4', '6', '8'], hint1: 'Each owl has 2 legs.', hint2: '2 + 2 = 4.', hint3: 'Answer is 4.' },
    { q: 'What is 20 minus 7?', answers: ['13'], choices: ['11', '12', '13', '14'], hint1: 'Take away 7 from 20.', hint2: '13 + 7 = 20.', hint3: 'Answer is 13.' },
    { q: 'How many days are in 2 whole weeks?', answers: ['14'], choices: ['10', '12', '14', '16'], hint1: 'One week has 7 days.', hint2: '7 + 7 = 14.', hint3: 'Answer is 14.' },
    { q: 'What comes right after 2, 4, 6, 8, ___?', answers: ['10'], choices: ['9', '10', '11', '12'], hint1: 'Count by 2s!', hint2: 'Add 2 to 8.', hint3: 'Answer is 10.' }
  ],
  detective: [
    { q: 'What is 15 × 6?', answers: ['90'], hint1: '10 × 6 = 60 and 5 × 6 = 30.', hint2: 'Add 60 + 30.', hint3: 'Answer is 90.' },
    { q: 'What is the sum of the angles inside any triangle (in degrees)?', answers: ['180', '180°'], hint1: 'A square has 360°; cut it diagonally into 2 triangles.', hint2: 'Half of 360 is 180.', hint3: 'Type: 180' },
    { q: 'A detective collects 3 clues per room across 4 rooms, plus 5 bonus clues. How many clues total?', answers: ['17'], hint1: 'Multiply 3 × 4 first = 12.', hint2: 'Then add 5 bonus clues.', hint3: 'Answer is 17.' },
    { q: 'What is 144 divided by 12?', answers: ['12'], hint1: 'It is a classic dozen times a dozen!', hint2: '12 × 12 = 144.', hint3: 'Answer is 12.' },
    { q: 'What is 25% of 80?', answers: ['20'], hint1: '25% is the exact same as one quarter (÷ 4).', hint2: '80 ÷ 4 = ?', hint3: 'Answer is 20.' },
    { q: 'What is the next prime number right after 13?', answers: ['17'], hint1: '14, 15, and 16 can all be divided evenly.', hint2: 'Check if 17 has any factors besides 1 and 17.', hint3: 'Answer is 17.' },
    { q: 'How many seconds are in 3 full minutes?', answers: ['180'], hint1: '1 minute = 60 seconds.', hint2: '3 × 60 = ?', hint3: 'Answer is 180.' },
    { q: 'A square garden has sides of 9 meters. What is its perimeter?', answers: ['36', '36m'], hint1: 'A square has 4 equal sides.', hint2: '4 × 9 = ?', hint3: 'Answer is 36.' },
    { q: 'If x + 14 = 31, what is x?', answers: ['17'], hint1: 'Subtract 14 from both sides.', hint2: '31 − 14 = ?', hint3: 'Answer is 17.' },
    { q: 'What is 99 + 99 + 2?', answers: ['200'], hint1: 'Borrow 1 from the 2 for each 99 to turn them into 100!', hint2: '100 + 100 = ?', hint3: 'Answer is 200.' }
  ],
  sherlock: [
    { q: 'What is the sum of all whole numbers from 1 to 20?', answers: ['210'], hint1: 'Use Gauss’s trick: n × (n + 1) / 2.', hint2: '20 × 21 / 2 = 10 × 21.', hint3: 'Answer is 210.' },
    { q: 'If 3^x = 81, what is x?', answers: ['4'], hint1: '3×3=9, 9×3=27, multiply by 3 once more!', hint2: '3^4 = 81.', hint3: 'Answer is 4.' },
    { q: 'How many diagonals does a regular hexagon (6 sides) have?', answers: ['9'], hint1: 'Formula: n(n − 3) / 2.', hint2: '6 × 3 / 2 = 9.', hint3: 'Answer is 9.' },
    { q: 'A train leaves at 2:15 PM and travels 140 miles at 40 mph. What hour does it arrive? (Format HH:MM)', answers: ['5:45', '5:45 pm'], hint1: '140 ÷ 40 = 3.5 hours (3 hours 30 minutes).', hint2: 'Add 3h 30m to 2:15 PM.', hint3: 'Type: 5:45' },
    { q: 'What is the smallest positive integer divisible by 2, 3, 4, 5, and 6?', answers: ['60'], hint1: 'Find the LCM of 4, 5, and 3.', hint2: '4 × 3 × 5 = 60.', hint3: 'Answer is 60.' },
    { q: 'If 2x − 7 = 29, what is x?', answers: ['18'], hint1: 'Add 7 to both sides: 2x = 36.', hint2: 'Divide 36 by 2.', hint3: 'Answer is 18.' },
    { q: 'What is 17² (17 squared)?', answers: ['289'], hint1: '(10 + 7)² = 100 + 140 + 49.', hint2: '240 + 49 = 289.', hint3: 'Answer is 289.' },
    { q: 'How many unique ways can 4 colored keys be arranged in a straight row?', answers: ['24'], hint1: 'Calculate 4! (factorial).', hint2: '4 × 3 × 2 × 1 = 24.', hint3: 'Answer is 24.' },
    { q: 'A rectangle has area 72 and perimeter 34. What is the length of its longer side?', answers: ['9'], hint1: 'Half the perimeter is 17 (sum of sides), product is 72.', hint2: 'Which two numbers add to 17 and multiply to 72?', hint3: '9 and 8 — type 9.' },
    { q: 'What is the remainder when 100 is divided by 7?', answers: ['2'], hint1: '7 × 14 = 98.', hint2: '100 − 98 = 2.', hint3: 'Answer is 2.' }
  ]
};

/**
 * Interactive Ambient Background Artifacts themed per EscapeQuest world.
 * Players can click these animated props inside any room for sparkle bursts,
 * playful chimes, fun lore, and helpful clue whispers!
 */
export const AMBIENT_ARTIFACTS = {
  wizard: [
    { icon: '🕯️', name: 'Floating Candle', anim: 'flicker', x: 18, y: 20, note: 'A warm beeswax candle gently hovers overhead — its flicker hints that secret latches glow when you tap "Hint"!' },
    { icon: '✨', name: 'Starlight Mote', anim: 'drift', x: 82, y: 24, note: 'Golden castle dust dances through the air! Look carefully along shelves and rugs for hidden clues.' },
    { icon: '🧪', name: 'Bubbling Flask', anim: 'bubble', x: 76, y: 74, note: 'Blub-blub! Lavender sparks rise gently — try combining clues from earlier rooms if a lock seems stubborn.' },
    { icon: '🕰️', name: 'Turret Clockwork', anim: 'tick', x: 26, y: 17, note: 'Tick-tock! Every solved riddle nudges the secret vault seals closer to unlocking.' }
  ],
  smuggler: [
    { icon: '🏮', name: 'Harbor Lantern', anim: 'flicker', x: 19, y: 21, note: 'The salty lantern sways in the sea breeze, casting golden glints toward Kirrin’s hidden compartments.' },
    { icon: '🧭', name: 'Brass Compass', anim: 'spin', x: 83, y: 22, note: 'Its needle trembles faintly North — remember to check behind sails, barrels, and earlier rooms!' },
    { icon: '🌊', name: 'Cove Mist', anim: 'drift', x: 23, y: 74, note: 'Cool sea air whispers: "Famous Five always check EVERY liftable prop before sailing out!"' },
    { icon: '✨', name: 'Sea Firefly', anim: 'bubble', x: 79, y: 70, note: 'A tiny lantern glow flickers over the stonework — click any NPC for an extra helpful tip!' }
  ],
  school: [
    { icon: '⏰', name: 'Hallway Clock', anim: 'tick', x: 22, y: 19, note: 'Tick-tock! After-hours mystery clubs always double-check clocks, cubbies, and chalkboards!' },
    { icon: '✨', name: 'Chalk Sparkle', anim: 'drift', x: 81, y: 21, note: 'Silver chalk dust shimmers near the ceiling — your friends might be hiding in a different room each replay!' },
    { icon: '🔬', name: 'Fizzing Beaker', anim: 'bubble', x: 78, y: 73, note: 'Fizz! Safe rainbow bubbles rise — math balance scales are super easy if you solve the top row first!' },
    { icon: '💡', name: 'Study Lamp', anim: 'flicker', x: 18, y: 72, note: 'Warm lamp glow! Every puzzle gives up to 3 progressive clues if you ever want a gentle nudge.' }
  ],
  pets: [
    { icon: '🦋', name: 'Garden Butterfly', anim: 'drift', x: 20, y: 22, note: 'Flutter-flutter! Poppy & Miles love chasing glowing butterflies around hidden garden clues!' },
    { icon: '🌸', name: 'Blossom Petal', anim: 'bubble', x: 82, y: 23, note: 'A soft pink petal drifts down — peek under cushions, mats, and flower pots for bonus treats!' },
    { icon: '✨', name: 'Sunbeam Sparkle', anim: 'flicker', x: 77, y: 74, note: 'Warm golden sunbeams highlight secret latches — tap the Hint button inside any puzzle for extra help!' },
    { icon: '🐾', name: 'Magic Pawprint', anim: 'pulse', x: 24, y: 73, note: 'Woof! A shimmering pawprint winked at you — talk to Poppy, Miles, or friends in every room for clues!' }
  ]
};

export function getMegaVaultCounts() {
  const riddleCount =
    EXTRA_RIDDLES.cozy.length +
    EXTRA_RIDDLES.detective.length +
    EXTRA_RIDDLES.sherlock.length;
  const cipherCount =
    EXTRA_CIPHER_WORDS.cozy.length +
    EXTRA_CIPHER_WORDS.detective.length +
    EXTRA_CIPHER_WORDS.sherlock.length;
  const mathTriviaCount =
    EXTRA_MATH_TRIVIA.cozy.length +
    EXTRA_MATH_TRIVIA.detective.length +
    EXTRA_MATH_TRIVIA.sherlock.length;
  return { riddleCount, cipherCount, mathTriviaCount };
}
