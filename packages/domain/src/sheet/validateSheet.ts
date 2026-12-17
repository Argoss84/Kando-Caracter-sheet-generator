import type { RuleCatalogEntry, SheetSelection, ValidationResult } from '../index';
import { academicEffects, type Award } from '../academy/academyRules';
import { evaluateAcquisition } from './evaluateAcquisition';

function byType(entries: RuleCatalogEntry[], type: string) {
  return entries.filter((e) => e.entryType === type);
}

/** Mythes et Légendes: 4 PE base, 2 PE if Érudit */
export function skillCost(skill: RuleCatalogEntry, archetypeCodes: string[]): number {
  if (skill.code === 'SKILL_MYTHES_LEGENDES' && archetypeCodes.includes('ARCH_ERUDIT')) {
    return 2;
  }
  if (skill.code === 'SKILL_MYTHES_LEGENDES' && skill.category === 'scholar') {
    return skill.baseCostPe;
  }
  return skill.baseCostPe;
}

function effectiveOwned(selection: SheetSelection, catalog: RuleCatalogEntry[]): Set<string> {
  const owned = new Set<string>([
    ...(selection.archetypeCodes || []),
    ...(selection.skillCodes || []),
    ...(selection.spellCodes || []),
  ]);
  for (const code of selection.archetypeCodes || []) {
    const arch = catalog.find((e) => e.entryType === 'archetype' && e.code === code);
    for (const g of arch?.grants || []) owned.add(g);
  }
  return owned;
}

export function academicCost(
  entry: RuleCatalogEntry,
  arches: string[],
  effects: ReturnType<typeof academicEffects>,
) {
  const base = entry.entryType === 'skill' ? skillCost(entry, arches) : entry.baseCostPe;
  return effects.gifts.has(entry.code)
    ? 0
    : Math.max(0, base - (effects.discounts[entry.code] || 0));
}

export function validateSheet(
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
  availablePe: number,
  awards: Award[] = [],
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const a of awards) {
    for (const code of a.duplicates || []) {
      const label = catalog.find((e) => e.code === code)?.label || code;
      warnings.push(
        label + ' déjà acquis. Aucun remboursement automatique, à vérifier avec les organisateurs.',
      );
    }
  }
  let costPe = 0;
  const effects = academicEffects(awards);
  const cost = (entry: RuleCatalogEntry) => academicCost(entry, selection.archetypeCodes, effects);

  const races = byType(catalog, 'race');
  const archetypes = byType(catalog, 'archetype');
  const skills = byType(catalog, 'skill');
  const spells = byType(catalog, 'spell');
  const owned = effectiveOwned(selection, catalog);

  if (!selection.raceCode) {
    errors.push('RACE_REQUIRED');
  } else if (!races.some((r) => r.code === selection.raceCode)) {
    errors.push('RACE_UNKNOWN');
  } else {
    costPe += races.find((r) => r.code === selection.raceCode)!.baseCostPe;
  }

  for (const code of selection.archetypeCodes || []) {
    const a = archetypes.find((x) => x.code === code);
    if (!a) errors.push(`ARCHETYPE_UNKNOWN:${code}`);
    else costPe += cost(a);
  }

  for (const code of selection.skillCodes || []) {
    const s = skills.find((x) => x.code === code);
    if (!s) {
      errors.push(`SKILL_UNKNOWN:${code}`);
      continue;
    }
    // Free grants are 0 PE even if listed
    const isGrant =
      effects.gifts.has(code) ||
      [...(selection.archetypeCodes || [])].some((ac) => {
        const a = archetypes.find((x) => x.code === ac);
        return a?.grants?.includes(code);
      });
    const avail = evaluateAcquisition(s, selection, catalog);
    if (!avail.selectable && !owned.has(code)) {
      errors.push(`SKILL_PREREQ:${code}:${avail.blockers.map((b) => b.code).join('|')}`);
    } else if (!isGrant) {
      // Re-check with selection excluding this skill for featureAll chains
      const without = {
        ...selection,
        skillCodes: (selection.skillCodes || []).filter((c) => c !== code),
      };
      const avail2 = evaluateAcquisition(s, without, catalog);
      if (!avail2.selectable) {
        errors.push(`SKILL_PREREQ:${code}:${avail2.blockers.map((b) => b.code).join('|')}`);
      }
    }
    if (!isGrant) costPe += cost(s);
  }

  for (const code of selection.spellCodes || []) {
    const sp = spells.find((x) => x.code === code);
    if (!sp) {
      errors.push(`SPELL_UNKNOWN:${code}`);
      continue;
    }
    if (effects.gifts.has(code)) continue;
    const without = {
      ...selection,
      spellCodes: (selection.spellCodes || []).filter((c) => c !== code),
    };
    const avail = evaluateAcquisition(sp, without, catalog);
    if (!avail.selectable) {
      errors.push(`SPELL_PREREQ:${code}:${avail.blockers.map((b) => b.code).join('|')}`);
    }
    costPe += cost(sp);
  }

  if (costPe > availablePe) {
    errors.push('PE_INSUFFICIENT');
  }

  return { valid: errors.length === 0, errors, warnings, costPe };
}
