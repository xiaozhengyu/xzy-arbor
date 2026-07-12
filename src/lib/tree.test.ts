import { describe, expect, it } from 'vitest';
import {
  ROOT_ID,
  addChild,
  addSiblingBefore,
  addSiblingAfter,
  cloneNodeTree,
  collapseAllNodes,
  createNode,
  deleteNode,
  expandAllNodes,
  findNode,
  moveNode,
  parseMindMapDocument,
  pasteCopiedSubtree,
  pasteCutSubtree,
  serializeMindMapDocument,
  toggleNodeCollapsed,
  updateNodeNote,
  updateNodeText,
  validateMindMapDocument,
} from './tree';
import { MindMapDocument, MindMapDocumentError } from './types';

function createTestDocument(): MindMapDocument {
  return {
    version: 1,
    root: {
      id: ROOT_ID,
      text: 'Root',
      note: '',
      collapsed: false,
      children: [
        {
          id: 'a',
          text: 'A',
          note: '',
          collapsed: false,
          children: [createNode('A1', 'a1')],
        },
        createNode('B', 'b'),
      ],
    },
    viewport: { x: 0, y: 0, zoom: 1 },
  };
}

describe('tree operations', () => {
  it('adds a child node', () => {
    const document = addChild(createTestDocument(), 'b', createNode('B1', 'b1'));

    expect(findNode(document.root, 'b')?.children[0].id).toBe('b1');
  });

  it('adds a sibling before the selected node', () => {
    const document = addSiblingBefore(createTestDocument(), 'b', createNode('C', 'c'));

    expect(document.root.children.map((node) => node.id)).toEqual(['a', 'c', 'b']);
  });

  it('adds a sibling after the selected node', () => {
    const document = addSiblingAfter(createTestDocument(), 'a', createNode('C', 'c'));

    expect(document.root.children.map((node) => node.id)).toEqual(['a', 'c', 'b']);
  });

  it('deletes a node and its subtree', () => {
    const document = deleteNode(createTestDocument(), 'a');

    expect(findNode(document.root, 'a')).toBeNull();
    expect(findNode(document.root, 'a1')).toBeNull();
  });

  it('does not delete the root node', () => {
    const original = createTestDocument();
    const document = deleteNode(original, ROOT_ID);

    expect(document).toBe(original);
  });

  it('moves a node under another parent', () => {
    const document = moveNode(createTestDocument(), 'b', 'a', 'inside');

    expect(findNode(document.root, 'a')?.children.map((node) => node.id)).toEqual(['a1', 'b']);
    expect(document.root.children.map((node) => node.id)).toEqual(['a']);
  });

  it('moves a node before another sibling', () => {
    const document = moveNode(createTestDocument(), 'b', 'a', 'before');

    expect(document.root.children.map((node) => node.id)).toEqual(['b', 'a']);
  });

  it('rejects moving a node into its descendant', () => {
    expect(() => moveNode(createTestDocument(), 'a', 'a1', 'inside')).toThrow(MindMapDocumentError);
  });

  it('updates text, notes, and collapsed state', () => {
    let document = createTestDocument();
    document = updateNodeText(document, 'a', 'Updated');
    document = updateNodeNote(document, 'a', 'Note');
    document = toggleNodeCollapsed(document, 'a');

    expect(findNode(document.root, 'a')).toMatchObject({
      text: 'Updated',
      note: 'Note',
      collapsed: true,
    });
  });

  it('expands all nodes', () => {
    let document = createTestDocument();
    document = toggleNodeCollapsed(document, ROOT_ID);
    document = toggleNodeCollapsed(document, 'a');
    document = toggleNodeCollapsed(document, 'a1');

    const expanded = expandAllNodes(document);

    expect(expanded.root.collapsed).toBe(false);
    expect(findNode(expanded.root, 'a')?.collapsed).toBe(false);
    expect(findNode(expanded.root, 'a1')?.collapsed).toBe(false);
    expect(findNode(expanded.root, 'b')?.collapsed).toBe(false);
  });

  it('collapses all non-root nodes', () => {
    const document = collapseAllNodes(createTestDocument());

    expect(document.root.collapsed).toBe(false);
    expect(findNode(document.root, 'a')?.collapsed).toBe(true);
    expect(findNode(document.root, 'a1')?.collapsed).toBe(true);
    expect(findNode(document.root, 'b')?.collapsed).toBe(true);
  });

  it('safely expands and collapses a root-only document', () => {
    const document: MindMapDocument = {
      version: 1,
      root: {
        id: ROOT_ID,
        text: 'Root',
        note: '',
        collapsed: true,
        children: [],
      },
      viewport: { x: 0, y: 0, zoom: 1 },
    };

    expect(expandAllNodes(document).root.collapsed).toBe(false);
    expect(collapseAllNodes(document).root.collapsed).toBe(false);
  });
});

