/**
 * Full-Body Articulated Animated SVG Characters for Zoya's EscapeQuest.
 * Replaces static circular portraits in First-Person rooms with lively
 * full-figure characters standing naturally on the room floor with:
 *   - Gentle torso breathing & idle bob
 *   - Waving / gesturing arm holding a character prop
 *   - Periodic blinking eyes
 *   - Wagging tails (Poppy, Miles, Timmy) & flapping/bobbing wings (Barnaby)
 *   - Soft grounded floor shadow
 */

function humanPreset(portraitId, customFriend = null) {
  if (customFriend) {
    return {
      skin: customFriend.skin || '#f1c7a6',
      hair: customFriend.hair || '#4a3123',
      outfit: customFriend.color || '#3d6ea5',
      accent: '#f4ca5c',
      pants: '#2b3948',
      shoe: '#402c22',
      prop: 'scroll',
      hairStyle: 'wavy',
      tall: false
    };
  }
  const map = {
    hermione: {
      skin: '#f4cbb0', hair: '#5d3720', outfit: '#2b1d28', accent: '#c93838',
      pants: '#221720', shoe: '#3b2419', prop: 'wand', hairStyle: 'bushy', tall: false
    },
    ron: {
      skin: '#f6cfba', hair: '#c45424', outfit: '#2c1f24', accent: '#e5a92a',
      pants: '#241a20', shoe: '#3b2618', prop: 'book', hairStyle: 'short', tall: false
    },
    hagrid: {
      skin: '#e8b998', hair: '#3e291d', outfit: '#5a3c28', accent: '#3c5c43',
      pants: '#3b2a1e', shoe: '#261a12', prop: 'lantern', hairStyle: 'beard', tall: true
    },
    george: {
      skin: '#ecc19f', hair: '#4a2f1f', outfit: '#2d6278', accent: '#f3cf72',
      pants: '#33485c', shoe: '#472f22', prop: 'compass', hairStyle: 'short', tall: false
    },
    anne: {
      skin: '#f5ccb2', hair: '#b88642', outfit: '#8e3d52', accent: '#f5e1a4',
      pants: '#344154', shoe: '#472e22', prop: 'lantern', hairStyle: 'wavy', tall: false
    },
    julian: {
      skin: '#f0c4a3', hair: '#3b281c', outfit: '#3b5c47', accent: '#d9a441',
      pants: '#40342a', shoe: '#2b1e16', prop: 'scroll', hairStyle: 'short', tall: false
    },
    dick: {
      skin: '#f2c8a8', hair: '#5a3e28', outfit: '#485578', accent: '#e6b85c',
      pants: '#383f4a', shoe: '#3b261a', prop: 'magnifier', hairStyle: 'short', tall: false
    }
  };
  return map[portraitId] || {
    skin: '#f1c7a6', hair: '#4a3123', outfit: '#3a6652', accent: '#f4ca5c',
    pants: '#2c3539', shoe: '#38251a', prop: 'scroll', hairStyle: 'wavy', tall: false
  };
}

function renderProp(prop) {
  switch (prop) {
    case 'wand':
      return `<line x1="0" y1="0" x2="18" y2="-22" stroke="#5b341e" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="19" cy="-24" r="4" fill="#ffe478" class="char-glow-dot"/>`;
    case 'lantern':
      return `<rect x="-6" y="0" width="12" height="16" rx="3" fill="#ffd966" stroke="#3c2a1b" stroke-width="2" class="char-glow-dot"/>
              <path d="M-4 0 Q0 -7 4 0" fill="none" stroke="#3c2a1b" stroke-width="2"/>`;
    case 'book':
      return `<rect x="-9" y="-6" width="18" height="22" rx="2" fill="#7c2832" stroke="#2c171a" stroke-width="1.8"/>
              <line x1="-5" y1="-2" x2="5" y2="-2" stroke="#f4ca5c" stroke-width="1.6"/>
              <line x1="-5" y1="4" x2="5" y2="4" stroke="#f4ca5c" stroke-width="1.6"/>`;
    case 'compass':
      return `<circle cx="0" cy="4" r="8" fill="#f4d47c" stroke="#473114" stroke-width="2"/>
              <polygon points="0,-2 2.5,4 0,10 -2.5,4" fill="#c9362e"/>`;
    case 'magnifier':
      return `<circle cx="0" cy="-6" r="8" fill="rgba(180,235,255,0.65)" stroke="#d49e35" stroke-width="2.6"/>
              <line x1="4" y1="1" x2="10" y2="11" stroke="#5e3a1f" stroke-width="3" stroke-linecap="round"/>`;
    default:
      return `<rect x="-6" y="-8" width="12" height="18" rx="3" fill="#f5e6bd" stroke="#6c4d26" stroke-width="1.8"/>
              <line x1="-3" y1="-3" x2="3" y2="-3" stroke="#8a6230" stroke-width="1.4"/>
              <line x1="-3" y1="2" x2="3" y2="2" stroke="#8a6230" stroke-width="1.4"/>`;
  }
}

