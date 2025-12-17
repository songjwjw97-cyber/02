import { StarforceConfig, ItemType, ItemState } from "./types";

export const MAX_STARS = 25;

// Simplified Starforce Table (Lighter than original Maple)
// 0-10: High success, no drop
// 11-15: Moderate success, no drop
// 16-20: Low success, drop on fail
// 21-25: Very low success, drop on fail
export const getStarforceConfig = (currentStars: number): StarforceConfig => {
  if (currentStars < 5) return { successRate: 1.0, keepOnFail: true }; // Guaranteed
  if (currentStars < 10) return { successRate: 0.95 - ((currentStars - 5) * 0.05), keepOnFail: true }; // 95% down to 75%
  if (currentStars < 15) return { successRate: 0.70 - ((currentStars - 10) * 0.05), keepOnFail: true }; // 70% down to 50%
  if (currentStars < 20) return { successRate: 0.30, keepOnFail: false }; // Hard wall
  return { successRate: 0.10, keepOnFail: false }; // Hell tier
};

export const INITIAL_ITEMS: Record<ItemType, ItemState> = {
  WEAPON: { 
    id: 'w1', 
    type: 'WEAPON', 
    name: 'Arcane Umbra Saber', 
    level: 0, 
    baseStat: 200, 
    currentStat: 200, 
  },
  HAT: { 
    id: 'h1', 
    type: 'HAT', 
    name: 'Royal Knight Helm', 
    level: 0, 
    baseStat: 50, 
    currentStat: 50,
  },
  TOP: { 
    id: 't1', 
    type: 'TOP', 
    name: 'Eagle Eye Armor', 
    level: 0, 
    baseStat: 80, 
    currentStat: 80,
  },
  BOTTOM: { 
    id: 'b1', 
    type: 'BOTTOM', 
    name: 'Trixter Pants', 
    level: 0, 
    baseStat: 80, 
    currentStat: 80,
  },
  SHOES: { 
    id: 's1', 
    type: 'SHOES', 
    name: 'Tyrant Boots', 
    level: 0, 
    baseStat: 40, 
    currentStat: 40,
  },
  CAPE: { 
    id: 'c1', 
    type: 'CAPE', 
    name: 'Absolab Cape', 
    level: 0, 
    baseStat: 30, 
    currentStat: 30,
  },
};

// Stat multiplier logic
export const calculateNewStat = (base: number, stars: number): number => {
  // Exponential-ish growth
  let multiplier = 1;
  if (stars > 0) multiplier += stars * 0.05; // 0-15 linear
  if (stars > 15) multiplier += (stars - 15) * 0.2; // 16+ massive boost
  return Math.floor(base * multiplier);
};