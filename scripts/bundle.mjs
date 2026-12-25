// Create a single-file edition from the same sources as the hosted app.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { strict as assert } from 'node:assert';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const scripts = [];
const html = read('index.html')
  .replace(
    /<link\s+rel="stylesheet"\s+href="(public\/css\/[\w.-]+)(?:\?v=[\d.]+)?"\s*\/?>/g,
    (_, path) => '<style>\n' + read(path) + '\n</style>',
  )
  .replace(/<script\s+src="(public\/js\/[\w.-]+)(?:\?v=[\d.]+)?"\s*><\/script>/g, (_, path) => {
    scripts.push(path);
    const source = read(path);
    assert.doesNotMatch(source, /<\/script/i, 'The script contains a closing HTML tag');
    return '<script>\n' + source + '\n</script>';
  });

assert.ok(scripts.length, 'Expected application scripts');
assert.match(html, /<style>/);
assert.doesNotMatch(
  html,
  /<(?:link|script)[^>]+\b(?:href|src)="(?!data:)/i,
  'Unexpected external asset in the offline edition',
);
const licence = read('LICENSE').trim();
assert.doesNotMatch(licence, /-->/);
const offline = html.replace(
  /<!doctype html>/i,
  (doctype) => doctype + '\n<!--\n' + licence + '\n-->',
);
mkdirSync(resolve(root, 'dist'), { recursive: true });
writeFileSync(resolve(root, 'dist/Tempo.html'), offline, 'utf8');
console.log('Created dist/Tempo.html with ' + scripts.length + ' inline scripts.');
