const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const reportPath = path.resolve(__dirname, '..', '..', '..', 'verification.md');
const report = fs.readFileSync(reportPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

test('verification report has frontmatter and a completed status', () => {
  assert.ok(report.startsWith('---\n'));
  const frontmatterEnd = report.indexOf('\n---\n');
  assert.ok(frontmatterEnd > 0);
  const frontmatter = report.slice(0, frontmatterEnd);
  assert.match(frontmatter, /^title:/m);
  assert.match(frontmatter, /^status: "Complete\b/m);
  assert.match(frontmatter, /^last_updated:/m);
});

test('verification report records code, tests, document quality, and limitations', () => {
  for (const heading of [
    '## Scope and evidence',
    '## Unit test results',
    '## Integration test results',
    '## Document content quality',
    '## Findings and blockers',
    '## Final verification status',
  ]) {
    assert.ok(report.includes(heading), `verification.md is missing ${heading}`);
  }
  assert.doesNotMatch(report, /\b(TODO|TBD|pending results)\b/i);
});
