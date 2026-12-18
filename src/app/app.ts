import { Component, computed, OnInit, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import JSZip from 'jszip';
import hljs from 'highlight.js/lib/core';
import sql from 'highlight.js/lib/languages/sql';
import java from 'highlight.js/lib/languages/java';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import scss from 'highlight.js/lib/languages/scss';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import markdown from 'highlight.js/lib/languages/markdown';

hljs.registerLanguage('sql', sql);
hljs.registerLanguage('java', java);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('markdown', markdown);
import { FileNode, FolderNode, Node } from './filesystem.model';
import { filesystemManifest } from './filesystem.manifest';

@Component({ selector: 'app-root', imports: [RouterOutlet, NgTemplateOutlet], templateUrl: './app.html', styleUrl: './app.css' })
export class App implements OnInit {
  protected readonly query = signal('');
  protected readonly tree = signal<FolderNode>(filesystemManifest);
  protected readonly selectedPath = signal('workspace1/README.md');
  protected readonly expandedPaths = signal(new Set(['filesystem', 'workspace1', 'workspace1/src', 'workspace1/assets', 'workspace1/src/components', 'workspace2']));
  protected readonly downloadState = signal<'idle' | 'downloading' | 'done'>('idle');
  protected readonly copyState = signal(false);
  protected readonly selectedNode = computed(() => this.findNode(this.tree(), this.selectedPath()) ?? this.firstFile(this.tree()));
  protected readonly visibleRoot = computed(() => this.filterNode(this.tree(), this.query().trim().toLowerCase()));
  protected readonly selectedLines = computed(() => this.selectedNode().fileType === 'text' ? this.selectedNode().content.split('\n') : []);
  protected readonly highlightedContent = computed(() => this.highlightCode(this.selectedNode()));

  ngOnInit(): void { void this.loadPhysicalFiles(this.tree()); }
  protected toggleFolder(folder: FolderNode): void { this.expandedPaths.update((paths) => { const next = new Set(paths); if (next.has(folder.path)) next.delete(folder.path); else next.add(folder.path); return next; }); }
  protected selectFile(file: FileNode): void { this.selectedPath.set(file.path); }
  protected setQuery(event: Event): void { this.query.set((event.target as HTMLInputElement).value); }
  protected isExpanded(folder: FolderNode): boolean { return this.expandedPaths().has(folder.path); }
  protected async downloadFolder(folder: FolderNode): Promise<void> { this.downloadState.set('downloading'); const zip = new JSZip(); this.addToZip(zip, folder); const blob = await zip.generateAsync({ type: 'blob' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${folder.name}.zip`; anchor.click(); URL.revokeObjectURL(url); this.downloadState.set('done'); window.setTimeout(() => this.downloadState.set('idle'), 2200); }
  protected async copyFile(file: FileNode = this.selectedNode()): Promise<void> {
    if (file.fileType !== 'text') return;
    try { await navigator.clipboard.writeText(file.content); }
    catch {
      const textarea = document.createElement('textarea'); textarea.value = file.content; textarea.setAttribute('readonly', ''); textarea.style.position = 'fixed'; textarea.style.opacity = '0'; document.body.appendChild(textarea); textarea.select(); document.execCommand('copy'); textarea.remove();
    }
    this.copyState.set(true); window.setTimeout(() => this.copyState.set(false), 1800);
  }
  protected downloadFile(file: FileNode = this.selectedNode()): void { const content: string | ArrayBuffer = file.fileType === 'binary' ? this.toArrayBuffer(this.decodeBase64(file.content)) : file.content; const blob = new Blob([content], { type: file.mimeType }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.name; anchor.click(); URL.revokeObjectURL(url); }
  protected fileIcon(file: FileNode): string { return file.fileType === 'binary' ? '▧' : file.name.endsWith('.json') ? '{}' : '▤'; }

  private async loadPhysicalFiles(folder: FolderNode): Promise<void> {
    const loaded = await this.withContents(folder);
    if (loaded.kind === 'folder') this.tree.set(loaded);
  }
  private async withContents(node: Node): Promise<Node> {
    if (node.kind === 'file') {
      try { const response = await fetch(`filesystem/${node.source}`); return { ...node, content: await response.text() }; }
      catch { return node; }
    }
    const children = await Promise.all(node.children.map((child) => this.withContents(child)));
    return { ...node, children };
  }
  private addToZip(zip: JSZip, folder: FolderNode, prefix = ''): void { const current = prefix ? `${prefix}/${folder.name}` : folder.name; for (const child of folder.children) { if (child.kind === 'folder') this.addToZip(zip, child, current); else if (child.fileType === 'binary') zip.file(`${current}/${child.name}`, this.decodeBase64(child.content)); else zip.file(`${current}/${child.name}`, child.content); } }
  private decodeBase64(value: string): Uint8Array {
    const normalized = value.replace(/\s/g, '');
    try { const binaryString = atob(normalized); return Uint8Array.from(binaryString, (character) => character.charCodeAt(0)); }
    catch { return new TextEncoder().encode(value); }
  }
  private toArrayBuffer(bytes: Uint8Array): ArrayBuffer { const buffer = new ArrayBuffer(bytes.byteLength); new Uint8Array(buffer).set(bytes); return buffer; }
  private highlightCode(file: FileNode): string {
    if (file.fileType !== 'text' || !file.content) return '';
    const language = this.languageFor(file.name);
    return language ? hljs.highlight(file.content, { language, ignoreIllegals: true }).value : this.escapeHtml(file.content);
  }
  private languageFor(fileName: string): string | null {
    const extension = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
    return ({ '.sql': 'sql', '.java': 'java', '.ts': 'typescript', '.js': 'javascript', '.html': 'xml', '.css': 'css', '.scss': 'scss', '.json': 'json', '.yml': 'yaml', '.yaml': 'yaml', '.xml': 'xml', '.md': 'markdown' } as Record<string, string>)[extension] ?? null;
  }
  private escapeHtml(value: string): string { return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;'); }
  private findNode(node: Node, path: string): FileNode | null { if (node.path === path && node.kind === 'file') return node; if (node.kind === 'folder') for (const child of node.children) { const found = this.findNode(child, path); if (found) return found; } return null; }
  private firstFile(folder: FolderNode): FileNode { for (const child of folder.children) { if (child.kind === 'file') return child; const found = this.firstFile(child); if (found) return found; } return { kind: 'file', name: 'empty', path: '', source: '', fileType: 'text', mimeType: 'text/plain', size: '0 B', content: '' }; }
  private filterNode(node: Node, query: string): Node | null { if (!query) return node; if (node.name.toLowerCase().includes(query)) return node; if (node.kind === 'folder') { const children = node.children.map((child) => this.filterNode(child, query)).filter((child): child is Node => child !== null); if (children.length) return { ...node, children }; } return null; }
}
