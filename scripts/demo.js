const { spawn, spawnSync } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const fs = require('node:fs');

const rootDir = path.resolve(__dirname, '..');

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

async function main() {
  assertNodeVersion();
  ensureDependencies();
  run('npm run build');

  const port = await findFreePort(3000);
  const child = spawn(process.execPath, ['dist/main.js'], {
    cwd: rootDir,
    env: {
      ...process.env,
      PORT: String(port),
      FLOWISE_MOCK: 'true',
      FLOWISE_STREAMING: 'false',
    },
    stdio: 'inherit',
  });

  console.log('');
  console.log(`Demo API:     http://localhost:${port}/api/generate-seo`);
  console.log(`Swagger UI:   http://localhost:${port}/docs`);
  console.log('Mode:         mock, Flowise is not required');
  console.log('Stop server:  Ctrl+C');
  console.log('');

  const stop = () => {
    child.kill();
  };

  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  child.on('exit', (code, signal) => {
    process.exit(code ?? (signal ? 1 : 0));
  });
}

function assertNodeVersion() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 20) {
    throw new Error(`Node.js 20+ is required. Current version: ${process.version}`);
  }
}

function ensureDependencies() {
  if (fs.existsSync(path.join(rootDir, 'node_modules'))) {
    return;
  }

  const command = fs.existsSync(path.join(rootDir, 'package-lock.json')) ? 'npm ci' : 'npm install';
  run(command);
}

function run(command) {
  console.log(`> ${command}`);

  const result = spawnSync(command, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
  });

  if (result.status !== 0) {
    throw new Error(`Command failed: ${command}`);
  }
}

function findFreePort(startPort) {
  return new Promise((resolve, reject) => {
    const tryPort = (port) => {
      const server = net.createServer();

      server.once('error', (error) => {
        if (error.code === 'EADDRINUSE') {
          tryPort(port + 1);
          return;
        }

        reject(error);
      });

      server.once('listening', () => {
        server.close(() => resolve(port));
      });

      server.listen(port, '127.0.0.1');
    };

    tryPort(startPort);
  });
}