function renderDogSvg(kind) {
  const palette = {
    poppy: { fur: '#d99a4e', ear: '#a66828', belly: '#f5dcb6', collar: '#d94c5b', spot: '#b67532' },
    miles: { fur: '#4d3a2c', ear: '#2c2017', belly: '#c69a6f', collar: '#3f8a6e', spot: '#2c2017' },
    timmy: { fur: '#8f623d', ear: '#59391f', belly: '#caa074', collar: '#3d6ea5', spot: '#664226' }
  };
  const c = palette[kind] || palette.poppy;
  return `
    <svg class="char-svg char-svg--pet" viewBox="0 0 130 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="65" cy="128" rx="38" ry="8" fill="rgba(0,0,0,0.38)"/>
      <g class="char-tail">
        <path d="M92 84 Q112 66 106 50" fill="none" stroke="${c.fur}" stroke-width="11" stroke-linecap="round"/>
      </g>
      <g class="char-body-bob">
        <!-- Back legs -->
        <rect x="44" y="96" width="12" height="28" rx="6" fill="${c.ear}"/>
        <rect x="76" y="96" width="12" height="28" rx="6" fill="${c.ear}"/>
        <!-- Torso -->
        <ellipse cx="66" cy="90" rx="30" ry="21" fill="${c.fur}" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>
        <ellipse cx="60" cy="96" rx="18" ry="11" fill="${c.belly}"/>
        <!-- Front legs -->
        <rect x="40" y="98" width="12" height="29" rx="6" fill="${c.fur}"/>
        <rect x="68" y="98" width="12" height="29" rx="6" fill="${c.fur}"/>
        <!-- Collar -->
        <rect x="40" y="72" width="32" height="8" rx="4" fill="${c.collar}"/>
        <circle cx="56" cy="82" r="5" fill="#f7d25b" stroke="#856013" stroke-width="1.4"/>
        <!-- Head -->
        <g class="char-head-bob">
          <ellipse cx="32" cy="60" rx="9" ry="17" fill="${c.ear}" transform="rotate(-14 32 60)"/>
          <ellipse cx="74" cy="60" rx="9" ry="17" fill="${c.ear}" transform="rotate(14 74 60)"/>
          <circle cx="53" cy="54" r="24" fill="${c.fur}" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>
          <ellipse cx="53" cy="63" rx="14" ry="10" fill="${c.belly}"/>
          <g class="char-eyes">
            <circle cx="44" cy="49" r="3.6" fill="#1d1612"/>
            <circle cx="62" cy="49" r="3.6" fill="#1d1612"/>
            <circle cx="45.2" cy="47.8" r="1.2" fill="#fff"/>
            <circle cx="63.2" cy="47.8" r="1.2" fill="#fff"/>
          </g>
          <ellipse cx="53" cy="59" rx="5" ry="3.8" fill="#1d1612"/>
          <path d="M46 65 Q53 71 60 65" fill="none" stroke="#1d1612" stroke-width="2.2" stroke-linecap="round"/>
          <ellipse cx="53" cy="69" rx="4" ry="5" fill="#ef7d8d" class="char-tongue"/>
        </g>
      </g>
    </svg>
  `;
}

