/** Academy caps from Kandorya rules (MVP subset). */
export const ACADEMY_CAPS = {
  maxDisciplines: 3,
  maxArcanes: 11,
  maxMasterRanks: 2,
  maxGrandMaster: 1,
};

export type EnrollmentInput = {
  disciplineCode: string;
  rankCode: string;
  arcaneCount: number;
};

export function canEnroll(
  existing: EnrollmentInput[],
  disciplineCode: string,
): { ok: boolean; error?: string } {
  if (existing.some((e) => e.disciplineCode === disciplineCode)) {
    return { ok: false, error: 'ALREADY_ENROLLED' };
  }
  if (existing.length >= ACADEMY_CAPS.maxDisciplines) {
    return { ok: false, error: 'DISCIPLINE_CAP' };
  }
  return { ok: true };
}

export function canAddArcane(totalArcanes: number): { ok: boolean; error?: string } {
  if (totalArcanes >= ACADEMY_CAPS.maxArcanes) {
    return { ok: false, error: 'ARCANE_CAP' };
  }
  return { ok: true };
}

export const RANK_ORDER = ['NOVICE', 'DISCIPLE', 'MASTER', 'GRAND_MASTER'] as const;
