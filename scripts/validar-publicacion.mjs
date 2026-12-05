import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const files = JSON.parse(await fs.readFile(path.join(root, 'scripts/public-files.json'), 'utf8'));
for (const forbidden of ['scripts','netlify','docs','.git','.env','netlify.toml','index-backup-original.html','piloto-glass.html']) {
  await assert.rejects(fs.access(path.join(dist, forbidden)), `Se publicó ${forbidden}`);
}
const netlify = await fs.readFile(path.join(root, 'netlify.toml'), 'utf8');
assert.equal((netlify.match(/publish = "dist"/g) || []).length, 4);
const headers = await fs.readFile(path.join(dist, '_headers'), 'utf8');
for (const name of ['Content-Security-Policy','Content-Security-Policy-Report-Only']) {
  const value = headers.match(new RegExp('^  '+name+': (.+)$','m'))?.[1];
  assert.ok(value && netlify.includes(`${name} = "${value}"`), `Cabeceras inconsistentes: ${name}`);
  assert.ok(!value.includes('unsafe-eval'));
}
assert.ok(headers.includes('camera=(self), xr-spatial-tracking=(self)'));
assert.ok(headers.includes("object-src 'none'"));
assert.ok(headers.indexOf('Content-Security-Policy:') < headers.indexOf('/*.html'));
let checked = 0;
async function checkReference(raw, parent) {
  if (!raw || /^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(raw)) return;
  const url = new URL(raw, 'https://preview.invalid/'+parent);
  if (url.pathname.startsWith('/.netlify/')) return;
  let target = path.join(dist, decodeURIComponent(url.pathname));
  const exists = async p => fs.stat(p).then(s => s.isFile() || s.isDirectory()).catch(() => false);
  assert.ok(await exists(target) || await exists(target+'.html'), `Falta ${raw} desde ${parent}`);
  checked++;
}
for (const name of files.filter(n => n.endsWith('.html'))) {
  const html = await fs.readFile(path.join(dist, name), 'utf8');
  const base = html.match(/<base\s+href=["']([^"']+)/i)?.[1];
  const parent = base ? base.replace(/^\//,'') : name;
  for (const m of html.matchAll(/\b(?:src|href|poster)=["']([^"']*)["']/gi)) await checkReference(m[1],parent);
}
// Browser modules must not silently disappear when the publish directory changes.
for (const name of files.filter(n => /\.(?:js|mjs|css)$/.test(n))) {
  const source = await fs.readFile(path.join(dist,name),'utf8');
  for (const m of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)["'](\.[^"']+)["']/g)) await checkReference(m[1],name);
  if (name.endsWith('.css')) for (const m of source.matchAll(/url\(\s*["']?([^\s)"']+)/g)) await checkReference(m[1],name);
}
const form = await fs.readFile(path.join(dist,'feedback.html'),'utf8');
assert.ok(form.includes('netlify-honeypot="bot-field"') && form.includes('data-netlify="true"'));
const proposal = await fs.readFile(path.join(dist,'propuestas/empresas-a256513ad337da914d59b96f.html'),'utf8');
assert.ok(proposal.includes('id="propuesta-cifrada"'));
console.log(JSON.stringify({publicFiles:files.length, checkedReferences:checked, internalFilesExcluded:true, headersConsistent:true, formAndEncryptedProposalPreserved:true}));
