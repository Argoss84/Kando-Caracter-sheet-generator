import { describe, expect, it } from 'vitest';
import { fairLimits, previewFairGain, type FairCounts, type FairState } from '../src';

const none: FairCounts = { summer: 0, interYears: 0, early2011: 0, early2012: 0, early2013: 0 };
const initial: FairState = { counts: none, limits: fairLimits(2026), peBalance: 10, maxPe: 50 };

describe('Kandorya 2026 · PE de participation', () => {
  it('counts summers from 2011 and InterKando years from 2014, both inclusive', () => {
    expect(initial.limits).toEqual({
      summer: 16,
      interYears: 13,
      early2011: 4,
      early2012: 1,
      early2013: 1,
    });
    expect(fairLimits(2027)).toEqual({ ...initial.limits, summer: 17, interYears: 14 });
  });

  it('adds two PE per summer, one per InterKando year and one per eligible early event', () => {
    const counts = { summer: 3, interYears: 2, early2011: 4, early2012: 1, early2013: 1 };
    expect(previewFairGain(initial, counts)).toEqual({ earnedPe: 14, deltaPe: 14, peBalance: 24 });
  });

  it('keeps the existing account balance on a new sheet and credits only new attendance', () => {
    const counts = { ...none, summer: 2, interYears: 1, early2011: 2 };
    const state = { ...initial, counts, peBalance: 20 };
    expect(previewFairGain(state, counts)).toEqual({ earnedPe: 0, deltaPe: 0, peBalance: 20 });
    expect(previewFairGain(state, { ...counts, summer: 3, interYears: 2 })).toEqual({
      earnedPe: 3,
      deltaPe: 3,
      peBalance: 23,
    });
  });

  it.each([
    [49, 50, 1],
    [50, 50, 0],
    [19, 20, 1],
  ])(
    'limits a summer credit on a balance of %i to the account cap of %i',
    (peBalance, maxPe, deltaPe) => {
      expect(previewFairGain({ ...initial, peBalance, maxPe }, { ...none, summer: 1 })).toEqual({
        earnedPe: 2,
        deltaPe,
        peBalance: maxPe,
      });
    },
  );

  it('rejects decreases even when another counter increases', () => {
    const state = { ...initial, counts: { ...none, interYears: 1 }, peBalance: 11 };
    expect(() => previewFairGain(state, { ...none, summer: 1 })).toThrow(RangeError);
  });

  it.each(Object.keys(none) as (keyof FairCounts)[])('validates the %s counter', (key) => {
    for (const n of [-1, 0.5, NaN, initial.limits[key] + 1]) {
      expect(() => previewFairGain(initial, { ...none, [key]: n })).toThrow(RangeError);
    }
  });
});
