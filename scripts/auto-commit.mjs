import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { watch } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const gitArgs = ['-c', `safe.directory=${root.replaceAll('\\', '/')}`];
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

function classify(paths) {
  const files = paths.map(path => path.replaceAll('\\', '/').toLowerCase());
  let type = 'chore';
  if (files.some(path => /(^|\/)(test|tests|__tests__)(\/|\.)|\.(test|spec)\./.test(path))) type = 'test';
  else if (files.some(path => /(^|\/)(readme|.*\.md$|docs?\/)/.test(path))) type = 'docs';
  else if (files.some(path => /(^|\/)(package\.json|pnpm-lock\.yaml|yarn\.lock|package-lock\.json)$/.test(path))) type = 'build';
  else if (files.every(path => /\.(png|jpe?g|webp|svg|gif|mp4|mov|wav|mp3|blend|blend1|woff2?)$/.test(path))) type = 'assets';
  else if (files.some(path => /\.(tsx?|jsx?)$/.test(path))) type = 'feat';

  const meaningfulName = path => {
    const base = path.split('/').at(-1).replace(/\.[^.]+$/, '');
    const known = {
      ep03officescenes: 'episode 3 office scenes',
      ep02cinematicscenes: 'episode 2 cinematic scenes',
      scenes2d: '2D scene routing',
      puppet2d: '2D character animation',
      comicfx: 'comic effects',
      activeepisode: 'active episode selection',
      autocommit: 'automatic commit handling',
      syncfullvo: 'full voiceover synchronization',
    };
    const key = base.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (known[key]) return known[key];
    return base.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').toLowerCase();
  };
  const subjects = [...new Set(files.map(meaningfulName))];
  const commonScope = files.every(path => path.startsWith('src/studio2d/')) ? 'studio2d'
    : files.every(path => path.startsWith('src/')) ? 'src'
      : files.every(path => path.startsWith('scripts/')) ? 'scripts' : '';
  const scope = commonScope ? `(${commonScope})` : '';
  const verb = type === 'feat' ? 'update' : type === 'docs' ? 'update' : type === 'test' ? 'update tests for' : type === 'build' ? 'update dependencies for' : type === 'assets' ? 'update' : 'update';
  const summary = `${verb} ${subjects.slice(0, 3).join(', ')}${subjects.length > 3 ? ' and related files' : ''}`.slice(0, 68).replace(/[. ,]+$/, '');
  return `${type}${scope}: ${summary}`;
}

async function commitChanges() {
  if (busy) { rerun = true; return; }
  busy = true;
  try {
    do {
      rerun = false;
      const status = await gitBytes(['status', '--porcelain=v1', '-z', '-uall']);
      const entries = splitNul(status.stdout);
      const changed = [];
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        changed.push(entry.subarray(3));
        // Porcelain -z rename/copy records include the source path as a second entry.
        if (/^[ RC]/.test(entry.subarray(0, 2).toString('ascii')) && entries[i + 1]) i++;
      }
      const currentStatus = Buffer.concat(changed.flatMap(path => [path, Buffer.from([0])]));
      if (failedStatus && currentStatus.equals(failedStatus)) continue;
      if (!changed.length) continue;
      // NUL-delimited pathspec input preserves spaces and special filename characters.
      await git(['add', '-A', '--pathspec-from-file=-', '--pathspec-file-nul'], { input: Buffer.concat(changed.flatMap(path => [path, Buffer.from([0])])) });
      const staged = await git(['diff', '--cached', '--quiet'], { allowFailure: true });
      if (!staged.code) continue;
      const stagedPaths = splitNul((await gitBytes(['diff', '--cached', '--name-only', '-z'])).stdout).map(path => path.toString('utf8').replaceAll('\\', '/'));
      const message = classify(stagedPaths);
      const commit = await git(['commit', '-m', message]);
      console.log(commit.stdout || commit.stderr);
      failedStatus = '';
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

const watcher = watch(root, { recursive: true }, (_event, filename) => {
  if (!filename || filename.toString().startsWith('.git')) return;
  scheduleCommit();
});
watcher.on('error', error => console.error(`File watcher failed: ${error.message}`));

await delay(100);
console.log(`Watching ${resolve(root)}. Changes will be committed locally; nothing is pushed.`);
