// Uses the user's existing Git credential helper. Secrets stay in memory.
// Never print credentials, request headers or credential-helper stdout.
import { spawnSync } from 'node:child_process';

const repo = 'andrensaraiva/WizardSurvivors';
const action = process.argv[2] ?? 'status';
if (!['status', 'enable'].includes(action)) throw new Error('Use status or enable');
const credential = spawnSync('git', ['credential', 'fill'], {
  input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8',
  env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' }, timeout: 15000,
});
const password = credential.status === 0 ? credential.stdout.match(/^password=(.+)$/m)?.[1]?.trim() : undefined;
const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(password ? { Authorization: `Bearer ${password}` } : {}) };
async function api(path, method = 'GET', body) {
  const r = await fetch(`https://api.github.com/repos/${repo}${path}`, { method, headers: { ...headers, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}
const repository = await api('');
console.log(JSON.stringify({ repository: repo, authenticated: !!password, status: repository.status, private: repository.data.private, defaultBranch: repository.data.default_branch, canPush: repository.data.permissions?.push, canAdmin: repository.data.permissions?.admin }));
let pages = await api('/pages');
if (action === 'enable' && (pages.status === 404 || pages.data.build_type !== 'workflow')) {
  if (!password) { console.log('No existing GitHub credential is available to configure Pages.'); process.exitCode = 1; }
  else {
    pages = await api('/pages', pages.status === 404 ? 'POST' : 'PUT', { build_type: 'workflow' });
    console.log(JSON.stringify({ configurePagesStatus: pages.status, message: pages.data.message }));
    pages = await api('/pages');
  }
}
console.log(JSON.stringify({ pagesStatus: pages.status, url: pages.data.html_url, buildType: pages.data.build_type, buildStatus: pages.data.status, message: pages.data.message }));
const runs = await api('/actions/runs?per_page=3');
console.log(JSON.stringify({ actionsStatus: runs.status, runs: runs.data.workflow_runs?.map(r => ({ id: r.id, status: r.status, conclusion: r.conclusion, url: r.html_url, sha: r.head_sha })) }));
