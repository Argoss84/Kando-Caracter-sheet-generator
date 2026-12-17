export type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
  costPe: number;
};

export type ComputedStats = {
  pv: number;
  pa: number;
  paMagic: number;
  pugilat: number;
  languages: number;
};

export type PurchaseRequirements = {
  archetypeAny?: string[];
  featureAll?: string[];
  featureAny?: string[];
};

export type UseRequirement = {
  type: string;
  value?: string;
  parameters?: Record<string, unknown>;
};

export type RuleCatalogEntry = {
  entryType: string;
  code: string;
  label: string;
  description?: string;
  baseCostPe: number;
  category?: string;
  opensCategories?: string[];
  /** Free features granted when this archetype is taken */
  grants?: string[];
  purchaseRequirements?: PurchaseRequirements;
  useRequirements?: UseRequirement[];
};

export type RuleCatalogView = {
  rulesetId: string;
  versionLabel: string;
  entries: RuleCatalogEntry[];
};

export type SheetSelection = {
  raceCode?: string;
  archetypeCodes: string[];
  skillCodes: string[];
  spellCodes?: string[];
};

export { validateSheet, skillCost } from './sheet/validateSheet';
export { computeStats } from './sheet/computeStats';
export { applyPeDelta } from './pe/peBalance';
export type { PeCap } from './pe/peBalance';
export * from './pe/fairs';
export { evaluateAcquisition, evaluateCatalogAvailability } from './sheet/evaluateAcquisition';
export type { AcquisitionBlocker, OptionAvailability } from './sheet/evaluateAcquisition';
export * from './academy/academyRules';
export * from './academy/startingPlan';
export { academicCost } from './sheet/validateSheet';
