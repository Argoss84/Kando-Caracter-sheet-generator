import { describe, expect, it } from 'vitest';
import { validateSheet, computeStats, canEnroll, applyPeDelta } from '../src';

const catalog = [
  { entryType: 'race', code: 'RACE_HUMAN', label: 'Humain', baseCostPe: 0 },
  {
    entryType: 'archetype',
    code: 'ARCH_COMBATTANT',
    label: 'Combattant',
    baseCostPe: 4,
    opensCategories: ['combat'],
  },
  {
    entryType: 'archetype',
    code: 'ARCH_ERUDIT',
    label: 'Érudit',
    baseCostPe: 2,
    opensCategories: ['scholar'],
  },
  { entryType: 'skill', code: 'SKILL_ESQUIVE', label: 'Esquive', baseCostPe: 5, category: 'combat' },
  {
    entryType: 'skill',
    code: 'SKILL_MYTHES_LEGENDES',
    label: 'Mythes',
    baseCostPe: 4,
    category: 'generic',
  },
  {
    entryType: 'skill',
    code: 'SKILL_CONSTITUTION_1',
    label: 'Constitution 1',
    baseCostPe: 3,
    category: 'generic',
  },
];

function build(i: number) {
  const variants = [
    { raceCode: 'RACE_HUMAN', archetypeCodes: ['ARCH_COMBATTANT'], skillCodes: ['SKILL_ESQUIVE'] },
    { raceCode: 'RACE_HUMAN', archetypeCodes: ['ARCH_ERUDIT'], skillCodes: ['SKILL_MYTHES_LEGENDES'] },
    { raceCode: 'RACE_HUMAN', archetypeCodes: [], skillCodes: ['SKILL_CONSTITUTION_1'] },
    { raceCode: 'RACE_HUMAN', archetypeCodes: ['ARCH_COMBATTANT', 'ARCH_ERUDIT'], skillCodes: ['SKILL_ESQUIVE'] },
  ];
  return variants[i % variants.length];
}

describe('golden builds', () => {
  for (let i = 0; i < 20; i += 1) {
    it(`build #${i + 1}`, () => {
      const selection = build(i);
      const v = validateSheet(selection, catalog, 50);
      expect(v.costPe).toBeGreaterThanOrEqual(0);
      if (selection.skillCodes.includes('SKILL_ESQUIVE') && !selection.archetypeCodes.includes('ARCH_COMBATTANT')) {
        expect(v.valid).toBe(false);
      }
      if (
        selection.archetypeCodes.includes('ARCH_ERUDIT') &&
        selection.skillCodes.includes('SKILL_MYTHES_LEGENDES')
      ) {
        expect(v.costPe).toBe(
          2 + 2, // erudit + mythes discounted
        );
      }
      const stats = computeStats(selection, catalog);
      expect(stats.pv).toBeGreaterThanOrEqual(2);
    });
  }

  it('academy enroll cap', () => {
    const existing = [
      { disciplineCode: 'A', rankCode: 'NOVICE', arcaneCount: 0 },
      { disciplineCode: 'B', rankCode: 'NOVICE', arcaneCount: 0 },
      { disciplineCode: 'C', rankCode: 'NOVICE', arcaneCount: 0 },
    ];
    expect(canEnroll(existing, 'D').ok).toBe(false);
  });

  it('pe cap', () => {
    expect(applyPeDelta(48, 5, { maxPe: 50 }).ok).toBe(false);
    expect(applyPeDelta(10, -20).ok).toBe(false);
  });
});
