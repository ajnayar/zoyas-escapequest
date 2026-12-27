/**
 * Diegetic Scene Hotspots mapped directly onto REAL painted objects inside
 * each First-Person room backdrop (NO floating emoji circles!).
 *
 * Interacting with these real objects in the painting gives players usable
 * Tools, Gifts, Keepsakes, and Clue Notes directly inside their Satchel & Journal.
 */

export const SCENE_HOTSPOTS = {
  wizard: {
    study: [
      {
        id: 'wz_st_telescope',
        name: 'Brass Telescope',
        x: 15, y: 54, w: 11, h: 19,
        item: {
          id: 'tool_star_lens',
          name: 'Starlight Lens',
          icon: '🔭',
          desc: 'A crystal lens that makes hidden latches shimmer brightly!',
          activatesGlow: true
        },
        journal: {
          title: 'Found: Starlight Lens',
          text: 'Tucked beside the brass telescope! Hidden switches and secret props will now shimmer softly.'
        }
      },
      {
        id: 'wz_st_orb',
        name: 'Crystal Ball',
        x: 21, y: 74, w: 9, h: 14,
        item: {
          id: 'gift_orb_charm',
          name: 'Orb Fortune Charm',
          icon: '🔮',
          desc: 'A glowing keepsake charm that whispers bonus luck.'
        },
        journal: {
          title: 'Crystal Ball Vision',
          text: 'The crystal ball swirled violet and showed: "Always collect clues from all 3 rooms before unlocking the Vault Seal!"'
        }
      },
      {
        id: 'wz_st_potions',
        name: 'Glowing Potion Bottles',
        x: 90, y: 78, w: 12, h: 16,
        item: {
          id: 'gift_shimmer_vial',
          name: 'Shimmer Vial',
          icon: '🧪',
          desc: 'A tiny safe potion vial that sparkles softly in your satchel.'
        },
        journal: {
          title: 'Study Potion Bottles',
          text: 'Found a sparkling Shimmer Vial next to the right side-table! A label reads: "Check under rugs too!"'
        }
      }
    ],
    dungeon: [
      {
        id: 'wz_dg_shelves',
        name: 'Ingredient Jars',
        x: 18, y: 42, w: 14, h: 20,
        item: {
          id: 'gift_moon_herb',
          name: 'Moonlight Herb',
          icon: '🌿',
          desc: 'A rare fragrant sprig gifted from the dungeon shelf.'
        },
        journal: {
          title: 'Found: Moonlight Herb',
          text: 'Tucked behind the glass jars! Helpful reminder: use the Hint button up to 3 times if any puzzle feels tricky.'
        }
      },
      {
        id: 'wz_dg_torch',
        name: 'Flickering Wall Torch',
        x: 82, y: 36, w: 10, h: 20,
        item: {
          id: 'tool_dungeon_spark',
          name: 'Warm Torch Spark',
          icon: '🔥',
          desc: 'Highlights secret switches and hidden clues in every room!',
          activatesGlow: true
        },
        journal: {
          title: 'Found: Warm Torch Spark',
          text: 'Captured a cozy ember in your pocket lantern! All room secrets now glow softly.'
        }
      }
    ],
    astronomy: [
      {
        id: 'wz_as_charts',
        name: 'Star Charts',
        x: 22, y: 38, w: 14, h: 18,
        item: {
          id: 'gift_star_map',
          name: 'Golden Star Map',
          icon: '🌟',
          desc: 'A rolled constellation map keepsake.'
        },
        journal: {
          title: 'Found: Golden Star Map',
          text: 'Hidden in the rolled star charts — constellations connect just like clues across earlier rooms!'
        }
      }
    ],
    vault: [
      {
        id: 'wz_va_chest',
        name: 'Side Treasure Alcove',
        x: 80, y: 68, w: 14, h: 20,
        item: {
          id: 'gift_owl_crest',
          name: 'Golden Owl Pin',
          icon: '🦉',
          desc: 'An honorary Wizard Castle Explorer pin!'
        },
        journal: {
          title: 'Found: Golden Owl Pin',
          text: 'A shiny explorer gift waiting beside the Vault archway!'
        }
      }
    ]
  },

  smuggler: {
    default: [
      {
        id: 'sm_spyglass',
        name: 'Harbor Spyglass',
        x: 16, y: 46, w: 12, h: 18,
        item: {
          id: 'tool_sm_glass',
          name: 'Brass Magnifier',
          icon: '🔍',
          desc: 'Reveals hidden smuggler latches across the island!',
          activatesGlow: true
        },
        journal: {
          title: 'Found: Brass Magnifier',
          text: 'A trusty Famous Five explorer tool! Hidden spots now shimmer softly.'
        }
      },
      {
        id: 'sm_barrel',
        name: 'Old Rope & Barrel',
        x: 84, y: 74, w: 14, h: 20,
        item: {
          id: 'gift_sm_coin',
          name: 'Lucky Island Coin',
          icon: '🪙',
          desc: 'A gleaming brass coin stamped with Kirrin Lighthouse.'
        },
        journal: {
          title: 'Found: Lucky Island Coin',
          text: 'Tucked beside the weathered barrel! Keep collecting clues for the treasure vault.'
        }
      }
    ]
  },

  school: {
    default: [
      {
        id: 'sc_globe',
        name: 'Classroom Globe',
        x: 17, y: 48, w: 12, h: 18,
        item: {
          id: 'tool_sc_prism',
          name: 'Club Prism Lens',
          icon: '🔎',
          desc: 'Highlights secret switches & hidden notes in every school room!',
          activatesGlow: true
        },
        journal: {
          title: 'Found: Club Prism Lens',
          text: 'Tucked neatly by the globe! Now every hidden spot in the school gleams softly.'
        }
      },
      {
        id: 'sc_cubby',
        name: 'Corner Trophy Shelf',
        x: 83, y: 44, w: 12, h: 18,
        item: {
          id: 'gift_sc_sticker',
          name: 'Golden Star Badge',
          icon: '🏅',
          desc: 'A shiny After-Hours Mystery Club badge!'
        },
        journal: {
          title: 'Found: Golden Star Badge',
          text: 'An official Mystery Club keepsake tucked on the shelf!'
        }
      }
    ]
  },

  pets: {
    default: [
      {
        id: 'pt_flowerpot',
        name: 'Sunlit Flower Pot',
        x: 16, y: 72, w: 12, h: 18,
        item: {
          id: 'gift_pt_ribbon',
          name: 'Golden Bow Charm',
          icon: '🎀',
          desc: 'A sparkly ribbon keepsake Poppy & Miles love!'
        },
        journal: {
          title: 'Found: Golden Bow Charm',
          text: 'Hidden behind the blossoms! Dogs always sniff out the best treasures.'
        }
      },
      {
        id: 'pt_lantern',
        name: 'Garden Lantern',
        x: 84, y: 38, w: 11, h: 19,
        item: {
          id: 'tool_pt_bell',
          name: 'Sunbeam Lantern',
          icon: '✨',
          desc: 'Lights up hidden toys & clues across the Pet Palace!',
          activatesGlow: true
        },
        journal: {
          title: 'Found: Sunbeam Lantern',
          text: 'A warm glowing helper tool! Hidden props and switches now softly sparkle.'
        }
      }
    ]
  }
};

export function getSceneHotspotsForRoom(scenarioId, roomId) {
  const byWorld = SCENE_HOTSPOTS[scenarioId];
  if (!byWorld) return [];
  return byWorld[roomId] || byWorld.default || [];
}
