import { academicEffects, type Award } from '../academy/academyRules';
import type { ComputedStats, RuleCatalogEntry, SheetSelection } from '../index';

const BASE: ComputedStats = {
  pv: 2,
  pa: 0,
  paMagic: 0,
  pugilat: 0,
  languages: 2,
};

export function computeStats(
  selection: SheetSelection,
  _catalog: RuleCatalogEntry[],
  awards: Award[] = [],
): ComputedStats {
  const stats = { ...BASE };

  for (const code of selection.skillCodes) {
    if (code === 'SKILL_CONSTITUTION_1') {
      stats.pv = Math.min(5, stats.pv + 1);
    }
    if (code === 'SKILL_PUGILAT') {
      stats.pugilat += 1;
    }
    if (code === 'SKILL_LANGUE') {
      stats.languages += 1;
    }
  }

  const effects = academicEffects(awards);
  stats.languages += effects.languages;
  stats.pugilat += effects.pugilat;
  return stats;
}
