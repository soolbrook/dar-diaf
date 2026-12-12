import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const api = spawn(npxCmd, ['tsx', 'server/index.ts'], {
  stdio: 'inherit',
  shell: isWin,
  env: { ...process.env, API_PORT: '3001' },
});

const vite = spawn(npxCmd, ['vite', '--port=3000', '--host=0.0.0.0'], {
  stdio: 'inherit',
  shell: isWin,
});

function shutdown(signal) {
  api.kill(signal);
  vite.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

api.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[dev] API server exited with code ${code}`);
  }
});

vite.on('exit', (code) => {
  api.kill();
  process.exit(code ?? 0);
});
