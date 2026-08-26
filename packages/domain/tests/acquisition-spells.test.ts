import { describe, expect, it } from 'vitest';
import {
  evaluateAcquisition,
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
    code: 'ARCH_ROUBLARD',
    label: 'Roublard',
    baseCostPe: 4,
    opensCategories: ['rogue'],
    grants: ['SKILL_VOL'],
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
    code: 'SKILL_VOL',
    label: 'Vol',
    baseCostPe: 0,
    category: 'rogue',
    purchaseRequirements: { archetypeAny: ['ARCH_ROUBLARD'] },
  },
  {
    entryType: 'skill',
    code: 'SKILL_CROCHETAGE',
    label: 'Crochetage',
    baseCostPe: 4,
    category: 'rogue',
    purchaseRequirements: { archetypeAny: ['ARCH_ROUBLARD'], featureAll: ['SKILL_VOL'] },
  },
  {
    entryType: 'skill',
    code: 'SKILL_CAMBRIOLAGE',
    label: 'Cambriolage',
    baseCostPe: 2,
    category: 'rogue',
    purchaseRequirements: {
      archetypeAny: ['ARCH_ROUBLARD'],
      featureAll: ['SKILL_VOL', 'SKILL_CROCHETAGE'],
    },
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
  {
    entryType: 'spell',
    code: 'SPELL_PROJECTILE_1',
    label: 'PM1',
    baseCostPe: 2,
    category: 'spell',
    purchaseRequirements: {
      archetypeAny: ['ARCH_MAGICIEN'],
      featureAll: ['SKILL_LIVRE_DE_SORTS'],
    },
  },
  {
    entryType: 'spell',
    code: 'SPELL_PROJECTILE_2',
    label: 'PM2',
    baseCostPe: 4,
    category: 'spell',
    purchaseRequirements: {
      archetypeAny: ['ARCH_MAGICIEN'],
      featureAll: ['SKILL_LIVRE_DE_SORTS', 'SPELL_PROJECTILE_1'],
    },
  },
];

describe('acquisition spells/talents', () => {
  it('blocks spell without Magicien', () => {
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SPELL_LUMIERE')!,
      { archetypeCodes: [], skillCodes: [], spellCodes: [] },
      catalog,
    );
    expect(av.selectable).toBe(false);
    expect(av.blockers.some((b) => b.code.includes('ARCHETYPE') || b.message.includes('ARCH_'))).toBe(
      true,
    );
  });

  it('allows spell with Magicien grant Livre', () => {
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SPELL_LUMIERE')!,
      { archetypeCodes: ['ARCH_MAGICIEN'], skillCodes: [], spellCodes: [] },
      catalog,
    );
    expect(av.selectable).toBe(true);
  });

  it('blocks Projectile 2 without 1', () => {
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SPELL_PROJECTILE_2')!,
      { archetypeCodes: ['ARCH_MAGICIEN'], skillCodes: [], spellCodes: [] },
      catalog,
    );
    expect(av.selectable).toBe(false);
    expect(av.blockers.some((b) => b.code.includes('PROJECTILE_1'))).toBe(true);
  });

  it('allows Projectile 2 with 1', () => {
    const av = evaluateAcquisition(
      catalog.find((e) => e.code === 'SPELL_PROJECTILE_2')!,
      {
        archetypeCodes: ['ARCH_MAGICIEN'],
        skillCodes: [],
        spellCodes: ['SPELL_PROJECTILE_1'],
      },
      catalog,
    );
    expect(av.selectable).toBe(true);
  });

  it('rejects Cambriolage without Crochetage', () => {
    const v = validateSheet(
      {
        raceCode: 'RACE_HUMAN',
        archetypeCodes: ['ARCH_ROUBLARD'],
        skillCodes: ['SKILL_CAMBRIOLAGE'],
        spellCodes: [],
      },
      catalog,
      50,
    );
    expect(v.valid).toBe(false);
    expect(v.errors.some((e) => e.includes('CAMBRIOLAGE'))).toBe(true);
  });

  it('accepts Cambriolage with Vol grant + Crochetage', () => {
    const v = validateSheet(
      {
        raceCode: 'RACE_HUMAN',
        archetypeCodes: ['ARCH_ROUBLARD'],
        skillCodes: ['SKILL_CROCHETAGE', 'SKILL_CAMBRIOLAGE'],
        spellCodes: [],
      },
      catalog,
      50,
    );
    expect(v.valid).toBe(true);
  });
});
