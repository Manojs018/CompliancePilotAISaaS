const path = require('path');
const Module = require('module');

const rootDir = path.resolve(__dirname, '..', '..', '..');
const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');
const origLoad = Module._load;

class FakeWorker {
  constructor(workerPath, options = {}) {
    const workerModule = require(workerPath);
    const exposedMethods = options.exposedMethods || [];

    for (const method of exposedMethods) {
      const implementation = workerModule[method] || workerModule.default?.[method];
      this[method] = async (...args) => {
        if (typeof implementation !== 'function') {
          throw new Error(`Missing worker method ${method} for ${workerPath}`);
        }
        return implementation(...args);
      };
    }
  }

  end() {
    return Promise.resolve();
  }

  close() {}
}

Module._load = function patchedLoad(request, parent, isMain) {
  if (request === 'next/dist/lib/worker' || request.endsWith('/lib/worker')) {
    return { Worker: FakeWorker, getNextBuildDebuggerPortOffset: () => 0, __esModule: true };
  }

  return origLoad.apply(this, arguments);
};

const extraArgs = process.argv.slice(2);
process.argv = ['node', 'next', 'build', ...extraArgs];
require(nextBin);
