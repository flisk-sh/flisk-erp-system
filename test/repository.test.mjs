import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

test('package and Flisk project identify the same example', () => {
  const pkg = readJson('package.json');
  const config = readJson('.flisk/project.json');
  assert.equal(pkg.name, 'flisk-erp-system');
  assert.equal(config.project.name, pkg.name);
  assert.equal(pkg.private, true);
  assert.match(pkg.devDependencies['@flisk-sh/flisk'], /^\d+\.\d+\.\d+$/);
  assert.ok(existsSync(new URL('Tiltfile', root)));
});

test('declared services have readable manifests', () => {
  const services = new URL('services/', root);
  const manifests = readdirSync(services, { recursive: true })
    .filter((path) => /(?:^|[\\/])service\.json$/.test(path));
  assert.ok(manifests.length > 0);
  for (const path of manifests) {
    const manifest = JSON.parse(readFileSync(new URL(path.replaceAll('\\', '/'), services), 'utf8'));
    assert.ok(manifest && typeof manifest === 'object' && !Array.isArray(manifest), path);
  }
});
