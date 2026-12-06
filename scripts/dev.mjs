/**
 * Starts the compiler API and the Vite dev server together so a single
 * `npm run dev` is enough. Press Ctrl+C to stop both.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

function readPort() {
  const fallback = 8787;
  try {
    const envFile = fs.readFileSync(path.join(root, '.env'), 'utf8');
    const match = envFile.match(/^\s*PORT\s*=\s*"?(\d+)"?\s*$/m);
    if (match) return Number(match[1]);
  } catch {
    // No .env file; use the server default.
  }
  return fallback;
}

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const done = (open) => {
      socket.destroy();
      resolve(open);
    };
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.setTimeout(500, () => done(false));
  });
}

const port = readPort();
const children = [];
let shuttingDown = false;

function stop(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  // Give children a moment to exit cleanly before forcing the process down.
  setTimeout(() => process.exit(code), 200);
}

function start(name, command, args) {
  const child = spawn(command, args, { cwd: root, stdio: 'inherit' });
  child.on('error', (error) => {
    console.error(`[dev] Could not start ${name}: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code) => {
    children.splice(children.indexOf(child), 1);
    if (!shuttingDown) {
      console.error(`[dev] ${name} exited${code == null ? '' : ` with code ${code}`}. Stopping the other process.`);
      stop(code ?? 1);
    }
  });
  children.push(child);
  return child;
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => stop(0));
}

const backendAlreadyRunning = await isPortOpen(port);

if (backendAlreadyRunning) {
  console.log(`[dev] Compiler API already listening on port ${port}; reusing it.`);
} else {
  start('compiler API', process.execPath, ['--watch', 'server/index.mjs']);
}

start('Vite dev server', process.execPath, [viteBin]);
