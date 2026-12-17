import { draftOf, preview, sheetModel } from './sheetModel';
import { readDraft, serializeDraft } from './backup';

const catalog = [
  { code: 'R', entryType: 'race', label: 'Race de test', baseCostPe: 2 },
  { code: 'A', entryType: 'archetype', label: 'Scribe', grants: ['G'], baseCostPe: 3 },
  { code: 'G', entryType: 'skill', label: 'Plume', baseCostPe: 0 },
  {
    code: 'S',
    entryType: 'spell',
    label: 'Encre',
    baseCostPe: 2,
    purchaseRequirements: { featureAll: ['G'] },
  },
];
const draft = {
  name: 'Alix',
  raceCode: 'R',
  archetypeCodes: ['A'],
  skillCodes: [],
  spellCodes: ['S'],
};

test('a catalogue grant opens a spell without turning into a purchase', () => {
  const detail = preview({}, catalog, 7, draft);
  expect(detail.validation).toMatchObject({ valid: true, costPe: 7 });
  expect(detail.selections.skillCodes).toEqual(['G']);
  expect(draftOf(detail, catalog)).toEqual(draft);
  const changed = preview(detail, catalog, 7, { ...draftOf(detail, catalog), archetypeCodes: [] });
  expect(changed.selections.skillCodes).toEqual([]);
  expect(changed.selections.spellCodes).toEqual(['S']);
  expect(changed.validation.valid).toBe(false);
  expect(sheetModel(changed, catalog).errors[0]).toContain('Plume');
});

test('the points preview responds to the supplied balance and prices', () => {
  const detail = preview({}, catalog, 6, draft);
  expect(detail.validation.errors).toContain('PE_INSUFFICIENT');
  const next = catalog.map((e) => (e.code === 'R' ? { ...e, baseCostPe: 1 } : e));
  expect(preview(detail, next, 6, draft).validation).toMatchObject({ valid: true, costPe: 6 });
});

test('backup uses only known choices, ignores account data and rejects duplicate or unknown codes', () => {
  const saved = JSON.parse(serializeDraft(draft));
  saved.character.peBalance = 1000;
  saved.character.status = 'ACTIVE';
  expect(readDraft(JSON.stringify(saved), catalog)).toEqual(draft);
  for (const codes of [['S', 'S'], ['R'], ['OLD']]) {
    saved.character.spellCodes = codes;
    expect(() => readDraft(JSON.stringify(saved), catalog)).toThrow();
  }
});
test('academic spell and skill gifts survive preview without becoming purchases in backups', () => {
  const data = {
    awards: [
      {
        disciplineCode: 'TEST',
        level: 1,
        description: 'Test',
        gifts: ['G', 'S'],
        discounts: { A: 2 },
        languages: 2,
      },
    ],
  };
  const input = { ...draft, archetypeCodes: [], skillCodes: [], spellCodes: [] };
  const detail = preview(data, catalog, 2, input);
  expect(detail.validation).toMatchObject({ valid: true, costPe: 2 });
  expect(detail.computedStats.languages).toBe(4);
  expect(detail.selections.spellCodes).toEqual(['S']);
  expect(sheetModel(detail, catalog).spells[0]).toMatchObject({
    academic: true,
    cost: 0,
    gift: true,
  });
  expect(readDraft(serializeDraft(draftOf(detail, catalog)), catalog)).toEqual(input);
});
