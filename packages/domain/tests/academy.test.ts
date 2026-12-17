import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  academicEffects,
  evaluateStartingPlan,
  arcaneAt,
  canEnroll,
  choicesFor,
  computeStats,
  hoursError,
  hoursForNext,
  lessonError,
  progressionBlock,
  rankFor,
  resolveAward,
  validateSheet,
  withAcademicGifts,
  type Discipline,
  type Lesson,
} from '../src';
const sql = readFileSync(
  new URL('../../../database/seeds/009_academy_2026.sql', import.meta.url),
  'utf8',
);
const disciplines: Discipline[] = Array.from(
  sql.matchAll(/\('(DISC_\w+)', '(\w+)', '([^']+)', (\d+), \$json\$([\s\S]+?)\$json\$/g),
  (m) => ({
    code: m[1],
    academyCode: m[2],
    label: m[3],
    sourcePage: Number(m[4]),
    curriculum: JSON.parse(m[5]),
  }),
);
const enrollment = (arcaneCount: number, disciplineCode = 'A') => ({
  disciplineCode,
  arcaneCount,
  rankCode: rankFor(arcaneCount),
});
const empty = { skillCodes: [], archetypeCodes: [], spellCodes: [] };
const catalog = [
  { code: 'SPELL_A', label: 'Sort', entryType: 'spell', baseCostPe: 2 },
  { code: 'R', label: 'Race', entryType: 'race', baseCostPe: 0 },
  { code: 'SKILL_CONSTITUTION_1', label: 'Constitution', entryType: 'skill', baseCostPe: 3 },
  { code: 'ARCH_COMBATTANT', label: 'Combattant', entryType: 'archetype', baseCostPe: 4 },
];
const find = (name: string) => disciplines.find((d) => d.code === 'DISC_' + name)!;
describe('Livret académique 2026', () => {
  it('exposes every published path and resolves every choice', () => {
    expect(new Set(disciplines.map((d) => d.code)).size).toBe(20);
    expect(new Set(disciplines.map((d) => d.academyCode)).size).toBe(4);
    for (const d of disciplines) {
      expect(d.curriculum.length).toBe(5);
      for (const path of d.curriculum[0].squire ? ['SQUIRE', 'STANDARD'] : ['STANDARD']) {
        d.curriculum.forEach((_, i) => {
          const e = { ...enrollment(i, d.code), path };
          const a = arcaneAt(d, i, path);
          const choices = choicesFor(a, catalog);
          for (const choice of choices.length ? choices : [undefined]) {
            expect(resolveAward(d, e, empty, catalog, choice)?.description.length).toBeGreaterThan(
              5,
            );
          }
          expect(resolveAward(d, e, empty, catalog, 'FORGED')).toBeUndefined();
        });
      }
    }
  });
  it('counts hours globally and allows the eleventh arcane', () => {
    expect(Array.from({ length: 11 }, (_, i) => hoursForNext(i))).toEqual([
      2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect([0, 1, 2, 3, 4, 5].map(rankFor)).toEqual([
      'ENROLLED',
      'NOVICE',
      'NOVICE',
      'DISCIPLE',
      'MASTER',
      'GRAND_MASTER',
    ]);
    expect(canEnroll([enrollment(2)], 'B').ok).toBe(false);
    expect(canEnroll([enrollment(3)], 'B').ok).toBe(true);
    expect(
      progressionBlock([enrollment(3), enrollment(4, 'B'), enrollment(3, 'C')], enrollment(3)),
    ).toBeUndefined();
    expect(
      progressionBlock([enrollment(3), enrollment(4, 'B'), enrollment(4, 'C')], enrollment(3)),
    ).toBe('ARCANE_CAP');
    expect(progressionBlock([enrollment(4), enrollment(4, 'B')], enrollment(4))).toBe('EXCLUSIVE');
    expect(progressionBlock([enrollment(3), enrollment(5, 'B')], enrollment(3))).toBe('EXCLUSIVE');
  });
  it('limits each game day and reserves practice for supervised extra hours', () => {
    const lesson: Lesson = {
      disciplineCode: 'A',
      slot: 'AM',
      day: '2026-07-12',
      activity: 'COURSE',
    };
    const error = (changes: Partial<Lesson>, slots: string[] = [], hours = 0) =>
      lessonError({ ...lesson, ...changes }, hours, 3, slots, lesson.day);
    expect(error({ slot: 'FULL' })).toBeUndefined();
    expect(error({ slot: 'FULL' }, ['PM'])).toBe('DAY_LIMIT');
    expect(error({}, ['AM'])).toBe('DAY_LIMIT');
    expect(error({ slot: 'PM' }, ['AM'])).toBeUndefined();
    expect(error({ day: '2026-02-31' })).toBe('INVALID_DAY');
    expect(error({ activity: 'PRACTICE', mentor: 'Ada' }, [], 1)).toBe('MENTOR_REQUIRED');
    expect(error({ activity: 'RESEARCH', mentor: 'Ada' }, [], 2)).toBeUndefined();
    expect(error({ slot: 'FULL' }, [], 2)).toBe('TOO_MANY_HOURS');
  });
  it('caps reductions, preserves purchases, grants stats and does not reimburse duplicate gifts', () => {
    const d = find('CAC');
    const a = resolveAward(d, enrollment(0), empty, catalog)!;
    const gift = resolveAward(d, enrollment(1), empty, catalog)!;
    const awards = [a, a, a, gift];
    const s = withAcademicGifts(
      { ...empty, raceCode: 'R', archetypeCodes: ['ARCH_COMBATTANT'] },
      catalog,
      awards,
    );
    expect(validateSheet(s, catalog, 0, awards).costPe).toBe(0);
    expect(computeStats(s, catalog, awards).pv).toBe(3);
    const duplicate = resolveAward(d, enrollment(1), s, catalog)!;
    expect(validateSheet(s, catalog, 10, [duplicate])).toMatchObject({
      costPe: 7,
      warnings: [expect.any(String)],
    });
    expect(
      academicEffects([resolveAward(find('ARENES'), enrollment(2), empty, catalog)!]).pugilat,
    ).toBe(2);
  });
  it('handles squire, ritual progression and a definitive spell', () => {
    const e = { ...enrollment(1), path: 'SQUIRE' };
    expect(resolveAward(find('COMMANDEMENT'), e, empty, catalog)?.gifts).toEqual([
      'SKILL_PREMIERS_SECOURS',
    ]);
    expect(
      resolveAward(
        find('RITUALISTIQUE'),
        e,
        { ...empty, skillCodes: ['SKILL_RITUALISTE_1'] },
        catalog,
      )?.gifts,
    ).toEqual(['SKILL_RITUALISTE_2']);
    expect(
      resolveAward(find('SORCELLERIE'), enrollment(2), empty, catalog, 'SPELL_A')?.discounts,
    ).toEqual({ SPELL_A: 2 });
  });
});

describe('academy hours', () => {
  it('accepts whole hours up to the next arcane, including partial additions', () => {
    expect(hoursError(1, 0, 2)).toBeUndefined();
    expect(hoursError(3, 1, 4)).toBeUndefined();
    expect(hoursError(4, 1, 4)).toBe('TOO_MANY_HOURS');
    for (const invalid of [-1, 0, 0.5, NaN, Infinity]) {
      expect(hoursError(invalid, 0, 2)).toBe('INVALID_HOURS');
    }
  });
});

describe('starting academy proposals', () => {
  const first = {
    disciplineCode: 'DISC_CAC',
    path: 'STANDARD' as const,
    choices: [null, null, null],
  };
  const second = {
    ...first,
    disciplineCode: disciplines.find((d) => d.code !== 'DISC_CAC')!.code,
    choices: [],
  };
  it('keeps partial hours without granting an arcane or bypassing the required choice', () => {
    const plan = (pendingHours: number) =>
      evaluateStartingPlan([{ ...first, pendingHours }], disciplines, empty, catalog);
    expect(plan(3)?.enrollments[0].pendingHours).toBe(3);
    expect(plan(3)?.awards).toHaveLength(3);
    for (const invalid of [-1, 0.5, 4, 5]) expect(plan(invalid)).toBeUndefined();
  });
  it('replays each choice and checks the Disciple prerequisite', () => {
    const result = evaluateStartingPlan([first, second], disciplines, empty, catalog);
    expect(result?.enrollments.map((e) => e.rankCode)).toEqual(['DISCIPLE', 'ENROLLED']);
    expect(result?.awards[1].gifts).toEqual(['SKILL_CONSTITUTION_1']);
    expect(
      evaluateStartingPlan([{ ...first, choices: [null] }, second], disciplines, empty, catalog),
    ).toBeUndefined();
  });
  it('rejects invalid codes, duplicates, impossible ranks and invented benefits', () => {
    for (const plan of [
      [first, first],
      [{ ...first, disciplineCode: 'UNKNOWN' }],
      [{ ...first, choices: Array(6).fill(null) }],
      [{ ...first, choices: ['INVENTED'] }],
    ]) {
      expect(evaluateStartingPlan(plan, disciplines, empty, catalog)).toBeUndefined();
    }
  });
});
