import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const files = JSON.parse(await fs.readFile(path.join(root, 'scripts/public-files.json'), 'utf8'));
if (!Array.isArray(files) || new Set(files).size !== files.length) throw new Error('Lista pública inválida');
const credentials = /sk-[A-Za-z0-9_-]{25,}|gh[pousr]_[A-Za-z0-9]{25,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/;

// Validate every source before replacing generated output. New files require explicit inclusion.
for (const relative of files) {
  if (typeof relative !== 'string' || relative.includes('\\') || relative.split('/').some(p => p === '..' || p.startsWith('.')) || /^(scripts|netlify|docs|dist)\//.test(relative) || /(?:secret|credential|\.env|config.*\.bak)/i.test(relative)) throw new Error(`Archivo no publicable: ${relative}`);
  const source = path.join(root, relative);
  const actual = await fs.realpath(source);
  if (actual !== source || !(await fs.lstat(source)).isFile()) throw new Error(`Ruta no regular: ${relative}`);
  if (/\.(?:html|js|mjs|json|css|xml|txt)$/.test(relative) && credentials.test(await fs.readFile(source, 'utf8'))) throw new Error(`Posible credencial en ${relative}; publicación detenida`);
}
await fs.rm(output, {recursive:true, force:true});
for (const relative of files) {
  const destination = path.join(output, relative);
  await fs.mkdir(path.dirname(destination), {recursive:true});
  await fs.copyFile(path.join(root, relative), destination);
}
console.log(JSON.stringify({publicFiles:files.length, directory:'dist', internalFilesExcluded:true}));
