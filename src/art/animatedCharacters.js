/**
 * Realistic Full-Body Painted Character Renderer for Zoya's EscapeQuest.
 * Renders studio-painted transparent PNG full-body figures standing directly
 * on the room floor with subtle, lifelike breathing & posture motion
 * (feet stay planted on the floor shadow!).
 */

const CHARACTER_SPRITES = {
  hermione: { src: './assets/characters/hermione.png', sizeClass: 'is-size-teen', motion: 'breathe' },
  ron:      { src: './assets/characters/ron.png',      sizeClass: 'is-size-teen', motion: 'breathe' },
  dobby:    { src: './assets/characters/dobby.png',    sizeClass: 'is-size-small', motion: 'perky' },
  hagrid:   { src: './assets/characters/hagrid.png',   sizeClass: 'is-size-tall', motion: 'steady' },
  george:   { src: './assets/characters/george.png',   sizeClass: 'is-size-teen', motion: 'breathe' },
  anne:     { src: './assets/characters/anne.png',     sizeClass: 'is-size-teen', motion: 'breathe' },
  julian:   { src: './assets/characters/julian.png',   sizeClass: 'is-size-teen', motion: 'steady' },
  dick:     { src: './assets/characters/dick.png',     sizeClass: 'is-size-teen', motion: 'breathe' },
  timmy:    { src: './assets/characters/timmy.png',    sizeClass: 'is-size-pet', motion: 'pet' },
  poppy:    { src: './assets/characters/poppy.png',    sizeClass: 'is-size-pet', motion: 'pet' },
  miles:    { src: './assets/characters/miles.png',    sizeClass: 'is-size-pet', motion: 'pet' },
  barnaby:  { src: './assets/characters/barnaby.png',  sizeClass: 'is-size-small', motion: 'owl' },
  friend_0: { src: './assets/characters/friend_0.png', sizeClass: 'is-size-teen', motion: 'breathe' },
  friend_1: { src: './assets/characters/friend_1.png', sizeClass: 'is-size-teen', motion: 'breathe' },
  friend_2: { src: './assets/characters/friend_2.png', sizeClass: 'is-size-teen', motion: 'breathe' }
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

export function renderAnimatedCharacter(portraitId, customFriend = null, npc = null) {
  const key = resolveSpriteKey(npc?.id, portraitId, customFriend);
  const spec = CHARACTER_SPRITES[key] || CHARACTER_SPRITES.friend_0;
  const alt = (npc?.name || key).replace(/"/g, '&quot;');

  return `
    <div class="char-figure ${spec.sizeClass} is-motion-${spec.motion}">
      <span class="char-floor-shadow" aria-hidden="true"></span>
      <img class="char-img" src="${spec.src}" alt="${alt}" draggable="false" />
    </div>
  `;
}