function renderOwlSvg() {
  return `
    <svg class="char-svg char-svg--owl" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="126" rx="28" ry="7" fill="rgba(0,0,0,0.36)"/>
      <g class="char-body-bob">
        <!-- Feet -->
        <path d="M48 118 L44 126 M48 118 L48 127 M48 118 L52 126" stroke="#d99a34" stroke-width="3" stroke-linecap="round"/>
        <path d="M72 118 L68 126 M72 118 L72 127 M72 118 L76 126" stroke="#d99a34" stroke-width="3" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="60" cy="82" rx="30" ry="38" fill="#7c563a" stroke="rgba(0,0,0,0.25)" stroke-width="2"/>
        <ellipse cx="60" cy="90" rx="20" ry="26" fill="#dec6a2"/>
        <!-- Wings -->
        <ellipse cx="30" cy="82" rx="10" ry="24" fill="#5e3f28" class="char-wing-l"/>
        <ellipse cx="90" cy="82" rx="10" ry="24" fill="#5e3f28" class="char-wing-r"/>
        <!-- Ear tufts -->
        <polygon points="36,48 30,28 48,42" fill="#5e3f28"/>
        <polygon points="84,48 90,28 72,42" fill="#5e3f28"/>
        <!-- Face disc & eyes -->
        <circle cx="48" cy="58" r="11" fill="#f7eed8"/>
        <circle cx="72" cy="58" r="11" fill="#f7eed8"/>
        <g class="char-eyes">
          <circle cx="48" cy="58" r="5.5" fill="#f2b824"/>
          <circle cx="72" cy="58" r="5.5" fill="#f2b824"/>
          <circle cx="48" cy="58" r="2.8" fill="#18120c"/>
          <circle cx="72" cy="58" r="2.8" fill="#18120c"/>
        </g>
        <polygon points="56,64 64,64 60,74" fill="#e09d2c"/>
      </g>
    </svg>
  `;
}

function renderDobbySvg() {
  return `
    <svg class="char-svg char-svg--dobby" viewBox="0 0 120 155" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="144" rx="28" ry="7" fill="rgba(0,0,0,0.4)"/>
      <g class="char-body-bob">
        <!-- Legs -->
        <rect x="46" y="114" width="10" height="28" rx="5" fill="#d9b79c"/>
        <rect x="64" y="114" width="10" height="28" rx="5" fill="#d9b79c"/>
        <!-- Tunic -->
        <polygon points="36,74 84,74 92,120 28,120" fill="#c7b698" stroke="#6c5d46" stroke-width="2"/>
        <line x1="34" y1="96" x2="86" y2="96" stroke="#7c6346" stroke-width="3"/>
        <!-- Waving Arm with Sock -->
        <g transform="translate(82,80)">
          <g class="char-arm-wave">
            <line x1="0" y1="0" x2="22" y2="-16" stroke="#d9b79c" stroke-width="9" stroke-linecap="round"/>
            <path d="M18 -20 L28 -24 L30 -12 L24 -8 L20 -10 Z" fill="#e05860" stroke="#702226" stroke-width="1.5"/>
          </g>
        </g>
        <!-- Left Arm -->
        <line x1="38" y1="80" x2="22" y2="104" stroke="#d9b79c" stroke-width="9" stroke-linecap="round"/>
        <!-- Head & Floppy Ears -->
        <g class="char-head-bob">
          <ellipse cx="26" cy="52" rx="19" ry="7" fill="#d9b79c" transform="rotate(14 26 52)"/>
          <ellipse cx="94" cy="52" rx="19" ry="7" fill="#d9b79c" transform="rotate(-14 94 52)"/>
          <ellipse cx="60" cy="48" rx="22" ry="24" fill="#e0bfa5" stroke="rgba(0,0,0,0.18)" stroke-width="2"/>
          <g class="char-eyes">
            <circle cx="51" cy="46" r="6" fill="#4fbf6a"/>
            <circle cx="69" cy="46" r="6" fill="#4fbf6a"/>
            <circle cx="51" cy="46" r="2.8" fill="#102216"/>
            <circle cx="69" cy="46" r="2.8" fill="#102216"/>
            <circle cx="53" cy="44" r="1.4" fill="#fff"/>
            <circle cx="71" cy="44" r="1.4" fill="#fff"/>
          </g>
          <path d="M54 57 Q60 63 66 57" fill="none" stroke="#6c4d3b" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
  `;
}

