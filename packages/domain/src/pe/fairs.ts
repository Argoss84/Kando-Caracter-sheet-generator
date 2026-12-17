// Règles de jeu de juin 2026, p. 7. Both official Inters in a year count as one.
const fairPe = { summer: 2, interYears: 1, early2011: 1, early2012: 1, early2013: 1 };
export type FairCounts = typeof fairPe;
export const fairKeys = Object.keys(fairPe) as (keyof FairCounts)[];
export type FairState = {
  counts: FairCounts;
  limits: FairCounts;
  peBalance: number;
  maxPe: number;
};

export function fairLimits(year: number): FairCounts {
  return {
    summer: Math.max(0, year - 2011 + 1),
    interYears: Math.max(0, year - 2014 + 1),
    early2011: 4,
    early2012: 1,
    early2013: 1,
  };
}

// Only the extra attendances since the previous declaration earn PE.
export function previewFairGain(state: FairState, counts: FairCounts) {
  let earnedPe = 0;
  for (const key of fairKeys) {
    const total = counts[key];
    if (!Number.isInteger(total) || total < state.counts[key] || total > state.limits[key]) {
      throw new RangeError(key);
    }
    earnedPe += (total - state.counts[key]) * fairPe[key];
  }
  const deltaPe = Math.min(earnedPe, Math.max(0, state.maxPe - state.peBalance));
  return { earnedPe, deltaPe, peBalance: state.peBalance + deltaPe };
}
