// Copies the MCP tool names into mcp-tools.json from the tool snapshot of a
// treedis/cw branch. Give the release branch that runs on prod
// (https://treedis.com/mcp), because that is the server customers reach:
//   node scripts/sync-tools.mjs release/1.1.0
// It reads treedis/cw through the GitHub CLI (`gh`), so it needs read access
// to that private repo. Then run `node scripts/check.mjs`.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SNAPSHOT_PATH = 'backend/apps/mcp/tools.snapshot.json';

const ref = process.argv[2];
if (!ref) {
  console.error('usage: node scripts/sync-tools.mjs <cw branch on prod>');
  process.exit(1);
}

const raw = execFileSync(
  'gh',
  [
    'api',
    '-H',
    'Accept: application/vnd.github.raw',
    `repos/treedis/cw/contents/${SNAPSHOT_PATH}?ref=${encodeURIComponent(ref)}`,
  ],
  { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
);
const names = JSON.parse(raw)
  .filter((tool) => !tool.offByDefault)
  .map((tool) => tool.name)
  .sort();

writeFileSync(join(ROOT, 'mcp-tools.json'), `${JSON.stringify(names, null, 2)}\n`);
console.log(`mcp-tools.json: ${names.length} tools from treedis/cw ${ref}`);
