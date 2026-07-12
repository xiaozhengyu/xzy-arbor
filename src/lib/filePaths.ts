export const defaultMindMapFileName = 'mindmap.json';
export const defaultMarkdownOutlineFileName = 'mindmap-outline.md';

export function toMarkdownExportPath(sourcePath: string | null): string {
  if (!sourcePath) {
    return defaultMarkdownOutlineFileName;
  }

  const extensionIndex = sourcePath.lastIndexOf('.');
  const separatorIndex = Math.max(sourcePath.lastIndexOf('/'), sourcePath.lastIndexOf('\\'));

  if (extensionIndex > separatorIndex) {
    return `${sourcePath.slice(0, extensionIndex)}.md`;
  }

  return `${sourcePath}.md`;
}
