export default {
  paths: ['e2e/features/**/*.feature'],
  import: ['e2e/support/world.ts', 'e2e/support/hooks.ts', 'e2e/steps/**/*.ts'],
  format: ['progress', 'html:cucumber-report.html'],
  publishQuiet: true,
};
