import { describe, expect, it } from 'vitest';
import { serializeMindMapDocument, validateMindMapDocument } from './tree';
import { MindMapDocumentError } from './types';
import { builtInTemplates, createDocumentFromTemplate } from './templateDocuments';

function collectDescendantIds(documentId: string, children: { id: string; children: { id: string; children: any[] }[] }[]): string[] {
  const ids: string[] = [];

  for (const child of children) {
    if (child.id !== documentId) {
      ids.push(child.id);
    }
    ids.push(...collectDescendantIds(documentId, child.children));
  }

  return ids;
}

describe('templateDocuments', () => {
  it('exposes the expected built-in template order', () => {
    expect(builtInTemplates.map((template) => template.id)).toEqual([
      'project-plan',
      'meeting-notes',
      'reading-notes',
      'problem-breakdown',
      'xzy-arbor-example',
    ]);
  });

  it('creates valid documents for every built-in template', () => {
    for (const template of builtInTemplates) {
      const document = createDocumentFromTemplate(template.id);

      expect(validateMindMapDocument(document)).toBe(document);
      expect(document.root.id).toBe('root');
      expect(document.root.children.length).toBeGreaterThan(0);
      expect(() => JSON.parse(serializeMindMapDocument(document))).not.toThrow();
    }
  });

  it('regenerates descendant ids on repeated creation from the same template', () => {
    const firstDocument = createDocumentFromTemplate('project-plan');
    const secondDocument = createDocumentFromTemplate('project-plan');
    const firstIds = collectDescendantIds(firstDocument.root.id, firstDocument.root.children);
    const secondIds = collectDescendantIds(secondDocument.root.id, secondDocument.root.children);

    expect(firstIds.length).toBeGreaterThan(0);
    expect(firstIds).toHaveLength(secondIds.length);
    expect(firstIds).not.toEqual(secondIds);
  });

  it('creates an example document with notes and a collapsed non-root branch', () => {
    const document = createDocumentFromTemplate('xzy-arbor-example');
    const descendants = collectNodes(document.root.children);

    expect(descendants.some((node) => node.note.length > 0)).toBe(true);
    expect(descendants.some((node) => node.collapsed && node.children.length > 0)).toBe(true);
  });

  it('rejects unknown template ids', () => {
    expect(() => createDocumentFromTemplate('unknown-template' as never)).toThrow(MindMapDocumentError);
  });
});

function collectNodes(children: { note: string; collapsed: boolean; children: any[] }[]) {
  const nodes: { note: string; collapsed: boolean; children: any[] }[] = [];

  for (const child of children) {
    nodes.push(child);
    nodes.push(...collectNodes(child.children));
  }

  return nodes;
}
