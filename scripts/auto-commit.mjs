import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { watch } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const gitArgs = ['-c', `safe.directory=${root.replaceAll('\\', '/')}`];
const dryRun = process.argv.includes('--dry-run');
const IGNORED_WATCH_RE = /(^|\/)(\.git|bin|obj|TestResults|\.vs|\.idea)(\/|$)|\.db(-(shm|wal))?$/i;

let timer;
let busy = false;
let rerun = false;
let failedStatus = null;

function git(args, { allowFailure = false, input } = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn('git', [...gitArgs, ...args], { cwd: root, windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', chunk => { stdout += chunk.toString('utf8'); });
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    if (input !== undefined) child.stdin.end(input);
    child.on('error', reject);
    child.on('close', code => {
      if (code && !allowFailure) reject(new Error(stderr.trim() || `git ${args[0]} failed (${code})`));
      else resolvePromise({ stdout: stdout.trim(), stderr: stderr.trim(), code });
    });
  });
}

function gitBytes(args, { allowFailure = false } = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn('git', [...gitArgs, ...args], { cwd: root, windowsHide: true });
    const stdout = [];
    let stderr = '';
    child.stdout.on('data', chunk => stdout.push(chunk));
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', code => {
      if (code && !allowFailure) reject(new Error(stderr.trim() || `git ${args[0]} failed (${code})`));
      else resolvePromise({ stdout: Buffer.concat(stdout), stderr: stderr.trim(), code });
    });
  });
}

function splitNul(buffer) {
  const entries = [];
  let start = 0;
  for (let i = 0; i < buffer.length; i++) {
    if (buffer[i] === 0) {
      if (i > start) entries.push(buffer.subarray(start, i));
      start = i + 1;
    }
  }
  return entries;
}

function parsePorcelainPaths(buffer) {
  const entries = splitNul(buffer);
  const paths = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry.length <= 3) continue;
    const xy = entry.subarray(0, 2).toString('ascii');
    paths.push(entry.subarray(3));
    // Porcelain -z rename/copy records include the source path as the next NUL-delimited entry.
    if (/[RC]/.test(xy) && entries[i + 1]) {
      paths.push(entries[++i]);
    }
  }
  return paths;
}

function detectScope(lowerFiles) {
  const scopes = [
    ['src/cimolarul.domain/', 'domain'],
    ['src/cimolarul.application/', 'application'],
    ['src/cimolarul.infrastructure/', 'infrastructure'],
    ['src/cimolarul.api/', 'api'],
    ['src/cimolarul.staffweb/', 'staffweb'],
    ['tests/cimolarul.domain.tests/', 'domain-tests'],
    ['tests/', 'tests'],
    ['scripts/', 'scripts'],
    ['src/', 'src'],
  ];
  for (const [prefix, scope] of scopes) {
    if (lowerFiles.every(file => file.startsWith(prefix))) return scope;
  }
  return '';
}

