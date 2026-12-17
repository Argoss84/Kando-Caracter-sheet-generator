import { computeAvailability } from './computeAvailability';
import {
  computeStats,
  academicCost,
  academicEffects,
  withAcademicGifts,
  type Award,
  type AcademyProposal,
  type EnrollmentInput,
  validateSheet,
  type ComputedStats,
  type OptionAvailability,
  type RuleCatalogEntry,
  type SheetSelection,
  type ValidationResult,
} from '@kandorya/domain';

export type Entry = RuleCatalogEntry;
export type Detail = {
  id: string;
  name: string;
  status: string;
  rowVersion: number;
  rulesetId: string;
  rejectionReason?: string | null;
  selections: SheetSelection;
  purchasedSkillCodes?: string[];
  purchasedSpellCodes?: string[];
  awards?: Award[];
  peBalance?: number;
  academyPlan?: AcademyProposal[];
  proposedEnrollments?: (EnrollmentInput & { label: string; academyCode: string })[];
  validation: ValidationResult;
  computedStats: ComputedStats;
  optionAvailability: OptionAvailability[];
  overrideGrants: Pick<Entry, 'code' | 'label' | 'description'>[];
};

export type Draft = SheetSelection & { name: string };

export function grantsOf(catalog: Entry[], arches: string[]) {
  return new Set(
    catalog
      .filter((e) => e.entryType === 'archetype' && arches.includes(e.code))
      .flatMap((e) => e.grants || []),
  );
}

export function draftOf(detail: Detail, catalog: Entry[]): Draft {
  const { selections: s } = detail;
  const gifts = grantsOf(catalog, s.archetypeCodes);
  const effects = academicEffects(detail.awards || []);
  effects.gifts.forEach((code) => gifts.add(code));
  return {
    name: detail.name,
    ...s,
    skillCodes: detail.purchasedSkillCodes ?? s.skillCodes.filter((code) => !gifts.has(code)),
    spellCodes:
      detail.purchasedSpellCodes ?? (s.spellCodes || []).filter((code) => !gifts.has(code)),
  };
}

// Reuse the same domain calculations as the API while a draft is in flight.
export function preview(
  detail: Detail,
  catalog: Entry[],
  budget: number,
  { name, ...input }: Draft,
): Detail {
  const gifts = grantsOf(catalog, input.archetypeCodes);
  const awards = detail.awards || [];
  const selections = withAcademicGifts(
    {
      ...input,
      skillCodes: Array.from(new Set(input.skillCodes.concat(Array.from(gifts)))),
    },
    catalog,
    awards,
  );
  const race = catalog.find((e) => e.entryType === 'race' && e.code === input.raceCode);
  return {
    ...detail,
    name,
    selections,
    purchasedSkillCodes: input.skillCodes,
    purchasedSpellCodes: input.spellCodes,
    computedStats: computeStats(selections, catalog, awards),
    validation: validateSheet(selections, catalog, budget, awards),
    optionAvailability: computeAvailability(catalog, selections),
    overrideGrants: catalog.filter(
      (e) => e.entryType === 'power' && race?.grants?.includes(e.code),
    ),
  };
}

export function sheetModel(detail: Detail, catalog: Entry[]) {
  const s = detail.selections;
  const gifts = grantsOf(catalog, s.archetypeCodes);
  const effects = academicEffects(detail.awards || []);
  effects.gifts.forEach((code) => gifts.add(code));
  const entries = new Map(catalog.map((e) => [e.code, e]));
  const label = (code: string) => entries.get(code)?.label || code;
  const cost = (e: Entry) => (gifts.has(e.code) ? 0 : academicCost(e, s.archetypeCodes, effects));
  const availability = new Map(detail.optionAvailability.map((a) => [a.code, a]));
  const explain = (code: string) =>
    availability
      .get(code)
      ?.blockers.map((b) => b.message.replace(/[A-Za-z0-9_-]+/g, label))
      .join(' · ');
  const errors = detail.validation.errors.map((err) => {
    const [key, code] = err.split(':');
    switch (key) {
      case 'PE_INSUFFICIENT':
        return 'Vous dépassez votre solde de PE.';
      case 'RACE_REQUIRED':
        return 'Choisissez une race.';
      case 'RACE_UNKNOWN':
        return 'Cette race ne figure plus au catalogue.';
      case 'SPELL_PREREQ':
      case 'SKILL_PREREQ':
        return label(code) + ' — ' + (explain(code) || 'Prérequis manquants');
      default:
        return code ? label(code) + ' — choix absent du catalogue' : err;
    }
  });
  const rows = (codes: string[]) =>
    codes.map((code) => ({
      code,
      label: label(code),
      cost: entries.has(code) ? cost(entries.get(code)!) : undefined,
      gift: gifts.has(code),
      academic: effects.gifts.has(code) || !!effects.discounts[code],
    }));
  const arch = rows(s.archetypeCodes),
    race = rows(s.raceCode ? [s.raceCode] : []),
    skills = rows(s.skillCodes),
    spells = rows(s.spellCodes || []);
  const powers = detail.overrideGrants.map((g) => entries.get(g.code) || g);
  return {
    detail,
    catalog,
    label,
    cost,
    availability,
    explain,
    errors,
    arch,
    race,
    skills,
    spells,
    powers,
    gifts,
    effects,
    entries,
  };
}
export type Model = ReturnType<typeof sheetModel>;
export const toggle = (list: string[], code: string) =>
  list.includes(code) ? list.filter((x) => x !== code) : list.concat(code);
