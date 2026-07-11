import { MindMapDocument, MindMapNode } from './types';

export function serializeMarkdownOutline(document: MindMapDocument): string {
  const lines: string[] = [];

  appendNode(lines, document.root, 0);

  return `${lines.join('\n')}\n`;
}

function appendNode(lines: string[], node: MindMapNode, depth: number): void {
  lines.push(`${'  '.repeat(depth)}- ${normalizeInlineText(node.text)}`);

  for (const child of node.children) {
    appendNode(lines, child, depth + 1);
  }
}

function normalizeInlineText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
