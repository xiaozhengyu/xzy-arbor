import { describe, expect, it } from 'vitest';
import { computeRightTreeLayout } from './layout';
import { MindMapNode } from './types';

function createLayoutNode(
  id: string,
  children: MindMapNode[] = [],
  collapsed = false,
): MindMapNode {
  return { id, text: id, note: '', collapsed, children };
}

function getLayoutNode(root: MindMapNode, id: string) {
  const layout = computeRightTreeLayout(root);
  const node = layout.nodes.find((candidate) => candidate.node.id === id);

  expect(node).toBeDefined();
  return { layout, node: node! };
}

describe('computeRightTreeLayout', () => {
  it('lays out a root-only document with stable dimensions', () => {
    const layout = computeRightTreeLayout(createLayoutNode('root'));

    expect(layout.nodes).toHaveLength(1);
    expect(layout.nodes[0]).toMatchObject({
      x: 0,
      y: 0,
      width: 180,
      height: 54,
      hiddenCount: 0,
    });
    expect(layout.edges).toEqual([]);
    expect(layout.width).toBe(400);
    expect(layout.height).toBe(82);
  });

  it('positions nodes by depth and centers parents across visible children', () => {
    const root = createLayoutNode('root', [
      createLayoutNode('a'),
      createLayoutNode('b', [createLayoutNode('b1')]),
      createLayoutNode('c'),
    ]);
    const layout = computeRightTreeLayout(root);
    const positions = Object.fromEntries(
      layout.nodes.map((node) => [node.node.id, { x: node.x, y: node.y }]),
    );

    expect(positions).toEqual({
      a: { x: 220, y: 0 },
      b1: { x: 440, y: 82 },
      b: { x: 220, y: 82 },
      c: { x: 220, y: 164 },
      root: { x: 0, y: 82 },
    });
    expect(layout.width).toBe(840);
    expect(layout.height).toBe(246);
  });

  it('creates one edge with node-boundary endpoints for each visible relationship', () => {
    const root = createLayoutNode('root', [createLayoutNode('child')]);
    const layout = computeRightTreeLayout(root);

    expect(layout.edges).toEqual([
      {
        id: 'root-child',
        fromX: 180,
        fromY: 27,
        toX: 220,
        toY: 27,
      },
    ]);
  });

  it('omits collapsed descendants and reports their hidden count', () => {
    const collapsedBranch = createLayoutNode(
      'branch',
      [createLayoutNode('child', [createLayoutNode('grandchild')])],
      true,
    );
    const root = createLayoutNode('root', [collapsedBranch]);
    const { layout, node } = getLayoutNode(root, 'branch');

    expect(layout.nodes.map((candidate) => candidate.node.id)).toEqual(['branch', 'root']);
    expect(layout.edges.map((edge) => edge.id)).toEqual(['root-branch']);
    expect(node.hiddenCount).toBe(2);
    expect(layout.width).toBe(620);
    expect(layout.height).toBe(82);
  });

  it('changes dimensions only with visible depth and leaf count', () => {
    const expanded = createLayoutNode('root', [
      createLayoutNode('branch', [createLayoutNode('one'), createLayoutNode('two')]),
    ]);
    const collapsed = createLayoutNode('root', [
      createLayoutNode('branch', [createLayoutNode('one'), createLayoutNode('two')], true),
    ]);

    expect(computeRightTreeLayout(expanded)).toMatchObject({ width: 840, height: 164 });
    expect(computeRightTreeLayout(collapsed)).toMatchObject({ width: 620, height: 82 });
  });
});