export function renderAnimatedCharacter(portraitId, customFriend = null) {
  if (portraitId === 'poppy' || portraitId === 'miles' || portraitId === 'timmy') {
    return renderDogSvg(portraitId);
  }
  if (portraitId === 'barnaby') {
    return renderOwlSvg();
  }
  if (portraitId === 'dobby') {
    return renderDobbySvg();
  }

  const p = humanPreset(portraitId, customFriend);
  const scaleY = p.tall ? 1.07 : 1;

  const hairBack = p.hairStyle === 'bushy'
    ? `<ellipse cx="60" cy="44" rx="28" ry="24" fill="${p.hair}"/>`
    : p.hairStyle === 'wavy'
      ? `<ellipse cx="60" cy="46" rx="24" ry="22" fill="${p.hair}"/>`
      : '';

  const hairTop = p.hairStyle === 'beard'
    ? `<ellipse cx="60" cy="30" rx="24" ry="14" fill="${p.hair}"/>
       <path d="M38 50 Q60 88 82 50 Q74 62 60 62 Q46 62 38 50 Z" fill="${p.hair}"/>`
    : `<path d="M38 42 Q40 18 60 18 Q80 18 82 42 Q72 30 60 32 Q48 30 38 42 Z" fill="${p.hair}"/>`;

  return `
    <svg class="char-svg char-svg--human" viewBox="0 0 120 175" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="164" rx="30" ry="7.5" fill="rgba(0,0,0,0.44)"/>
      <g class="char-body-bob" transform="translate(60,164) scale(1,${scaleY}) translate(-60,-164)">
        <!-- Legs & Boots -->
        <rect x="44" y="122" width="12" height="36" rx="5" fill="${p.pants}"/>
        <rect x="64" y="122" width="12" height="36" rx="5" fill="${p.pants}"/>
        <ellipse cx="48" cy="160" rx="10" ry="5.5" fill="${p.shoe}"/>
        <ellipse cx="72" cy="160" rx="10" ry="5.5" fill="${p.shoe}"/>

        <!-- Torso / Robe / Coat -->
        <path d="M36 74 Q60 68 84 74 L92 132 Q60 138 28 132 Z" fill="${p.outfit}" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>
        <!-- Accent scarf / trim -->
        <rect x="42" y="70" width="36" height="9" rx="4" fill="${p.accent}"/>
        <path d="M52 78 L50 112 L59 109 L60 78 Z" fill="${p.accent}" opacity="0.92"/>

        <!-- Left Arm holding prop -->
        <g transform="translate(36,80)">
          <g class="char-arm-prop">
            <line x1="0" y1="0" x2="-16" y2="26" stroke="${p.outfit}" stroke-width="12" stroke-linecap="round"/>
            <circle cx="-16" cy="27" r="6" fill="${p.skin}"/>
            <g transform="translate(-18,22)">
              ${renderProp(p.prop)}
            </g>
          </g>
        </g>

        <!-- Waving Right Arm -->
        <g transform="translate(84,80)">
          <g class="char-arm-wave">
            <line x1="0" y1="0" x2="20" y2="-18" stroke="${p.outfit}" stroke-width="12" stroke-linecap="round"/>
            <circle cx="21" cy="-20" r="6" fill="${p.skin}"/>
          </g>
        </g>

        <!-- Head -->
        <g class="char-head-bob">
          ${hairBack}
          <circle cx="60" cy="46" r="22" fill="${p.skin}" stroke="rgba(0,0,0,0.18)" stroke-width="2"/>
          ${hairTop}
          <g class="char-eyes">
            <circle cx="52" cy="46" r="2.8" fill="#1e1714"/>
            <circle cx="68" cy="46" r="2.8" fill="#1e1714"/>
            <circle cx="53" cy="45" r="1" fill="#fff"/>
            <circle cx="69" cy="45" r="1" fill="#fff"/>
          </g>
          <path d="M54 55 Q60 60 66 55" fill="none" stroke="#6c3f34" stroke-width="2.1" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
  `;
}
