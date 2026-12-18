import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve('src/app/filesystem');
const binaryExtensions = new Set(['.bin', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf', '.zip']);

async function readDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const names = new Set(entries.map((entry) => entry.name));
  const result = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.name.startsWith('.')) continue;
    // A .b64 generated next to a real binary is an internal asset, not a second virtual file.
    if (entry.name.endsWith('.b64') && names.has(entry.name.slice(0, -4))) continue;
    const absolutePath = join(directory, entry.name);
    if (entry.isDirectory()) result.push(await makeFolder(absolutePath));
    else if (directory === root) { console.warn(`Ignoring root file '${entry.name}': only workspace folders are virtualized.`); continue; }
    else result.push(await makeFile(absolutePath));
  }
  return result;
}

async function makeFolder(directory) {
  const path = relative(root, directory).replaceAll('\\', '/');
  return { kind: 'folder', name: directory.split(/[\\/]/).pop(), path, children: await readDirectory(directory) };
}

function virtualName(fileName) { return fileName.endsWith('.b64') ? fileName.slice(0, -4) : fileName; }

async function makeFile(filePath) {
  const originalSource = relative(root, filePath).replaceAll('\\', '/');
  const originalName = originalSource.split('/').pop();
  const name = virtualName(originalName);
  const extension = extname(name).toLowerCase();
  const isBinary = originalSource.endsWith('.b64') || binaryExtensions.has(extension);
  if (isBinary && !originalSource.endsWith('.b64')) {
    const base64Path = `${filePath}.b64`;
    const base64 = (await readFile(filePath)).toString('base64');
    await writeFile(base64Path, `${base64}\n`, 'utf8');
    const source = `${originalSource}.b64`;
    return { kind: 'file', name, path: originalSource, source, fileType: 'binary', mimeType: mimeFor(extension), size: '—', content: '' };
  }
  return { kind: 'file', name, path: originalSource.replace(/\.b64$/, ''), source: originalSource, fileType: isBinary ? 'binary' : 'text', mimeType: mimeFor(extension), size: '—', content: '' };
}

function mimeFor(extension) {
  return ({ '.md': 'text/markdown', '.json': 'application/json', '.ts': 'text/typescript', '.css': 'text/css', '.html': 'text/html', '.txt': 'text/plain', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.pdf': 'application/pdf' })[extension] ?? (binaryExtensions.has(extension) ? 'application/octet-stream' : 'text/plain');
}

function render(node, indent = 0) {
  const spaces = ' '.repeat(indent);
  if (node.kind === 'file') return `${spaces}{ kind: 'file', name: ${JSON.stringify(node.name)}, path: ${JSON.stringify(node.path)}, source: ${JSON.stringify(node.source)}, fileType: '${node.fileType}', mimeType: ${JSON.stringify(node.mimeType)}, size: '—', content: '' }`;
  const children = node.children.map((child) => render(child, indent + 4)).join(',\n');
  return `${spaces}{ kind: 'folder', name: ${JSON.stringify(node.name)}, path: ${JSON.stringify(node.path)}, children: [\n${children}\n${spaces}] }`;
}

const children = await readDirectory(root);
const manifest = `import { FolderNode } from './filesystem.model';\n\n/** Generated from the physical files in src/app/filesystem. Do not edit manually. */\nexport const filesystemManifest: FolderNode = {\n  kind: 'folder', name: 'filesystem', path: 'filesystem', children: [\n${children.map((child) => render(child, 4)).join(',\n')}\n  ],\n};\n`;
const output = resolve('src/app/filesystem.manifest.ts');
const current = await readFile(output, 'utf8').catch(() => '');
if (current !== manifest) await writeFile(output, manifest, 'utf8');
console.log(`Filesystem manifest generated: ${children.length} root entries.`);
