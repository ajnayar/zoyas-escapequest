/**
 * First-Person 2D Scene Backdrop Resolver.
 * Maps all 16 rooms across all 4 escape worlds to their vivid painted 2D room scenes.
 */

const STATIC_ROOM_IMAGES = {
  'wizard:study': './assets/rooms/wizard_study.jpg',
  'wizard:dungeon': './assets/rooms/wizard_dungeon.jpg',
  'wizard:astronomy': './assets/rooms/wizard_astronomy.jpg',
  'wizard:vault': './assets/rooms/wizard_vault.jpg',
  'smuggler:courtyard': './assets/rooms/smuggler_courtyard.jpg',
  'smuggler:watchtower': './assets/rooms/smuggler_watchtower.jpg',
  'smuggler:tunnel': './assets/rooms/smuggler_tunnel.jpg',
  'smuggler:vault': './assets/rooms/smuggler_vault.jpg',
  'school:homeroom': './assets/rooms/school_homeroom.jpg',
  'school:library': './assets/rooms/school_library.jpg',
  'school:lab': './assets/rooms/school_lab.jpg',
  'school:lobby': './assets/rooms/school_lobby.jpg',
  'pets:sunroom': './assets/rooms/pets_sunroom.jpg',
  'pets:pantry': './assets/rooms/pets_pantry.jpg',
  'pets:garden': './assets/rooms/pets_garden.jpg',
  'pets:pavilion': './assets/rooms/pets_pavilion.jpg'
};

export function getFirstPersonBackdropSrc(scenarioId, roomId) {
  return STATIC_ROOM_IMAGES[`${scenarioId}:${roomId}`] || './assets/rooms/wizard_study.jpg';
}
