import {
  evaluateCatalogAvailability,
  type RuleCatalogEntry,
  type SheetSelection,
} from '@kandorya/domain';

export type CatalogEntryLike = {
  entryType: string;
  code: string;
  label: string;
  baseCostPe: number;
  category?: string;
  opensCategories?: string[];
  grants?: string[];
  purchaseRequirements?: {
    archetypeAny?: string[];
    featureAll?: string[];
    featureAny?: string[];
  };
  useRequirements?: Array<{ type: string; value?: string }>;
};

export type AvailabilityRow = {
  code: string;
  selectable: boolean;
  blockers: Array<{ code: string; message: string }>;
};

/** Map API/offline catalog entries into domain types for client-side preview. */
export function toDomainCatalog(entries: CatalogEntryLike[]): RuleCatalogEntry[] {
  return entries.map((e) => ({
    entryType: e.entryType,
    code: e.code,
    label: e.label,
    baseCostPe: e.baseCostPe,
    category: e.category,
    opensCategories: e.opensCategories,
    grants: e.grants,
    purchaseRequirements: e.purchaseRequirements,
    useRequirements: e.useRequirements,
  }));
}

/** Immediate skill/spell availability for the proposed selection (FR-004h). */
export function computeAvailability(
  catalog: CatalogEntryLike[],
  selection: SheetSelection,
): AvailabilityRow[] {
  return evaluateCatalogAvailability(selection, toDomainCatalog(catalog), ['skill', 'spell']);
}
