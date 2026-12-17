import type { RuleCatalogEntry, SheetSelection } from '../index';
import {
  canEnroll,
  hoursForNext,
  totalArcanes,
  progressionBlock,
  rankFor,
  resolveAward,
  withAcademicGifts,
  type Discipline,
  type EnrollmentInput,
  type Award,
} from './academyRules';

export type AcademyProposal = {
  disciplineCode: string;
  path: 'STANDARD' | 'SQUIRE';
  // One entry per declared arcane. A null means there is no benefit to choose.
  choices: (string | null)[];
  pendingHours?: number;
};

export function evaluateStartingPlan(
  plan: AcademyProposal[],
  disciplines: Discipline[],
  initial: SheetSelection,
  catalog: RuleCatalogEntry[],
) {
  const enrollments: (EnrollmentInput & { label: string; academyCode: string })[] = [];
  const awards: Award[] = [];
  // The curriculum supplies ranks, costs and benefits.
  for (const { disciplineCode, path, choices, pendingHours = 0 } of plan) {
    const d = disciplines.find((x) => x.code === disciplineCode);
    if (!d || d.curriculum.length !== 5 || !canEnroll(enrollments, disciplineCode).ok) return;
    if (path !== 'STANDARD' && !(path === 'SQUIRE' && d.curriculum[0].squire)) return;
    const e = {
      disciplineCode,
      path,
      rankCode: rankFor(0),
      arcaneCount: 0,
      pendingHours,
      label: d.label,
      academyCode: d.academyCode,
    };
    enrollments.push(e);
    for (const choice of choices) {
      if (progressionBlock(enrollments, e) || choice === '') return;
      const award = resolveAward(
        d,
        e,
        withAcademicGifts(initial, catalog, awards),
        catalog,
        choice ?? undefined,
      );
      if (!award) return;
      awards.push(award);
      e.arcaneCount++;
      e.rankCode = rankFor(e.arcaneCount);
    }
  }
  // A full arcane must go through the choice and award checks above.
  const required = hoursForNext(totalArcanes(enrollments));
  for (const e of enrollments) {
    const hours = e.pendingHours ?? 0;
    if (!Number.isInteger(hours) || hours < 0 || hours >= required) return;
    if (hours && (e.arcaneCount >= 5 || progressionBlock(enrollments, e) === 'ARCANE_CAP')) return;
  }
  return { enrollments, awards };
}
