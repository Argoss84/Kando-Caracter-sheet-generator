import type { RuleCatalogEntry, SheetSelection } from '../index';

export const ACADEMY_CAPS = {
  maxDisciplines: 3,
  maxArcanes: 11,
  maxMasterRanks: 2,
  maxGrandMaster: 1,
};
export const RANK_ORDER = ['NOVICE', 'DISCIPLE', 'MASTER', 'GRAND_MASTER'] as const;
export const ARCANE_LABELS = ['Novice I', 'Novice II', 'Disciple', 'Maître', 'Grand Maître'];
export const rankFor = (count: number) => ['ENROLLED', 'NOVICE', ...RANK_ORDER][Math.min(count, 5)];
export const hoursForNext = (count: number) => Math.max(2, count + 1);

export type EnrollmentInput = {
  disciplineCode: string;
  rankCode: string;
  arcaneCount: number;
  pendingHours?: number;
  awaitingReview?: boolean;
  path?: string;
  pendingChoice?: string;
};
export type Benefit = {
  gifts?: string[];
  discounts?: Record<string, number>;
  languages?: number;
  pugilat?: number;
};
export type Arcane = Benefit & {
  description: string;
  squire?: Arcane;
  choices?: Record<string, Benefit>;
  immunity?: string;
  ritual?: boolean;
  spellChoice?: 'sort' | 'incantation';
};
export type Discipline = {
  code: string;
  label: string;
  academyCode: string;
  sourcePage: number;
  curriculum: Arcane[];
};
export type Award = Benefit & {
  disciplineCode: string;
  level: number;
  description: string;
  choice?: string;
  duplicates?: string[];
};
export const totalArcanes = (list: EnrollmentInput[]) =>
  list.reduce((n, e) => n + e.arcaneCount, 0);

export function canEnroll(existing: EnrollmentInput[], disciplineCode: string) {
  if (existing.some((e) => e.disciplineCode === disciplineCode))
    return { ok: false, error: 'ALREADY_ENROLLED' };
  if (existing.length >= ACADEMY_CAPS.maxDisciplines) return { ok: false, error: 'DISCIPLINE_CAP' };
  if (existing.some((e) => e.awaitingReview)) return { ok: false, error: 'REVIEW' };
  if (existing.some((e) => e.arcaneCount < 3)) return { ok: false, error: 'DISCIPLE_REQUIRED' };
  return canAddArcane(totalArcanes(existing));
}
export function canAddArcane(totalArcanes: number) {
  return totalArcanes >= ACADEMY_CAPS.maxArcanes
    ? { ok: false, error: 'ARCANE_CAP' }
    : { ok: true };
}
export function progressionBlock(list: EnrollmentInput[], current: EnrollmentInput) {
  const others = list.filter((e) => e.disciplineCode !== current.disciplineCode);
  if (current.arcaneCount >= 5) return 'COMPLETE';
  if (current.awaitingReview || others.some((e) => e.awaitingReview)) return 'REVIEW';
  if (totalArcanes(list) >= ACADEMY_CAPS.maxArcanes) return 'ARCANE_CAP';
  if (others.some((e) => e.arcaneCount < 3) && current.arcaneCount >= 3) return 'DISCIPLE_REQUIRED';
  if (current.arcaneCount >= 3) {
    if (
      others.some((e) => e.arcaneCount >= 5) ||
      (current.arcaneCount === 4 && others.some((e) => e.arcaneCount >= 4))
    )
      return 'EXCLUSIVE';
    if (others.filter((e) => e.arcaneCount >= 4).length >= ACADEMY_CAPS.maxMasterRanks)
      return 'MASTER_CAP';
  }
  return undefined;
}

export function arcaneAt(d: Discipline, index: number, path?: string) {
  const arcane = d.curriculum[index];
  return path === 'SQUIRE' && arcane?.squire ? arcane.squire : arcane;
}
export function choicesFor(arcane: Arcane, catalog: RuleCatalogEntry[]) {
  if (arcane.immunity) return ['NONE', arcane.immunity];
  if (arcane.spellChoice)
    return catalog
      .filter(
        (e) =>
          e.entryType === 'spell' &&
          !(arcane.spellChoice === 'incantation' && e.code.startsWith('SPELL_PROJECTILE_')),
      )
      .map((e) => e.code);
  return Object.keys(arcane.choices || {});
}

