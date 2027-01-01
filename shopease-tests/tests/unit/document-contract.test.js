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

function section(text, heading, nextHeading) {
  const start = text.indexOf(heading);
  if (start < 0) return '';
  const contentStart = start + heading.length;
  const end = nextHeading ? text.indexOf(nextHeading, contentStart) : -1;
  return text.slice(contentStart, end < 0 ? undefined : end);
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
  const sections = [
    ['FR', section(requirements, '## Functional requirements', '## Non-functional requirements'), 11],
    ['NFR', section(requirements, '## Non-functional requirements', '## Acceptance criteria'), 2],
    ['AC', section(requirements, '## Acceptance criteria', '## Assumptions'), 8],
  ];

  for (const [prefix, content, expected] of sections) {
    const ids = identifiers(content, prefix);
    const uniqueIds = new Set(ids);
    assert.equal(uniqueIds.size, ids.length, `${prefix} identifiers must be unique`);
    assert.equal(uniqueIds.size, expected, `Expected ${expected} active ${prefix} entries`);
  }
});

test('implementation plan dependencies refer to earlier, existing tasks', () => {
  const plan = read('impl-plan.md');
  const taskTable = plan.split('## 3. Dependency-ordered implementation and verification tasks')[1]?.split('\n## 4. Blocked tasks')[0];
  assert.ok(taskTable, 'implementation plan must contain its dependency-ordered task table');
  const taskLines = taskTable.split(/\r?\n/).filter(line => /^\| IP-\d{3} \|/.test(line));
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
  for (const area of ['Correctness', 'Security', 'Error handling', 'Test coverage', 'Code clarity', 'DRY', 'Dependency safety']) {
    assert.ok(report.includes(area), `code-review.md is missing checklist area ${area}`);
  }
});

test('implementation executor report distinguishes completed Ready tasks from deferred work', () => {
  const report = read('implementation-executor.md');
  const frontmatter = report.slice(0, report.indexOf('\n---\n'));
  assert.match(frontmatter, /^title:/m);
  assert.match(frontmatter, /^status: "IP-019 implemented; IP-018 active-scope verification complete"$/m);
  assert.match(frontmatter, /^done_tasks:\s*\n(?:\s+- IP-00[2-9]\s*\n|\s+- IP-010\s*\n){9}/m);
  assert.match(frontmatter, /^blocked_tasks: \[\]$/m);
  assert.match(frontmatter, /^out_of_scope_items:\s*\n(?:\s+- .+\n){7}/m);
  assert.match(frontmatter, /^ready_tasks: \[\]$/m);
  assert.match(frontmatter, /^pending_verification_tasks: \[\]$/m);
  assert.match(report, /Implemented only `IP-002` through `IP-010`/);
  assert.match(report, /Deferred gates remain unimplemented/);
});

test('all workflow agents and skills commit activity-owned outputs and execute Git commands autonomously', () => {
  const agentsDirectory = path.join(repositoryRoot, '.github', 'agents');
  const skillsDirectory = path.join(repositoryRoot, '.github', 'skills');
  const workflowFiles = [
    ...fs.readdirSync(agentsDirectory)
      .filter(file => file.endsWith('.agent.md'))
      .map(file => path.join('.github', 'agents', file)),
    ...fs.readdirSync(skillsDirectory)
      .map(directory => path.join(skillsDirectory, directory, 'SKILL.md'))
      .filter(file => fs.existsSync(file))
      .map(file => path.relative(repositoryRoot, file)),
  ];

  assert.ok(workflowFiles.length > 0, 'workflow agents and skills must be discoverable');
  for (const file of workflowFiles) {
    const text = read(file);
    assert.match(text, /commit all files created or updated/i, `${file} must commit its activity-owned outputs`);
    assert.match(text, /never ask the user to execute/i, `${file} must run safe Git/terminal commands autonomously`);
  }
});

test('PR readiness defines a repeatable publish, read-back, and truthful status record', () => {
  const skill = read('.github/skills/pull-request-readiness/SKILL.md');
  assert.match(skill, /read the PR back/i);
  assert.match(skill, /published head SHA/i);
  assert.match(skill, /no checks reported/i);
  assert.match(skill, /NOT PUBLISHED/);
  assert.match(skill, /Repeatable publication checklist/);
  assert.match(skill, /verify the remote head SHA/i);
});

test('PR preparation distinguishes the merged prior PR from the published follow-up', () => {
  const report = read('pr-creation.md').split('# Historical readiness assessment')[0];
  assert.match(report, /### Previous publication: PR #1/);
  assert.match(report, /Result: \*\*MERGED\*\*/);
  assert.match(report, /Published head SHA: `fea58945ed63f290eb7612b402d4fdee14ed7ea8`/);
  assert.match(report, /### Current follow-up publication: PR #2/);
  assert.match(report, /Result: \*\*OPEN\*\*/);
  assert.match(report, /Initial published head SHA: `eb6c8574dbbefc2b23dffe0390b3b68ac309a765`/);
  assert.match(report, /Latest full GitHub metadata read-back before this record refresh: `0bfe20a06129c1fd1f4bd754cb9543bd374e096e`/);
  assert.match(report, /24 files; 497 additions, 145 deletions/);
  assert.match(report, /no checks/i);
});

test('workflow orchestrator has frontmatter, fixed serial stages, approval gates, and pre-PR commit guard', () => {
  const agent = read('.github/agents/workflow-orchestrator.agent.md');
  const skill = read('.github/skills/workflow-orchestration/SKILL.md');
  const record = read('archestrator.md');

  for (const [file, text] of [
    ['workflow-orchestrator.agent.md', agent],
    ['workflow-orchestration/SKILL.md', skill],
    ['archestrator.md', record],
  ]) {
    assert.ok(text.startsWith('---\n'), `${file} must begin with YAML frontmatter`);
    assert.ok(text.indexOf('\n---\n') > 0, `${file} must close its YAML frontmatter`);
  }

  const stages = [
    'jira-requirements',
    'architecture-designer',
    'design-reviewer',
    'implementation-planner',
    'implementation-executor',
    'code-reviewer',
    'verification-runner',
    'pull-request-preparer',
  ];
  let priorPosition = -1;
  for (const stage of stages) {
    const position = skill.indexOf(`\`${stage}\``);
    assert.ok(position > priorPosition, `${stage} must appear in the required stage order`);
    priorPosition = position;
  }

  assert.match(skill, /explicit affirmative/i);
  assert.match(skill, /after every stage/i);
  assert.match(skill, /Before invoking the PR creation agent/i);
  assert.match(skill, /all intended files.*committed/i);
  assert.match(skill, /clean worktree/i);
  assert.match(skill, /never ask the user to execute/i);
  assert.match(agent, /^\s+- agent\s*$/m);
  for (const stage of stages) {
    assert.match(agent, new RegExp(`^  - ${stage}$`, 'm'), `${stage} must be allowlisted for agent invocation`);
  }
  assert.match(agent, /do not run stages concurrently/i);
  assert.match(record, /Current stage: Requirements/);
});
