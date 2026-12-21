/**
 * Multi-profile localStorage persistence for Zoya's EscapeQuest.
 * Stores profiles (defaulting to Zoya), custom player avatars, custom school friends,
 * best star ratings per scenario & difficulty, unlocked trophies, audio prefs,
 * and active mid-scenario auto-saves.
 */

import { DEFAULT_AVATAR, DEFAULT_SCHOOL_FRIENDS } from '../types.js';

const STORAGE_KEY = 'zoyas_escapequest_v1';

function createProfile(id, name, isDefault = false) {
  return {
    id,
    name,
    isDefault,
    avatar: { ...DEFAULT_AVATAR },
    schoolFriends: DEFAULT_SCHOOL_FRIENDS.map((f) => ({ ...f })),
    selectedDifficulty: 'cozy',
    bestStars: {}, // key: `${scenarioId}:${difficultyId}` -> 1..3
    bestTimes: {}, // key: `${scenarioId}:${difficultyId}` -> seconds
    completedScenarios: [], // scenarioIds
    trophies: [], // trophy ids
    recentHistory: { riddles: [], words: [], jigsaws: [], patterns: [] },
    activeSave: null
  };
}

function createInitialData() {
  const zoya = createProfile('zoya', 'Zoya', true);
  return {
    version: 1,
    activeProfileId: 'zoya',
    settings: {
      sfx: true,
      music: false,
      darkMode: false,
      viewMode: 'firstPerson',
      showDpad: null // null = auto-detect touch device
    },
    profiles: [zoya]
  };
}

