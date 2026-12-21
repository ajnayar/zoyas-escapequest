/**
 * Expressive storybook SVG portraits for the customizable player avatar,
 * Harry Potter characters, Famous Five characters, customizable School Friends,
 * Poppy & Miles (dogs), Barnaby the Owl, and scenario banner illustrations.
 */

import { DEFAULT_AVATAR, FRIEND_ROLES } from '../types.js';

const REALISTIC_PORTRAITS = {
  hermione: './assets/portraits/hermione.jpg',
  ron: './assets/portraits/ron.jpg',
  dobby: './assets/portraits/dobby.jpg',
  hagrid: './assets/portraits/hagrid.jpg',
  george: './assets/portraits/george.jpg',
  julian: './assets/portraits/julian.jpg',
  anne: './assets/portraits/anne.jpg',
  timmy: './assets/portraits/timmy.jpg',
  poppy: './assets/portraits/poppy.jpg',
  miles: './assets/portraits/miles.jpg',
  barnaby: './assets/portraits/barnaby.jpg'
};

export function renderHumanPortrait(cfg = {}, bg = '#f3ebd8') {
  const a = { ...DEFAULT_AVATAR, ...cfg };
  const uid = Math.random().toString(36).slice(2, 7);

  const hairBack = {
    ponytail: `<circle cx="78" cy="40" r="14" fill="${a.hairColor}"/><path d="M26 42 Q26 16 50 16 Q74 16 74 42 L74 58 L26 58 Z" fill="${a.hairColor}"/>`,
    bob: `<path d="M22 48 Q22 14 50 14 Q78 14 78 48 L76 66 Q66 64 62 56 L38 56 Q34 64 24 66 Z" fill="${a.hairColor}"/>`,
    curly: `<g fill="${a.hairColor}"><circle cx="26" cy="34" r="12"/><circle cx="74" cy="34" r="12"/><circle cx="24" cy="50" r="11"/><circle cx="76" cy="50" r="11"/><circle cx="38" cy="21" r="13"/><circle cx="62" cy="21" r="13"/><circle cx="50" cy="18" r="13"/></g>`,
    braids: `<path d="M25 42 Q25 15 50 15 Q75 15 75 42 Z" fill="${a.hairColor}"/><rect x="21" y="42" width="11" height="32" rx="5.5" fill="${a.hairColor}"/><rect x="68" y="42" width="11" height="32" rx="5.5" fill="${a.hairColor}"/><circle cx="26.5" cy="70" r="3" fill="#eab338"/><circle cx="73.5" cy="70" r="3" fill="#eab338"/>`,
    short: `<path d="M26 44 Q25 16 50 16 Q75 16 74 44 Q64 28 50 28 Q36 28 26 44 Z" fill="${a.hairColor}"/>`,
    bun: `<circle cx="50" cy="14" r="12" fill="${a.hairColor}"/><path d="M26 44 Q26 18 50 18 Q74 18 74 44 Z" fill="${a.hairColor}"/>`
  }[a.hairStyle] || '';

  const hairBangs = a.hairStyle === 'short'
    ? `<path d="M28 36 Q38 22 50 29 Q62 22 72 36 Q60 28 50 32 Q40 28 28 36 Z" fill="${a.hairColor}"/>`
    : `<path d="M27 38 Q36 22 50 26 Q64 22 73 38 Q61 30 50 31 Q39 30 27 38 Z" fill="${a.hairColor}"/>`;

  const outfit = {
    tunic: `<path d="M18 100 Q20 72 50 72 Q80 72 82 100 Z" fill="${a.outfitColor}"/><path d="M40 72 L50 85 L60 72" fill="#f7efde" stroke="rgba(0,0,0,0.12)" stroke-width="1.5"/>`,
    cloak: `<path d="M14 100 Q18 69 50 69 Q82 69 86 100 Z" fill="${a.outfitColor}"/><path d="M36 72 L50 96 L64 72" fill="#2c2420" opacity="0.22"/><circle cx="50" cy="79" r="3.5" fill="#f0c14b"/>`,
    hoodie: `<path d="M18 100 Q20 73 50 73 Q80 73 82 100 Z" fill="${a.outfitColor}"/><path d="M36 73 Q50 84 64 73" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/><line x1="45" y1="80" x2="45" y2="92" stroke="#fff" stroke-width="2" stroke-linecap="round"/><line x1="55" y1="80" x2="55" y2="92" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    coat: `<path d="M16 100 Q20 71 50 71 Q80 71 84 100 Z" fill="${a.outfitColor}"/><polygon points="36,72 47,96 31,94" fill="rgba(0,0,0,0.16)"/><polygon points="64,72 53,96 69,94" fill="rgba(0,0,0,0.16)"/><rect x="46" y="72" width="8" height="26" fill="#f5ead4"/>`
  }[a.outfitStyle] || `<path d="M18 100 Q20 72 50 72 Q80 72 82 100 Z" fill="${a.outfitColor}"/>`;

  const scarf = a.scarfColors
    ? `<rect x="33" y="68" width="34" height="9" rx="4" fill="${a.scarfColors[0]}"/><rect x="40" y="68" width="6" height="9" fill="${a.scarfColors[1]}"/><rect x="54" y="68" width="6" height="9" fill="${a.scarfColors[1]}"/><rect x="55" y="75" width="9" height="19" rx="3" fill="${a.scarfColors[0]}"/><rect x="55" y="83" width="9" height="4" fill="${a.scarfColors[1]}"/>`
    : '';

  const accessory = {
    glasses: `<g stroke="#2a241f" stroke-width="2" fill="rgba(255,255,255,0.22)"><circle cx="40.5" cy="48" r="7"/><circle cx="59.5" cy="48" r="7"/><line x1="47.5" y1="48" x2="52.5" y2="48"/></g>`,
    star: `<polygon points="68,26 70,31 75,31 71,34 72,39 68,36 64,39 65,34 61,31 66,31" fill="#f5c644" stroke="#9e6d0b" stroke-width="1"/>`,
    hat: `<path d="M22 30 Q50 10 78 30 Z" fill="${a.outfitColor}" stroke="#231c15" stroke-width="1.5"/><ellipse cx="50" cy="30" rx="32" ry="6" fill="${a.outfitColor}" stroke="#231c15" stroke-width="1.5"/>`,
    none: ''
  }[a.accessory] || '';

  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Character portrait">
    <defs>
      <radialGradient id="bg_${uid}" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stop-color="#fffaf0"/>
        <stop offset="100%" stop-color="${bg}"/>
      </radialGradient>
      <radialGradient id="skin_${uid}" cx="42%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
        <stop offset="65%" stop-color="${a.skinTone}" stop-opacity="0"/>
        <stop offset="100%" stop-color="#3d2210" stop-opacity="0.2"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" rx="18" fill="url(#bg_${uid})"/>
    ${hairBack}
    ${outfit}
    <path d="M18 100 Q20 73 50 73 Q80 73 82 100 Z" fill="rgba(0,0,0,0.08)"/>
    <rect x="43" y="61" width="14" height="14" rx="5" fill="${a.skinTone}"/>
    <rect x="43" y="61" width="14" height="7" rx="3" fill="rgba(60,30,10,0.16)"/>
    ${scarf}
    <circle cx="50" cy="46" r="22" fill="${a.skinTone}"/>
    <circle cx="50" cy="46" r="22" fill="url(#skin_${uid})"/>
    ${hairBangs}
    <path d="M35 41 Q41 38 45 41" fill="none" stroke="${a.hairColor}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M55 41 Q59 38 65 41" fill="none" stroke="${a.hairColor}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="40.5" cy="48" rx="4.2" ry="3.4" fill="#fff"/>
    <ellipse cx="59.5" cy="48" rx="4.2" ry="3.4" fill="#fff"/>
    <circle cx="40.8" cy="48" r="2.7" fill="#4a311f"/>
    <circle cx="59.8" cy="48" r="2.7" fill="#4a311f"/>
    <circle cx="40.8" cy="48" r="1.4" fill="#18120e"/>
    <circle cx="59.8" cy="48" r="1.4" fill="#18120e"/>
    <circle cx="41.8" cy="46.8" r="0.9" fill="#fff"/>
    <circle cx="60.8" cy="46.8" r="0.9" fill="#fff"/>
    <path d="M48 49 Q50 53 52 51" fill="none" stroke="rgba(95,52,28,0.45)" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="34" cy="54" rx="4.2" ry="2.2" fill="#e5806e" opacity="0.38"/>
    <ellipse cx="66" cy="54" rx="4.2" ry="2.2" fill="#e5806e" opacity="0.38"/>
    <path d="M43 57 Q50 62.5 57 57" fill="none" stroke="#693424" stroke-width="2.1" stroke-linecap="round"/>
    ${accessory}
  </svg>`;
}

export function renderDogPortrait(variant = 'poppy') {
  const palettes = {
    poppy: {
      bg1: '#fff6e0', bg2: '#f4d9a6',
      fur: '#e5a44c', furDark: '#b87222', ear: '#ad651b',
      muzzle: '#fce9c7', patch: null, collar: '#d9534f', tag: '#f7d154', bow: true
    },
    miles: {
      bg1: '#eef7f4', bg2: '#cbe3db',
      fur: '#f9f5ec', furDark: '#d6cbb8', ear: '#6b4122',
      muzzle: '#ffffff', patch: '#7c4f2d', collar: '#297978', tag: '#f4c542', bow: false
    },
    timmy: {
      bg1: '#eef3f6', bg2: '#c9d9e3',
      fur: '#a87442', furDark: '#7a4d24', ear: '#633d1b',
      muzzle: '#e2c49c', patch: '#7d522a', collar: '#8f3028', tag: '#eab338', bow: false
    }
  };
  const p = palettes[variant] || palettes.poppy;

  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dog portrait">
    <defs>
      <radialGradient id="dogbg_${variant}" cx="35%" cy="25%" r="80%">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </radialGradient>
      <radialGradient id="dogfur_${variant}" cx="45%" cy="35%" r="65%">
        <stop offset="0%" stop-color="${p.fur}"/>
        <stop offset="100%" stop-color="${p.furDark}"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" rx="18" fill="url(#dogbg_${variant})"/>
    <ellipse cx="24" cy="48" rx="12" ry="21" transform="rotate(14 24 48)" fill="${p.ear}"/>
    <ellipse cx="76" cy="48" rx="12" ry="21" transform="rotate(-14 76 48)" fill="${p.ear}"/>
    <path d="M22 100 Q26 70 50 70 Q74 70 78 100 Z" fill="url(#dogfur_${variant})"/>
    <rect x="31" y="70" width="38" height="9" rx="4.5" fill="${p.collar}"/>
    <circle cx="50" cy="82" r="5" fill="${p.tag}" stroke="#7c560b" stroke-width="1"/>
    <circle cx="50" cy="47" r="24" fill="url(#dogfur_${variant})"/>
    ${p.patch ? `<ellipse cx="38" cy="44" rx="12" ry="10" fill="${p.patch}" opacity="0.9"/>` : ''}
    <ellipse cx="50" cy="56" rx="14.5" ry="11.5" fill="${p.muzzle}"/>
    <circle cx="40" cy="44" r="4" fill="#1e1510"/>
    <circle cx="60" cy="44" r="4" fill="#1e1510"/>
    <circle cx="41.4" cy="42.5" r="1.4" fill="#fff"/>
    <circle cx="61.4" cy="42.5" r="1.4" fill="#fff"/>
    <ellipse cx="50" cy="52" rx="6" ry="4.2" fill="#2b1e17"/>
    <ellipse cx="48.5" cy="50.8" rx="2" ry="1" fill="rgba(255,255,255,0.4)"/>
    <path d="M43 59 Q50 65 57 59" fill="none" stroke="#3b261a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M47 61 Q50 69.5 53 61 Z" fill="#e56b70"/>
    ${p.bow ? `<g transform="translate(63 23)"><ellipse cx="-5.5" cy="0" rx="6.5" ry="4.2" fill="#e25858"/><ellipse cx="5.5" cy="0" rx="6.5" ry="4.2" fill="#e25858"/><circle cx="0" cy="0" r="3" fill="#f7d154"/></g>` : ''}
  </svg>`;
}

export function renderOwlPortrait() {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Barnaby the Owl portrait">
    <defs>
      <radialGradient id="owlbg" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stop-color="#f7fae8"/><stop offset="100%" stop-color="#c9dbb8"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" rx="18" fill="url(#owlbg)"/>
    <ellipse cx="50" cy="64" rx="29" ry="30" fill="#7c5b3e"/>
    <ellipse cx="50" cy="70" rx="18" ry="20" fill="#eadbc2"/>
    <polygon points="26,32 36,19 43,34" fill="#63452c"/>
    <polygon points="74,32 64,19 57,34" fill="#63452c"/>
    <circle cx="40" cy="44" r="10.5" fill="#fff4d6"/><circle cx="40" cy="44" r="5" fill="#221912"/><circle cx="41.5" cy="42" r="1.6" fill="#fff"/>
    <circle cx="60" cy="44" r="10.5" fill="#fff4d6"/><circle cx="60" cy="44" r="5" fill="#221912"/><circle cx="61.5" cy="42" r="1.6" fill="#fff"/>
    <polygon points="50,47 45,57 55,57" fill="#e09a2b"/>
    <g stroke="#2a241f" stroke-width="2" fill="none"><circle cx="40" cy="44" r="10.5"/><circle cx="60" cy="44" r="10.5"/></g>
  </svg>`;
}

export function renderNpcPortrait(portraitId, customFriend = null) {
  if (!customFriend && REALISTIC_PORTRAITS[portraitId]) {
    const label = portraitId[0].toUpperCase() + portraitId.slice(1);
    return `<img src="${REALISTIC_PORTRAITS[portraitId]}" alt="${label} portrait" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
  }

  if (customFriend) {
    const roleCfg = FRIEND_ROLES.find((r) => r.id === customFriend.role) || FRIEND_ROLES[0];
    return renderHumanPortrait({
      hairStyle: roleCfg.hairStyle,
      hairColor: roleCfg.hair,
      skinTone: roleCfg.skin,
      outfitColor: roleCfg.outfit,
      outfitStyle: 'hoodie',
      accessory: roleCfg.accessory
    }, '#e8e2ce');
  }

  switch (portraitId) {
    case 'dick':
      return renderHumanPortrait({ hairStyle: 'short', hairColor: '#6d4423', skinTone: '#efb98e', outfitColor: '#3a6f4c', outfitStyle: 'coat', accessory: 'hat' }, '#d5e4d5');
    case 'timmy':
      return renderDogPortrait('timmy');
    case 'poppy':
      return renderDogPortrait('poppy');
    case 'miles':
      return renderDogPortrait('miles');
    case 'barnaby':
      return renderOwlPortrait();
    default:
      return renderHumanPortrait({}, '#f3ebd8');
  }
}

export function renderScenarioBannerSvg(scenarioId) {
  switch (scenarioId) {
    case 'wizard':
      return `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <circle cx="330" cy="36" r="22" fill="#f7da84" opacity="0.85"/>
        <circle cx="70" cy="28" r="2" fill="#fff"/><circle cx="130" cy="18" r="2.2" fill="#fff"/><circle cx="220" cy="24" r="1.8" fill="#fff"/><circle cx="275" cy="40" r="2" fill="#fff"/>
        <path d="M0 160 L0 112 L42 112 L42 74 L62 42 L82 74 L82 104 L132 104 L132 62 L156 26 L180 62 L180 98 L244 98 L244 68 L268 38 L292 68 L292 112 L400 112 L400 160 Z" fill="#1e1726" opacity="0.65"/>
        <rect x="57" y="78" width="10" height="16" rx="5" fill="#f7c85c"/><rect x="150" y="68" width="12" height="18" rx="6" fill="#f7c85c"/><rect x="263" y="76" width="10" height="16" rx="5" fill="#f7c85c"/>
        <path d="M210 120 Q235 104 260 120" fill="none" stroke="#f7da84" stroke-width="2" opacity="0.6"/>
      </svg>`;
    case 'smuggler':
      return `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <circle cx="80" cy="42" r="26" fill="#fce49b" opacity="0.9"/>
        <path d="M0 124 Q50 114 100 124 T200 124 T300 124 T400 124 L400 160 L0 160 Z" fill="#164252" opacity="0.72"/>
        <path d="M160 124 Q225 68 308 124 Z" fill="#5e4b38"/>
        <rect x="210" y="54" width="54" height="46" fill="#d9c6a3"/>
        <rect x="210" y="44" width="12" height="14" fill="#d9c6a3"/><rect x="231" y="44" width="12" height="14" fill="#d9c6a3"/><rect x="252" y="44" width="12" height="14" fill="#d9c6a3"/>
        <rect x="231" y="70" width="12" height="18" rx="6" fill="#2b241d"/>
        <path d="M92 120 L118 120 L112 130 L98 130 Z" fill="#8c3b2b"/><polygon points="105,94 105,118 122,114" fill="#fff7e6"/>
      </svg>`;
    case 'school':
      return `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect x="64" y="54" width="272" height="90" rx="6" fill="#8f4534" opacity="0.88"/>
        <polygon points="50,58 200,18 350,58" fill="#2d3b32"/>
        <circle cx="200" cy="44" r="14" fill="#fff7e2" stroke="#d49b2a" stroke-width="3"/>
        <line x1="200" y1="44" x2="200" y2="35" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="200" y1="44" x2="208" y2="44" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        <rect x="92" y="76" width="28" height="32" rx="4" fill="#f9e29c"/><rect x="136" y="76" width="28" height="32" rx="4" fill="#f9e29c"/>
        <rect x="236" y="76" width="28" height="32" rx="4" fill="#f9e29c"/><rect x="280" y="76" width="28" height="32" rx="4" fill="#f9e29c"/>
        <path d="M184 144 L184 96 Q200 84 216 96 L216 144 Z" fill="#4f2c1c"/>
      </svg>`;
    case 'pets':
    default:
      return `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <circle cx="326" cy="36" r="24" fill="#fff1a8" opacity="0.9"/>
        <path d="M0 120 Q95 92 200 116 T400 108 L400 160 L0 160 Z" fill="#436e36" opacity="0.8"/>
        <rect x="132" y="64" width="118" height="62" rx="6" fill="#fff6e3"/>
        <polygon points="120,66 191,26 262,66" fill="#c75c3e"/>
        <path d="M174 126 L174 92 Q191 80 208 92 L208 126 Z" fill="#824d2c"/>
        <circle cx="90" cy="112" r="18" fill="#3a6b31"/><circle cx="305" cy="108" r="22" fill="#3a6b31"/>
        <text x="275" y="136" font-size="22">🐾</text>
        <text x="64" y="140" font-size="20">🐾</text>
      </svg>`;
  }
}