// Freeze alternatives at acquisition. A future draft must never reassign a definitive choice.
export function resolveAward(
  d: Discipline,
  e: EnrollmentInput,
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
  choice?: string,
): Award | undefined {
  const arcane = arcaneAt(d, e.arcaneCount, e.path);
  if (!arcane) return;
  const options = choicesFor(arcane, catalog);
  if (options.length || arcane.spellChoice ? !choice || !options.includes(choice) : !!choice)
    return;
  const benefit = choice && arcane.choices ? arcane.choices[choice] : arcane;
  let { gifts, discounts, languages, pugilat } = benefit;
  if (arcane.ritual)
    gifts = [
      selection.skillCodes.includes('SKILL_RITUALISTE_1')
        ? 'SKILL_RITUALISTE_2'
        : 'SKILL_RITUALISTE_1',
    ];
  if (arcane.spellChoice === 'sort' && choice) discounts = { [choice]: 2 };
  if (arcane.immunity && choice === arcane.immunity) discounts = { SKILL_IMMUNITE: 2 };
  // A free grant is not a refund on a skill already bought (PE reference §10.6).
  const owned = new Set([...selection.skillCodes, ...(selection.spellCodes || [])]);
  const duplicates = gifts?.filter((code) => owned.has(code));
  return {
    duplicates,
    disciplineCode: d.code,
    level: e.arcaneCount + 1,
    description: arcane.description,
    choice,
    gifts: gifts?.filter((code) => !owned.has(code)),
    discounts,
    languages,
    pugilat,
  };
}
export function academicEffects(awards: Award[]) {
  const gifts = new Set<string>(),
    discounts: Record<string, number> = {};
  let languages = 0,
    pugilat = 0;
  for (const a of awards) {
    for (const g of a.gifts || []) gifts.add(g);
    for (const [code, value] of Object.entries(a.discounts || {})) {
      // The base catalogue has one generic immunity, never refund several effects on it.
      discounts[code] = code === 'SKILL_IMMUNITE' ? value : (discounts[code] || 0) + value;
    }
    languages += a.languages || 0;
    pugilat += a.pugilat || 0;
  }
  return { gifts, discounts, languages, pugilat };
}
export function withAcademicGifts(
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
  awards: Award[],
) {
  const { gifts } = academicEffects(awards);
  const add = (codes: string[], type: string) =>
    Array.from(
      new Set([
        ...codes,
        ...catalog.filter((e) => e.entryType === type && gifts.has(e.code)).map((e) => e.code),
      ]),
    );
  return {
    ...selection,
    skillCodes: add(selection.skillCodes, 'skill'),
    spellCodes: add(selection.spellCodes || [], 'spell'),
  };
}
export type HourEntry = {
  disciplineCode: string;
  hours: number;
  choice?: string;
};

export function hoursError(hours: number, pending: number, required: number) {
  if (!Number.isInteger(hours) || hours < 1) return 'INVALID_HOURS';
  if (pending + hours > required) return 'TOO_MANY_HOURS';
}

export type Lesson = {
  disciplineCode: string;
  day: string;
  slot: 'AM' | 'PM' | 'FULL';
  activity: 'COURSE' | 'PRACTICE' | 'RESEARCH';
  choice?: string;
  mentor?: string;
};
export function lessonError(
  body: Lesson,
  pending: number,
  required: number,
  slots: string[],
  today: string,
) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(body.day) ||
    !Number.isFinite(Date.parse(body.day)) ||
    new Date(body.day).toISOString().slice(0, 10) !== body.day ||
    body.day > today
  )
    return 'INVALID_DAY';
  if (
    !['AM', 'PM', 'FULL'].includes(body.slot) ||
    !['COURSE', 'PRACTICE', 'RESEARCH'].includes(body.activity)
  )
    return 'INVALID_LESSON';
  if (slots.includes('FULL') || slots.includes(body.slot) || (body.slot === 'FULL' && slots.length))
    return 'DAY_LIMIT';
  if (body.activity !== 'COURSE' && (pending < 2 || !body.mentor?.trim())) return 'MENTOR_REQUIRED';
  if (pending + (body.slot === 'FULL' ? 2 : 1) > required) return 'TOO_MANY_HOURS';
  return undefined;
}