function meaningfulName(filePath) {
  const fileName = filePath.split('/').at(-1) || filePath;
  const base = fileName.startsWith('.') && fileName.indexOf('.', 1) === -1
    ? fileName.slice(1)
    : fileName.replace(/\.[^.]+$/, '');

  const known = {
    autocommit: 'auto-commit script',
    appsettings: 'app settings',
    appsettingsdevelopment: 'development app settings',
    launchsettings: 'launch settings',
    _layout: 'shared layout',
    _viewimports: 'razor view imports',
    _viewstart: 'razor view start',
    readme: 'readme',
    gitignore: 'gitignore',
  };
  const key = base.toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (known[key]) return known[key];

  return base
    .replace(/^_+/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function classify(paths) {
  const normalized = paths.map(path => path.replaceAll('\\', '/'));
  const lowerFiles = normalized.map(path => path.toLowerCase());

  const isTest = path => /(^|\/)(test|tests)(\/|\.)|tests\.cs$|\.(test|spec)\./.test(path);
  const isDocs = path => /(^|\/)(readme|.*\.md$|docs?\/)/.test(path);
  const isBuild = path => /\.(sln|csproj|props|targets)$|(^|\/)(global\.json|nuget\.config|package\.json|bun\.lockb?|pnpm-lock\.yaml|yarn\.lock|package-lock\.json|\.gitignore)$/.test(path);
  const isAsset = path => /\.(png|jpe?g|webp|svg|gif|ico|mp4|mov|wav|mp3|woff2?|ttf|otf)$/.test(path);
  const isStyle = path => /\.(css|scss|less)$/.test(path);
  const isCode = path => /\.(cs|cshtml|razor|js|mjs|cjs|ts|tsx|jsx|html?)$/.test(path);

  let type = 'chore';
  if (lowerFiles.every(isTest)) type = 'test';
  else if (lowerFiles.every(isDocs)) type = 'docs';
  else if (lowerFiles.every(isBuild)) type = 'build';
  else if (lowerFiles.every(isAsset)) type = 'assets';
  else if (lowerFiles.every(isStyle)) type = 'style';
  else if (lowerFiles.some(isCode)) type = 'feat';

  const subjects = [...new Set(normalized.map(meaningfulName).filter(Boolean))];
  const commonScope = detectScope(lowerFiles);
  const scope = commonScope ? `(${commonScope})` : '';
  const verb = type === 'build' ? 'update config for' : 'update';
  const target = subjects.length
    ? `${subjects.slice(0, 3).join(', ')}${subjects.length > 3 ? ' and related files' : ''}`
    : 'project files';
  const summary = `${verb} ${target}`.slice(0, 68).replace(/[. ,]+$/, '');
  return `${type}${scope}: ${summary}`;
}

async function commitChanges() {
  if (busy) { rerun = true; return; }
  busy = true;
  try {
    do {
      rerun = false;
      const status = await gitBytes(['status', '--porcelain=v1', '-z', '-uall']);
      if (failedStatus && status.stdout.equals(failedStatus)) continue;
      const changed = parsePorcelainPaths(status.stdout);
      if (!changed.length) continue;

      if (dryRun) {
        const previewPaths = [...new Set(changed.map(path => path.toString('utf8').replaceAll('\\', '/')))];
        console.log(`[dry-run] ${classify(previewPaths)} (${previewPaths.length} file(s))`);
        continue;
      }

      // NUL-delimited pathspec input preserves spaces and special filename characters.
      const pathspec = Buffer.concat(changed.flatMap(path => [path, Buffer.from([0])]));
      await git(['add', '-A', '--pathspec-from-file=-', '--pathspec-file-nul'], { input: pathspec });
      const staged = await git(['diff', '--cached', '--quiet'], { allowFailure: true });
      if (!staged.code) continue;

      const stagedPaths = splitNul((await gitBytes(['diff', '--cached', '--name-only', '-z'])).stdout)
        .map(path => path.toString('utf8').replaceAll('\\', '/'));
      const message = classify(stagedPaths);
      const commit = await git(['commit', '-m', message]);
      console.log(commit.stdout || commit.stderr);
      failedStatus = null;
    } while (rerun);
  } catch (error) {
    const latest = await gitBytes(['status', '--porcelain=v1', '-z', '-uall'], { allowFailure: true });
    failedStatus = latest.stdout;
    rerun = false;
    console.error(`Auto-commit failed: ${error.message}`);
  } finally {
    busy = false;
  }
}

function scheduleCommit() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      const { stdout } = await gitBytes(['status', '--porcelain=v1', '-z', '-uall']);
      if (failedStatus && stdout.equals(failedStatus)) return;
      commitChanges();
    } catch (error) {
      console.error(`Auto-commit status check failed: ${error.message}`);
    }
  }, 2500);
}

if (dryRun) {
  await commitChanges();
  process.exit(0);
}

const watcher = watch(root, { recursive: true }, (_event, filename) => {
  if (!filename) return;
  const normalized = filename.toString().replaceAll('\\', '/');
  if (IGNORED_WATCH_RE.test(normalized)) return;
  scheduleCommit();
});
watcher.on('error', error => console.error(`File watcher failed: ${error.message}`));

function shutdown() {
  clearTimeout(timer);
  watcher.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await delay(100);
console.log(`Watching ${root}. Changes will be committed locally; nothing is pushed.`);
