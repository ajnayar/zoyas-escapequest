/**
 * Scenario Registry — instantiates any of the 4 multi-room scenarios
 * with difficulty scaling, fresh run seed, and custom school friend cast.
 */

import { createWizardScenario } from './wizardCastle.js';
import { createSmugglerScenario } from './smugglerIsland.js';
import { createSchoolScenario } from './mysterySchool.js';
import { createPetPalaceScenario } from './petPalace.js';

export const SCENARIO_META = [
  {
    id: 'wizard',
    title: 'Wizard Castle & Dungeon',
    tag: '4 Rooms · Harry Potter Cast',
    artClass: 'scenario-art--wizard',
    builder: createWizardScenario
  },
  {
    id: 'smuggler',
    title: "Smuggler's Island Castle",
    tag: '4 Rooms · Famous Five Cast',
    artClass: 'scenario-art--smuggler',
    builder: createSmugglerScenario
  },
  {
    id: 'school',
    title: 'Mystery School After-Hours',
    tag: '4 Rooms · Your School Friends',
    artClass: 'scenario-art--school',
    customizableCast: true,
    builder: createSchoolScenario
  },
  {
    id: 'pets',
    title: 'Secret Pet Palace & Garden',
    tag: '4 Rooms · Poppy & Miles',
    artClass: 'scenario-art--pets',
    builder: createPetPalaceScenario
  }
];

export function buildScenario(scenarioId, difficultyId, seed, customFriends, recentHistory = null) {
  const entry = SCENARIO_META.find((m) => m.id === scenarioId) || SCENARIO_META[0];
  const actualSeed = seed ?? Math.floor(Math.random() * 900000) + 100000;
  return entry.builder(difficultyId, actualSeed, customFriends, recentHistory);
}
