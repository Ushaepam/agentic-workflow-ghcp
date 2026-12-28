const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const playwrightCli = path.join(projectRoot, 'node_modules', '@playwright', 'test', 'cli.js');
const suites = [
  {
    name: 'Unit and document-contract tests',
    args: ['--test', 'tests/unit/app-logic.test.js', 'tests/unit/document-contract.test.js'],
  },
  {
    name: 'Playwright integration tests',
    args: [playwrightCli, 'test'],
  },
];

let failedSuites = 0;
for (const suite of suites) {
  console.log(`\n=== ${suite.name} ===`);
  const result = spawnSync(process.execPath, suite.args, {
    cwd: projectRoot,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`${suite.name} could not start: ${result.error.message}`);
    failedSuites += 1;
  } else if (result.status !== 0) {
    console.error(`${suite.name} failed with exit code ${result.status}.`);
    failedSuites += 1;
  }
}

if (failedSuites > 0) {
  console.error(`\n${failedSuites} verification suite(s) failed.`);
  process.exitCode = 1;
} else {
  console.log('\nAll verification suites passed.');
}
