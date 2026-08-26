import type { RuleCatalogEntry, SheetSelection } from '../index';

export type AcquisitionBlocker = {
  code: string;
  message: string;
};

export type OptionAvailability = {
  code: string;
  selectable: boolean;
  blockers: AcquisitionBlocker[];
};

export type PurchaseRequirements = {
  archetypeAny?: string[];
  featureAll?: string[];
  featureAny?: string[];
};

/** Owned codes for prerequisite checks. Excludes `excludeCode` so a selected
 * option is still evaluated against acquisition rules (FR-004i invalid-selected). */
function ownedSet(
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
  excludeCode?: string,
): Set<string> {
  const owned = new Set<string>([
    ...(selection.archetypeCodes || []),
    ...(selection.skillCodes || []),
    ...(selection.spellCodes || []),
  ]);
  // Free archetype grants (Livre de Sorts, Vol, Prières, …)
  for (const code of selection.archetypeCodes || []) {
    const arch = catalog.find((e) => e.entryType === 'archetype' && e.code === code);
    for (const g of arch?.grants || []) owned.add(g);
  }
  if (excludeCode) owned.delete(excludeCode);
  return owned;
}

export function evaluateAcquisition(
  entry: RuleCatalogEntry,
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
): OptionAvailability {
  const blockers: AcquisitionBlocker[] = [];
  const owned = ownedSet(selection, catalog, entry.code);
  const req = entry.purchaseRequirements;

  if (req?.archetypeAny?.length) {
    const ok = req.archetypeAny.some((a) => owned.has(a));
    if (!ok) {
      blockers.push({
        code: `MISSING_ARCHETYPE_ANY`,
        message: `Nécessite un de : ${req.archetypeAny.join(', ')}`,
      });
    }
  }

  if (req?.featureAll?.length) {
    for (const f of req.featureAll) {
      if (!owned.has(f)) {
        blockers.push({
          code: `MISSING_FEATURE_${f}`,
          message: `Nécessite ${f}`,
        });
      }
    }
  }

  if (req?.featureAny?.length) {
    const ok = req.featureAny.some((f) => owned.has(f));
    if (!ok) {
      blockers.push({
        code: `MISSING_FEATURE_ANY`,
        message: `Nécessite un de : ${req.featureAny.join(', ')}`,
      });
    }
  }

  // Category gate when no explicit archetypeAny (legacy opensCategories path)
  if (!req?.archetypeAny?.length && entry.category && entry.category !== 'generic') {
    const opened = new Set<string>(['generic']);
    for (const code of selection.archetypeCodes || []) {
      const a = catalog.find((x) => x.entryType === 'archetype' && x.code === code);
      a?.opensCategories?.forEach((c) => opened.add(c));
    }
    if (!opened.has(entry.category)) {
      blockers.push({
        code: `CATEGORY_LOCKED_${entry.category}`,
        message: `Catégorie « ${entry.category} » non ouverte par vos archétypes`,
      });
    }
  }

  return {
    code: entry.code,
    selectable: blockers.length === 0,
    blockers,
  };
}

export function evaluateCatalogAvailability(
  selection: SheetSelection,
  catalog: RuleCatalogEntry[],
  entryTypes: string[] = ['skill', 'spell'],
): OptionAvailability[] {
  return catalog
    .filter((e) => entryTypes.includes(e.entryType))
    .map((e) => evaluateAcquisition(e, selection, catalog));
}
