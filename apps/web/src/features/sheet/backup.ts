import type { Draft, Entry } from './sheetModel';

const format = 'kandorya-catalogue-v1';
export function serializeDraft(draft: Draft) {
  return JSON.stringify({ format, character: draft }, null, 2);
}

// Accept only character choices. Never restore balances, computed grants, status or account data.
export function readDraft(text: string, catalog: Entry[]): Draft {
  const { format: version, character } = JSON.parse(text);
  if (
    version !== format ||
    !character ||
    typeof character.name !== 'string' ||
    !character.name.trim() ||
    character.name.length > 120
  )
    throw new Error('format');
  const { name, raceCode, archetypeCodes, skillCodes, spellCodes } = character;
  const exists = (code: string, type: string) =>
    catalog.some((e) => e.entryType === type && e.code === code);
  function check(codes: string[], type: string) {
    if (
      !Array.isArray(codes) ||
      codes.length > catalog.length ||
      new Set(codes).size !== codes.length ||
      !codes.every((c) => exists(c, type))
    )
      throw new Error('catalog');
  }
  if (raceCode !== undefined && !exists(raceCode, 'race')) throw new Error('catalog');
  check(archetypeCodes, 'archetype');
  check(skillCodes, 'skill');
  check(spellCodes, 'spell');
  return { name: name.trim(), raceCode, archetypeCodes, skillCodes, spellCodes };
}
