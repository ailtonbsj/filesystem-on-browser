import { FolderNode } from './filesystem.model';

/** Generated from the physical files in src/app/filesystem. Do not edit manually. */
export const filesystemManifest: FolderNode = {
  kind: 'folder', name: 'filesystem', path: 'filesystem', children: [
    { kind: 'folder', name: "projeto1", path: "projeto1", children: [
        { kind: 'file', name: "estilo.min.css", path: "projeto1/estilo.min.css", source: "projeto1/estilo.min.css", fileType: 'text', mimeType: "text/css", size: '—', content: '' },
        { kind: 'folder', name: "extras", path: "projeto1/extras", children: [
            { kind: 'file', name: "tux.png", path: "projeto1/extras/tux.png", source: "projeto1/extras/tux.png.b64", fileType: 'binary', mimeType: "image/png", size: '—', content: '' }
        ] },
        { kind: 'file', name: "notas.txt", path: "projeto1/notas.txt", source: "projeto1/notas.txt", fileType: 'text', mimeType: "text/plain", size: '—', content: '' },
        { kind: 'file', name: "README.md", path: "projeto1/README.md", source: "projeto1/README.md", fileType: 'text', mimeType: "text/markdown", size: '—', content: '' }
    ] },
    { kind: 'folder', name: "projeto2", path: "projeto2", children: [
        { kind: 'file', name: "ExplorerState.model.ts", path: "projeto2/ExplorerState.model.ts", source: "projeto2/ExplorerState.model.ts", fileType: 'text', mimeType: "text/typescript", size: '—', content: '' },
        { kind: 'file', name: "init.json", path: "projeto2/init.json", source: "projeto2/init.json", fileType: 'text', mimeType: "application/json", size: '—', content: '' },
        { kind: 'file', name: "ola.html", path: "projeto2/ola.html", source: "projeto2/ola.html", fileType: 'text', mimeType: "text/html", size: '—', content: '' }
    ] }
  ],
};
