// An explicit allowlist keeps credentials, audit records, characters and dependent rows local.
const tables = [
  'iam.role',
  'rules.ruleset',
  'rules.rule_entry',
  'rules.rule_prerequisite',
  'rules.rule_incompatibility',
  'rules.rule_effect',
  'rules.rule_cap',
  'rules.rule_use_requirement',
  'rules.rule_requirement_override',
  'i18n.locale',
  'i18n.catalog_translation',
  'i18n.ui_translation',
  'academy.discipline',
];
module.exports = tables;
