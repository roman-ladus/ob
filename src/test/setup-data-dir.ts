import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.OB_TEST = '1';

if (!process.env.OB_DATA_DIR) {
  process.env.OB_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ob-vitest-'));
}

const resolved = path.resolve(process.env.OB_DATA_DIR);
const projectData = path.resolve(process.cwd(), 'data');
if (resolved === projectData) {
  throw new Error(
    'Tests must not use the project data/ directory. Set OB_DATA_DIR to a temporary folder.',
  );
}
