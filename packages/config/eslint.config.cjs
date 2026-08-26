module.exports = {
  root: true,
  ignorePatterns: ["dist/", "build/", "node_modules/", "coverage/"],
  env: { browser: true, es2022: true, node: true },
  parserOptions: { ecmaVersion: "latest", sourceType: "module" },
  extends: ["eslint:recommended"],
};
