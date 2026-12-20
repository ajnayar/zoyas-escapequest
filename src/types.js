/**
 * Shared constants, difficulty rules, avatar customization options,
 * school friend roles, and trophy definitions for Zoya's EscapeQuest.
 */

export const VIEW_MODES = {
  firstPerson: {
    id: 'firstPerson',
    name: 'First-Person 2D',
    icon: '👁️',
    summary: 'Straight-on vivid rooms · Realistic portraits · Clickable scene objects'
  },
  topDown: {
    id: 'topDown',
    name: 'Top-Down 2D',
    icon: '🗺️',
    summary: 'Walk your explorer sprite · Push physical blocks · Classic tile view'
  }
};

export const DIFFICULTIES = {
  cozy: {
    id: 'cozy',
    name: 'Cozy Explorer',
    ageLabel: 'Ages 7–10',
    icon: '🧭',
    summary: 'Untimed · Glowing hotspots · Friendly NPC hints · Gentle puzzles',
    timed: false,
    parSeconds: null,
    countdownSeconds: null,
    glowHotspots: true,
    leverDuration: 20,
    jigsawSize: 3,
    hintCost: 0
  },
  detective: {
    id: 'detective',
    name: 'Clever Detective',
    ageLabel: 'Ages 11–15',
    icon: '🔎',
    summary: 'Star target time · Subtle clues · Multi-step math & ciphers',
    timed: false,
    parSeconds: 480,
    countdownSeconds: null,
    glowHotspots: false,
    leverDuration: 15,
    jigsawSize: 4,
    hintCost: 1
  },
  sherlock: {
    id: 'sherlock',
    name: 'Sherlock Holmes',
    ageLabel: 'Ages 15+',
    icon: '🎩',
    summary: 'Live countdown clock · Deep deduction & ciphers · Minimal hints',
    timed: true,
    parSeconds: 420,
    countdownSeconds: 540,
    glowHotspots: false,
    leverDuration: 12,
    jigsawSize: 4,
    hintCost: 2
  }
};

export const AVATAR_OPTIONS = {
  hairStyles: [
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'bob', label: 'Cozy Bob' },
    { id: 'curly', label: 'Curly' },
    { id: 'braids', label: 'Twin Braids' },
    { id: 'short', label: 'Short Messy' },
    { id: 'bun', label: 'Top Bun' }
  ],
  hairColors: [
    { id: '#2a1d17', label: 'Espresso' },
    { id: '#5c3821', label: 'Chestnut' },
    { id: '#9e5324', label: 'Auburn' },
    { id: '#d9a441', label: 'Honey' },
    { id: '#1d2233', label: 'Midnight' },
    { id: '#7d3b66', label: 'Plum' }
  ],
  skinTones: [
    { id: '#f6d4b8', label: 'Porcelain' },
    { id: '#eab991', label: 'Warm Peach' },
    { id: '#d29564', label: 'Honey Tan' },
    { id: '#b47445', label: 'Caramel' },
    { id: '#8b522c', label: 'Chestnut' },
    { id: '#5f371d', label: 'Deep Umber' }
  ],
  outfitColors: [
    { id: '#2c6e55', label: 'Emerald' },
    { id: '#8c2f39', label: 'Crimson' },
    { id: '#2d5c88', label: 'Sapphire' },
    { id: '#c78122', label: 'Marigold' },
    { id: '#6a4a82', label: 'Mulberry' },
    { id: '#356b6e', label: 'Teal' }
  ],
  outfitStyles: [
    { id: 'tunic', label: 'Explorer Tunic' },
    { id: 'cloak', label: 'Wizard Cloak' },
    { id: 'hoodie', label: 'Cozy Hoodie' },
    { id: 'coat', label: 'Detective Coat' }
  ],
  accessories: [
    { id: 'none', label: 'None' },
    { id: 'glasses', label: 'Round Glasses' },
    { id: 'star', label: 'Star Hairpin' },
    { id: 'hat', label: 'Explorer Cap' }
  ]
};

