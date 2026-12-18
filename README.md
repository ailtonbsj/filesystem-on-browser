# Browser File System — especificação

## Objetivo

Aplicação Angular que apresenta um sistema de arquivos somente-leitura no browser com uma experiência visual inspirada no Visual Studio Code.

## Modelo de dados

- `FileNode` representa um arquivo com `name`, `path`, `fileType`, `mimeType`, `size` e `content`.
- `fileType: 'text'` mantém o conteúdo como string e é exibido no editor com numeração de linhas.
- `fileType: 'binary'` mantém o payload em Base64. O conteúdo é exibido como metadado e pode ser convertido para bytes no momento da exportação.
- `FolderNode` representa pastas hierárquicas com `children` recursivos.
- O estado local usa Signals: busca, arquivo selecionado, pastas expandidas e estado do download.

## Interface

- Barra superior com marca, breadcrumb e atalho visual.
- Painel Explorer com árvore expandível, filtro de arquivos, tamanhos e indicador de filesystem somente-leitura.
- Editor central com aba, caminho, tipo MIME/extensão e status bar.
- Arquivos de texto são visualizados sem edição.
- Binários exibem tipo, tamanho, encoding e payload Base64.
- Layout responsivo para telas menores.
- Controles possuem nomes acessíveis, foco nativo e semântica de árvore/estado.

## Exportação ZIP

O botão de download usa `jszip`. A árvore é percorrida recursivamente:

- texto é incluído diretamente como string;
- Base64 é decodificado para `Uint8Array` antes de ser inserido;
- a pasta é baixada como `<nome-da-pasta>.zip` via `URL.createObjectURL`.

## Extensão

Os arquivos virtuais ficam separados dos componentes em `src/app/filesystem/`. Cada arquivo físico possui uma entrada no manifesto `filesystem.manifest.ts` e é publicado como asset estático em `/filesystem`.

A raiz contém somente workspaces reais. Arquivos soltos diretamente em `src/app/filesystem/` são ignorados pelo gerador e não aparecem na aplicação.

Atualmente existem workspaces reais como:

- `src/app/filesystem/workspace1/`
- `src/app/filesystem/workspace2/`

O manifesto representa cada pasta e arquivo virtualmente. Ele é gerado automaticamente por `scripts/generate-filesystem.mjs`, que percorre a pasta física antes de `start`, `build` e `test`. Portanto, para adicionar conteúdo basta criar uma pasta ou arquivo em `src/app/filesystem/` e executar o build ou reiniciar o servidor de desenvolvimento; não é necessário editar o manifesto.

Arquivos binários (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.pdf`, `.bin` e `.zip`) são convertidos para um arquivo auxiliar `<arquivo>.<extensão>.b64` durante essa geração. O manifesto expõe o nome original e aponta o carregamento para o payload Base64. Arquivos `.b64` gerados não aparecem duplicados na árvore. A exportação valida a decodificação e possui fallback seguro para evitar `InvalidCharacterError`.

Cada workspace possui seu próprio botão de exportação e gera `<workspace>.zip`. A pasta raiz `filesystem` nunca é exportada como um ZIP único.

## Syntax highlighting

O editor usa `highlight.js` com registro explícito das linguagens SQL, Java, TypeScript, JavaScript, XML/HTML, CSS, SCSS, JSON, YAML e Markdown. As extensões `.yml` e `.yaml` usam YAML; `.html` usa XML, que é o modo de highlight apropriado para HTML no Highlight.js.

O breadcrumb do arquivo aberto possui as ações `Copiar` e `Download`. `Copiar` aparece apenas para arquivos de texto e envia o conteúdo integral para a área de transferência. `Download` aparece para textos e binários; textos são baixados como strings e binários são reconstruídos a partir do Base64 com seu MIME type original.
