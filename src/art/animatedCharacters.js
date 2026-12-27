/**
 * Realistic Full-Body Painted Character Renderer for Zoya's EscapeQuest.
 * Renders studio-painted transparent PNG full-body figures standing directly
 * on the room floor with subtle, lifelike breathing & posture motion
 * (feet stay planted on the floor shadow!).
 */

const CHARACTER_SPRITES = {
  hermione: { src: './assets/characters/hermione.png', sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  ron:      { src: './assets/characters/ron.png',      sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  dobby:    { src: './assets/characters/dobby.png',    sizeClass: 'is-size-small', motion: 'perky',   floorY: 87 },
  hagrid:   { src: './assets/characters/hagrid.png',   sizeClass: 'is-size-tall',  motion: 'steady',  floorY: 90 },
  george:   { src: './assets/characters/george.png',   sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  anne:     { src: './assets/characters/anne.png',     sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  julian:   { src: './assets/characters/julian.png',   sizeClass: 'is-size-teen',  motion: 'steady',  floorY: 89 },
  dick:     { src: './assets/characters/dick.png',     sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  timmy:    { src: './assets/characters/timmy.png',    sizeClass: 'is-size-pet',   motion: 'pet',     floorY: 88 },
  poppy:    { src: './assets/characters/poppy.png',    sizeClass: 'is-size-pet',   motion: 'pet',     floorY: 88 },
  miles:    { src: './assets/characters/miles.png',    sizeClass: 'is-size-pet',   motion: 'pet',     floorY: 88 },
  barnaby:  { src: './assets/characters/barnaby.png',  sizeClass: 'is-size-owl',   motion: 'owl',     floorY: 85 },
  friend_0: { src: './assets/characters/friend_0.png', sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  friend_1: { src: './assets/characters/friend_1.png', sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 },
  friend_2: { src: './assets/characters/friend_2.png', sizeClass: 'is-size-teen',  motion: 'breathe', floorY: 88 }
};

function resolveSpriteKey(npcId, portraitId, customFriend) {
  if (portraitId && CHARACTER_SPRITES[portraitId]) return portraitId;
  if (npcId && CHARACTER_SPRITES[npcId]) return npcId;
  if (customFriend) {
    // Map custom school friends deterministically across the 3 realistic student paintings
    const raw = String(npcId || customFriend.name || '0');
    const numMatch = /(\d+)$/.exec(raw);
    const idx = numMatch
      ? Number(numMatch[1]) % 3
      : Math.abs([...raw].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % 3;
    return `friend_${idx}`;
  }
  return 'friend_0';
}

export function getCharacterSpec(portraitId, customFriend = null, npc = null) {
  const key = resolveSpriteKey(npc?.id, portraitId, customFriend);
  return CHARACTER_SPRITES[key] || CHARACTER_SPRITES.friend_0;
}

export function renderAnimatedCharacter(portraitId, customFriend = null, npc = null) {
  const spec = getCharacterSpec(portraitId, customFriend, npc);
  const alt = (npc?.name || portraitId || 'Character').replace(/"/g, '&quot;');

  return `
    <div class="char-figure ${spec.sizeClass} is-motion-${spec.motion}">
      <span class="char-floor-shadow" aria-hidden="true"></span>
      <img class="char-img" src="${spec.src}" alt="${alt}" draggable="false" />
    </div>
  `;
}
