export type FileKind = 'text' | 'binary';

export interface FileNode {
  readonly kind: 'file';
  readonly name: string;
  readonly path: string;
  readonly source: string;
  readonly fileType: FileKind;
  readonly content: string;
  readonly mimeType: string;
  readonly size: string;
}

export interface FolderNode {
  readonly kind: 'folder';
  readonly name: string;
  readonly path: string;
  readonly children: readonly Node[];
}

export type Node = FileNode | FolderNode;
