import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const forbidden = ['localhost:5000', '127.0.0.1:5000', 'http://localhost', 'https://localhost'];

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else files.push(path);
  }
  return files;
}

const files = await filesUnder(dist);
const failures = [];
for (const file of files) {
  if (!/\.(html|js|css|json|txt|svg)$/.test(file)) continue;
  const content = await readFile(file, 'utf8');
  for (const needle of forbidden) {
    if (content.includes(needle)) failures.push(`${file}: contains ${needle}`);
  }
}

if (failures.length) {
  console.error('Production bundle check failed. The default build must use same-origin /api and never contact localhost.');
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Production bundle check passed (${files.length} files): no localhost API endpoint found.`);
