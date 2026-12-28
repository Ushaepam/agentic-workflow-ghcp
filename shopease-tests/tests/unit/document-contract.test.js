const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const repositoryRoot = path.resolve(__dirname, '..', '..', '..');
const read = relativePath => fs.readFileSync(path.join(repositoryRoot, relativePath), 'utf8')
  .replace(/^\uFEFF/, '')
  .replace(/\r\n/g, '\n');

function identifiers(text, prefix) {
  return Array.from(text.matchAll(new RegExp(`\\b${prefix}-\\d{3}\\b`, 'g')), match => match[0]);
}

test('workflow source documents have YAML frontmatter and required metadata', () => {
  const documents = [
    ['requirements.md', ['title:', 'status:', 'source:', 'last_updated:']],
    ['architecture.md', ['title:', 'status:', 'source:', 'last_updated:']],
    ['design-review.md', ['title:', 'status:', 'source:', 'last_updated:']],
    ['impl-plan.md', ['title:', 'status:', 'source:', 'last_updated:']],
    ['code-review.md', ['title:', 'status:', 'reviewed_commit:', 'base_commit:', 'last_updated:']],
  ];

  for (const [file, requiredFields] of documents) {
    const text = read(file);
    assert.ok(text.startsWith('---\n'), `${file} must begin with YAML frontmatter`);
    assert.ok(text.indexOf('\n---\n') > 0, `${file} must close its YAML frontmatter`);
    for (const field of requiredFields) {
      assert.match(text.slice(0, text.indexOf('\n---\n')), new RegExp(`^${field}`, 'm'), `${file} lacks ${field}`);
    }
  }
});

test('requirements define unique functional, non-functional, and acceptance identifiers', () => {
  const requirements = read('requirements.md');
  for (const [prefix, expected] of [['FR', 11], ['NFR', 3], ['AC', 10]]) {
    const ids = identifiers(requirements, prefix);
    const uniqueIds = new Set(ids);
    assert.equal(uniqueIds.size, ids.length, `${prefix} identifiers must be unique`);
    assert.equal(uniqueIds.size, expected, `Expected ${expected} ${prefix} entries`);
  }
});

test('implementation plan dependencies refer to earlier, existing tasks', () => {
  const plan = read('impl-plan.md');
  const taskLines = plan.split(/\r?\n/).filter(line => /^\| IP-\d{3} \|/.test(line));
  const taskIds = taskLines.map(line => line.match(/^\| (IP-\d{3}) \|/)[1]);
  const seen = new Set();

  for (const line of taskLines) {
    const id = line.match(/^\| (IP-\d{3}) \|/)[1];
    const columns = line.split('|').map(column => column.trim()).filter(Boolean);
    const dependencyColumn = columns[3];
    for (const dependency of dependencyColumn.match(/IP-\d{3}/g) || []) {
      assert.ok(taskIds.includes(dependency), `${id} references missing ${dependency}`);
      assert.ok(seen.has(dependency), `${id} appears before prerequisite ${dependency}`);
    }
    seen.add(id);
  }
});

test('code review reports all seven checklist areas and actionable report sections', () => {
  const report = read('code-review.md');
  for (const section of ['## Findings', '## Checklist coverage', '## Validation and limitations', 'PR readiness']) {
    assert.ok(report.includes(section), `code-review.md is missing ${section}`);
  }
  for (const area of ['Correctness', 'Security', 'Error handling', 'Test coverage', 'Code clarity', 'DRY Principle', 'Dependency safety']) {
    assert.ok(report.includes(area), `code-review.md is missing checklist area ${area}`);
  }
});

test('verification agent frontmatter uses its reusable skill and an agent-free name', () => {
  const agent = read('.github/agents/verification-runner.agent.md');
  const skill = read('.github/skills/comprehensive-verification/SKILL.md');
  const agentFrontmatter = agent.slice(0, agent.indexOf('\n---\n'));
  const skillFrontmatter = skill.slice(0, skill.indexOf('\n---\n'));

  assert.match(agentFrontmatter, /^name: verification-runner$/m);
  assert.doesNotMatch(agentFrontmatter.match(/^name: (.+)$/m)[1], /\bagent\b/i);
  assert.match(agentFrontmatter, /^\s+- comprehensive-verification$/m);
  assert.match(skillFrontmatter, /^name: comprehensive-verification$/m);
});

test('pull request preparer binds a reusable skill and PR draft has every required section', () => {
  const agent = read('.github/agents/pull-request-preparer.agent.md');
  const skill = read('.github/skills/pull-request-readiness/SKILL.md');
  const draft = read('pr-creation.md');
  const agentFrontmatter = agent.slice(0, agent.indexOf('\n---\n'));
  const skillFrontmatter = skill.slice(0, skill.indexOf('\n---\n'));

  assert.match(agentFrontmatter, /^name: pull-request-preparer$/m);
  assert.doesNotMatch(agentFrontmatter.match(/^name: (.+)$/m)[1], /\bagent\b/i);
  assert.match(agentFrontmatter, /^\s+- pull-request-readiness$/m);
  assert.match(skillFrontmatter, /^name: pull-request-readiness$/m);
  for (const section of ['### Summary', '### Changes Made', '### Test Evidence', '### Known Limitations', '### Reviewer Checklist', '### Changelog entry']) {
    assert.ok(draft.includes(section), `pr-creation.md is missing ${section}`);
  }
});
