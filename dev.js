import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const commands = [
  ['api', 'node', ['server.js']],
  ['web', 'npx', ['vite', '--host', '127.0.0.1', '--port', '5173']]
];

const children = commands.map(([name, command, args]) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`);
    }
  });

  return child;
});

function shutdown() {
  for (const child of children) child.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
