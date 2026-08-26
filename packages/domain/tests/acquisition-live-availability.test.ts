import { describe, expect, it } from 'vitest';
import {
  evaluateAcquisition,
  evaluateCatalogAvailability,
  validateSheet,
  type RuleCatalogEntry,
} from '../src';

const catalog: RuleCatalogEntry[] = [
  { entryType: 'race', code: 'RACE_HUMAN', label: 'Humain', baseCostPe: 0 },
  {
    entryType: 'archetype',
    code: 'ARCH_MAGICIEN',
    label: 'Magicien',
    baseCostPe: 4,
    opensCategories: ['magic'],
    grants: ['SKILL_LIVRE_DE_SORTS'],
  },
  {
    entryType: 'archetype',
    code: 'ARCH_COMBATTANT',
    label: 'Combattant',
    baseCostPe: 4,
    opensCategories: ['combat'],
  },
  {
    entryType: 'skill',
    code: 'SKILL_LIVRE_DE_SORTS',
    label: 'Livre',
    baseCostPe: 0,
    category: 'magic',
    purchaseRequirements: { archetypeAny: ['ARCH_MAGICIEN'] },
  },
  {
    entryType: 'skill',
    code: 'SKILL_ARMURE',
    label: 'Armure',
    baseCostPe: 2,
    category: 'combat',
    purchaseRequirements: { archetypeAny: ['ARCH_COMBATTANT'] },
  },
  {
    entryType: 'spell',
    code: 'SPELL_LUMIERE',
    label: 'Lumière',
    baseCostPe: 1,
    category: 'spell',
    purchaseRequirements: {
      archetypeAny: ['ARCH_MAGICIEN'],
      featureAll: ['SKILL_LIVRE_DE_SORTS'],
    },
  },
];

describe('live availability after archetype toggle (FR-004h/i)', () => {
  it('marks previously selected spell invalid when Magicien is removed (not selectable, has blockers)', () => {
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SPELL_LUMIERE')!,
      {
        raceCode: 'RACE_HUMAN',
        archetypeCodes: [],
        skillCodes: [],
        spellCodes: ['SPELL_LUMIERE'],
      },
      catalog,
    );
    expect(av.selectable).toBe(false);
    expect(av.blockers.length).toBeGreaterThan(0);
  });

  it('keeps selected combat skill invalid after Combattant removal while validateSheet still sees the selection', () => {
    const selection = {
      raceCode: 'RACE_HUMAN',
      archetypeCodes: [] as string[],
      skillCodes: ['SKILL_ARMURE'],
      spellCodes: [] as string[],
    };
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SKILL_ARMURE')!,
      selection,
      catalog,
    );
    expect(av.selectable).toBe(false);

    const v = validateSheet(selection, catalog, 50);
    expect(v.valid).toBe(false);
    expect(v.errors.some((e) => e.includes('ARMURE'))).toBe(true);
    expect(selection.skillCodes).toEqual(['SKILL_ARMURE']);
  });

  it('evaluateCatalogAvailability unlocks spells when Magicien is added', () => {
    const before = evaluateCatalogAvailability(
      { archetypeCodes: [], skillCodes: [], spellCodes: [] },
      catalog,
    );
    expect(before.find((a) => a.code === 'SPELL_LUMIERE')?.selectable).toBe(false);

    const after = evaluateCatalogAvailability(
      { archetypeCodes: ['ARCH_MAGICIEN'], skillCodes: [], spellCodes: [] },
      catalog,
    );
    expect(after.find((a) => a.code === 'SPELL_LUMIERE')?.selectable).toBe(true);
    expect(after.find((a) => a.code === 'SKILL_ARMURE')?.selectable).toBe(false);
  });
});