export const DEFAULT_AVATAR = {
  hairStyle: 'ponytail',
  hairColor: '#2a1d17',
  skinTone: '#d29564',
  outfitColor: '#2c6e55',
  outfitStyle: 'tunic',
  accessory: 'star'
};

export const FRIEND_ROLES = [
  { id: 'bookworm', label: 'Bookworm', icon: '📚', outfit: '#2d5c88', hair: '#2a1d17', skin: '#eab991', accessory: 'glasses', hairStyle: 'bob' },
  { id: 'mathwhiz', label: 'Math Whiz', icon: '🧮', outfit: '#2c6e55', hair: '#5c3821', skin: '#d29564', accessory: 'none', hairStyle: 'short' },
  { id: 'prankster', label: 'Prankster', icon: '🎭', outfit: '#c78122', hair: '#9e5324', skin: '#f6d4b8', accessory: 'hat', hairStyle: 'curly' },
  { id: 'explorer', label: 'Explorer', icon: '🧭', outfit: '#8c2f39', hair: '#1d2233', skin: '#b47445', accessory: 'none', hairStyle: 'ponytail' },
  { id: 'artstar', label: 'Art Star', icon: '🎨', outfit: '#6a4a82', hair: '#5c3821', skin: '#eab991', accessory: 'star', hairStyle: 'braids' }
];

export const DEFAULT_SCHOOL_FRIENDS = [
  { id: 'f1', name: 'Maya', role: 'bookworm' },
  { id: 'f2', name: 'Aarav', role: 'mathwhiz' },
  { id: 'f3', name: 'Chloe', role: 'prankster' },
  { id: 'f4', name: 'Leo', role: 'explorer' }
];

export const TROPHY_CATALOG = [
  { id: 'wizard_escape', scenario: 'wizard', icon: '🦉', name: 'Golden Owl Key', desc: 'Escape the Wizard Castle & Dungeon' },
  { id: 'smuggler_escape', scenario: 'smuggler', icon: '🧭', name: 'Kirrin Tide Compass', desc: "Escape Smuggler's Island Castle" },
  { id: 'school_escape', scenario: 'school', icon: '🔔', name: 'Golden School Bell', desc: 'Escape Mystery School After-Hours' },
  { id: 'pets_escape', scenario: 'pets', icon: '🐾', name: 'Royal Paw Crown', desc: 'Escape the Secret Pet Palace with Poppy & Miles' },
  { id: 'wizard_3star', scenario: 'wizard', icon: '🪄', name: 'Master of Runes', desc: 'Earn 3 stars in Wizard Castle' },
  { id: 'smuggler_3star', scenario: 'smuggler', icon: '⚓', name: 'Captain of Kirrin', desc: "Earn 3 stars in Smuggler's Island" },
  { id: 'school_3star', scenario: 'school', icon: '🏅', name: 'Honor Roll Sleuth', desc: 'Earn 3 stars in Mystery School' },
  { id: 'pets_3star', scenario: 'pets', icon: '🦴', name: 'Best Friend Forever', desc: 'Earn 3 stars in Secret Pet Palace' },
  { id: 'detective_clear', scenario: 'any', icon: '🔎', name: 'Clever Detective Badge', desc: 'Complete any world on Clever Detective mode' },
  { id: 'sherlock_clear', scenario: 'any', icon: '🎩', name: 'Baker Street Medal', desc: 'Beat the countdown on Sherlock Holmes mode' },
  { id: 'no_hint_clear', scenario: 'any', icon: '🧠', name: 'Pure Deduction', desc: 'Escape any world without using a single puzzle hint' },
  { id: 'all_four_worlds', scenario: 'any', icon: '👑', name: 'Grand Escape Master', desc: 'Escape all four storybook worlds' }
];