describe('copy, cut, and paste operations', () => {
  it('clones a subtree with new ids and preserved content', () => {
    const cloned = cloneNodeTree(findNode(createTestDocument().root, 'a')!);

    expect(cloned.id).not.toBe('a');
    expect(cloned.text).toBe('A');
    expect(cloned.note).toBe('');
    expect(cloned.collapsed).toBe(false);
    expect(cloned.children).toHaveLength(1);
    expect(cloned.children[0].id).not.toBe('a1');
    expect(cloned.children[0].text).toBe('A1');
  });

  it('pastes a copied subtree as the last child with fresh ids', () => {
    const { document, pastedRootId } = pasteCopiedSubtree(createTestDocument(), 'b', findNode(createTestDocument().root, 'a')!);

    const parent = findNode(document.root, 'b');
    const pastedRoot = findNode(document.root, pastedRootId);

    expect(parent?.children[parent.children.length - 1].id).toBe(pastedRootId);
    expect(pastedRoot).toMatchObject({
      text: 'A',
      note: '',
      collapsed: false,
    });
    expect(pastedRootId).not.toBe('a');
    expect(pastedRoot?.children[0].id).not.toBe('a1');
    expect(findNode(document.root, 'a')).not.toBeNull();
  });

  it('expands a collapsed target node when pasting a copied subtree', () => {
    const collapsedTarget = toggleNodeCollapsed(createTestDocument(), 'b');
    const { document } = pasteCopiedSubtree(collapsedTarget, 'b', findNode(createTestDocument().root, 'a')!);

    expect(findNode(document.root, 'b')?.collapsed).toBe(false);
  });

  it('cuts a subtree and pastes it under another parent', () => {
    const { document, pastedRootId } = pasteCutSubtree(createTestDocument(), 'a', 'b', findNode(createTestDocument().root, 'a')!);

    expect(findNode(document.root, 'a')).toBeNull();
    expect(findNode(document.root, 'a1')).toBeNull();
    expect(document.root.children.map((node) => node.id)).toEqual(['b']);
    expect(findNode(document.root, 'b')?.children.map((node) => node.id)).toEqual([pastedRootId]);
    expect(findNode(document.root, pastedRootId)).toMatchObject({ text: 'A' });
  });

  it('rejects cutting the root node', () => {
    expect(() => pasteCutSubtree(createTestDocument(), ROOT_ID, 'b', createTestDocument().root)).toThrow(MindMapDocumentError);
  });

  it('rejects pasting a cut subtree into its original descendant', () => {
    expect(() => pasteCutSubtree(createTestDocument(), 'a', 'a1', findNode(createTestDocument().root, 'a')!)).toThrow(MindMapDocumentError);
  });

  it('falls back to copy paste when the cut source no longer exists', () => {
    const documentWithoutA = deleteNode(createTestDocument(), 'a');
    const { document, pastedRootId } = pasteCutSubtree(documentWithoutA, 'a', 'b', findNode(createTestDocument().root, 'a')!);

    expect(findNode(document.root, 'b')?.children.map((node) => node.id)).toEqual([pastedRootId]);
    expect(findNode(document.root, pastedRootId)).toMatchObject({ text: 'A' });
  });

  it('creates different ids on repeated copy pastes', () => {
    const source = findNode(createTestDocument().root, 'a')!;
    const firstPaste = pasteCopiedSubtree(createTestDocument(), 'b', source);
    const secondPaste = pasteCopiedSubtree(firstPaste.document, 'b', source);
    const pastedIds = findNode(secondPaste.document.root, 'b')?.children.map((node) => node.id) ?? [];

    expect(pastedIds).toHaveLength(2);
    expect(pastedIds[0]).not.toBe(pastedIds[1]);
  });
});

describe('document validation', () => {
  it('serializes and parses a valid document', () => {
    const document = createTestDocument();
    const parsed = parseMindMapDocument(serializeMindMapDocument(document));

    expect(parsed).toEqual(document);
  });

  it('rejects invalid JSON', () => {
    expect(() => parseMindMapDocument('{')).toThrow(MindMapDocumentError);
  });

  it('rejects unsupported versions', () => {
    expect(() => validateMindMapDocument({ ...createTestDocument(), version: 2 })).toThrow(MindMapDocumentError);
  });

  it.each([
    undefined,
    null,
    [],
    { x: '0', y: 0, zoom: 1 },
    { x: 0, y: '0', zoom: 1 },
    { x: 0, y: 0, zoom: '1' },
    { x: Number.NaN, y: 0, zoom: 1 },
    { x: Number.POSITIVE_INFINITY, y: 0, zoom: 1 },
    { x: 0, y: Number.NEGATIVE_INFINITY, zoom: 1 },
    { x: 0, y: 0, zoom: 0 },
    { x: 0, y: 0, zoom: -1 },
  ])('rejects an invalid viewport: %j', (viewport) => {
    expectInvalidDocument({ ...createTestDocument(), viewport });
  });

  it.each([
    { field: 'id', value: 1 },
    { field: 'text', value: null },
    { field: 'note', value: false },
    { field: 'collapsed', value: 'false' },
    { field: 'children', value: null },
    { field: 'children', value: {} },
    { field: 'children', value: [null] },
  ])('rejects an invalid node $field field', ({ field, value }) => {
    const document = createTestDocument();
    const root = { ...document.root, [field]: value };

    expectInvalidDocument({ ...document, root });
  });

  it('rejects duplicate ids between a root and descendant', () => {
    const document = createTestDocument();
    document.root.children[0].id = ROOT_ID;

    expectInvalidDocument(document);
  });

  it('rejects duplicate ids between siblings', () => {
    const document = createTestDocument();
    document.root.children[1].id = 'a';

    expectInvalidDocument(document);
  });

  it('rejects duplicate ids across different branches', () => {
    const document = createTestDocument();
    document.root.children[1].children.push(createNode('Duplicate', 'a1'));

    expectInvalidDocument(document);
  });
});

function expectInvalidDocument(value: unknown): void {
  try {
    validateMindMapDocument(value);
    throw new Error('Expected document validation to fail');
  } catch (error) {
    expect(error).toBeInstanceOf(MindMapDocumentError);
    expect(error).toMatchObject({ code: 'INVALID_DOCUMENT' });
  }
}