class ProfileStore {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialData();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
        return createInitialData();
      }
      // Ensure every profile has all required fields
      parsed.profiles = parsed.profiles.map((p) => ({
        ...createProfile(p.id, p.name, p.isDefault),
        ...p,
        avatar: { ...DEFAULT_AVATAR, ...(p.avatar || {}) },
        recentHistory: {
          riddles: [],
          words: [],
          jigsaws: [],
          patterns: [],
          ...(p.recentHistory || {})
        },
        schoolFriends: Array.isArray(p.schoolFriends) && p.schoolFriends.length >= 3
          ? p.schoolFriends
          : DEFAULT_SCHOOL_FRIENDS.map((f) => ({ ...f }))
      }));
      if (!parsed.profiles.some((p) => p.id === parsed.activeProfileId)) {
        parsed.activeProfileId = parsed.profiles[0].id;
      }
      parsed.settings = { sfx: true, music: false, darkMode: false, viewMode: 'firstPerson', showDpad: null, ...(parsed.settings || {}) };
      return parsed;
    } catch {
      return createInitialData();
    }
  }

  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota or private-mode errors gracefully
    }
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.persist();
  }

  getProfiles() {
    return this.data.profiles;
  }

  getActiveProfile() {
    return this.data.profiles.find((p) => p.id === this.data.activeProfileId) || this.data.profiles[0];
  }

  setActiveProfile(profileId) {
    if (this.data.profiles.some((p) => p.id === profileId)) {
      this.data.activeProfileId = profileId;
      this.persist();
    }
  }

  addProfile(name) {
    const clean = name.trim().slice(0, 20);
    if (!clean) return null;
    const id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const profile = createProfile(id, clean, false);
    this.data.profiles.push(profile);
    this.data.activeProfileId = id;
    this.persist();
    return profile;
  }

  deleteProfile(profileId) {
    const target = this.data.profiles.find((p) => p.id === profileId);
    if (!target || target.isDefault) return false;
    this.data.profiles = this.data.profiles.filter((p) => p.id !== profileId);
    if (this.data.activeProfileId === profileId) {
      this.data.activeProfileId = this.data.profiles[0].id;
    }
    this.persist();
    return true;
  }

  setDifficulty(difficultyId) {
    const p = this.getActiveProfile();
    p.selectedDifficulty = difficultyId;
    this.persist();
  }

  setAvatar(avatarCfg) {
    const p = this.getActiveProfile();
    p.avatar = { ...DEFAULT_AVATAR, ...avatarCfg };
    this.persist();
  }

  setSchoolFriends(friends) {
    const p = this.getActiveProfile();
    const cleaned = friends
      .map((f, idx) => ({
        id: f.id || `f${idx + 1}`,
        name: (f.name || '').trim().slice(0, 18) || DEFAULT_SCHOOL_FRIENDS[idx % DEFAULT_SCHOOL_FRIENDS.length].name,
        role: f.role || 'bookworm'
      }))
      .slice(0, 5);
    if (cleaned.length >= 3) {
      p.schoolFriends = cleaned;
      this.persist();
    }
  }

  saveActiveRun(runState) {
    const p = this.getActiveProfile();
    p.activeSave = runState;
    this.persist();
  }

  clearActiveRun() {
    const p = this.getActiveProfile();
    p.activeSave = null;
    this.persist();
  }

  resetActiveProfileProgress() {
    const p = this.getActiveProfile();
    p.bestStars = {};
    p.bestTimes = {};
    p.completedScenarios = [];
    p.trophies = [];
    p.activeSave = null;
    this.persist();
  }

  getBestStars(scenarioId, difficultyId) {
    const p = this.getActiveProfile();
    return p.bestStars[`${scenarioId}:${difficultyId}`] || 0;
  }

  getTotalStars() {
    const p = this.getActiveProfile();
    return Object.values(p.bestStars).reduce((acc, v) => acc + v, 0);
  }

  recordVictory(summary) {
    const p = this.getActiveProfile();
    const key = `${summary.scenarioId}:${summary.difficultyId}`;
    const prevStars = p.bestStars[key] || 0;
    if (summary.stars > prevStars) {
      p.bestStars[key] = summary.stars;
    }
    const prevTime = p.bestTimes[key];
    if (prevTime == null || summary.elapsedSeconds < prevTime) {
      p.bestTimes[key] = summary.elapsedSeconds;
    }
    if (!p.completedScenarios.includes(summary.scenarioId)) {
      p.completedScenarios.push(summary.scenarioId);
    }

    // Check newly unlocked trophies
    const newlyUnlocked = [];
    const unlock = (id) => {
      if (!p.trophies.includes(id)) {
        p.trophies.push(id);
        newlyUnlocked.push(id);
      }
    };

    unlock(`${summary.scenarioId}_escape`);
    if (summary.stars === 3) unlock(`${summary.scenarioId}_3star`);
    if (summary.difficultyId === 'detective') unlock('detective_clear');
    if (summary.difficultyId === 'sherlock') unlock('sherlock_clear');
    if (summary.hintsUsed === 0) unlock('no_hint_clear');
    if (['wizard', 'smuggler', 'school', 'pets'].every((id) => p.completedScenarios.includes(id))) {
      unlock('all_four_worlds');
    }

    p.activeSave = null;
    this.persist();
    return newlyUnlocked;
  }

  getRecentHistory() {
    const p = this.getActiveProfile();
    return p.recentHistory || { riddles: [], words: [], jigsaws: [], patterns: [] };
  }

  recordScenarioHistory(scenario) {
    if (!scenario || !scenario.puzzles) return;
    const p = this.getActiveProfile();
    const h = p.recentHistory || { riddles: [], words: [], jigsaws: [], patterns: [] };
    const pushUniqueCap = (arr, val, cap = 16) => {
      if (!val) return arr;
      const next = arr.filter((x) => x !== val);
      next.push(val);
      return next.slice(-cap);
    };

    for (const puz of Object.values(scenario.puzzles)) {
      if (puz.type === 'riddle' && puz.riddleId) h.riddles = pushUniqueCap(h.riddles, puz.riddleId, 18);
      if (puz.type === 'cipher' && puz.answer) h.words = pushUniqueCap(h.words, puz.answer, 14);
      if (puz.type === 'jigsaw') h.jigsaws = pushUniqueCap(h.jigsaws, `${puz.artTheme}:${puz.artVariant}`, 8);
      if (puz.type === 'visualPattern' && puz.patternId) h.patterns = pushUniqueCap(h.patterns, puz.patternId, 12);
    }
    p.recentHistory = h;
    this.persist();
  }
}

export const store = new ProfileStore();
