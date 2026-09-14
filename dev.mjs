import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';
const commands = [
  ['run', 'dev:api'],
  ['run', 'dev:web'],
];

const children = commands.map((args) =>
  spawn(npmCommand, args, {
    stdio: 'inherit',
    detached: !isWindows,
  }),
);

let stopping = false;

function stop(signal = 'SIGTERM') {
  if (stopping) return;
  stopping = true;

  for (const child of children) {
    if (child.exitCode !== null || child.signalCode !== null) continue;

    try {
      // On macOS/Linux, stop the entire npm process group so nodemon and Next.js
      // cannot remain alive after Ctrl+C.
      if (isWindows) child.kill(signal);
      else process.kill(-child.pid, signal);
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => stop(signal));
}

let exited = 0;
let exitCode = 0;

for (const child of children) {
  child.on('error', (error) => {
    console.error(`Failed to start development process: ${error.message}`);
    exitCode = 1;
    stop();
  });

  child.on('exit', (code, signal) => {
    exited += 1;
    if (!stopping && (code !== 0 || signal)) {
      exitCode = code || 1;
      stop();
    }

    if (exited === children.length) {
      process.exitCode = exitCode;
    }
  });
}
