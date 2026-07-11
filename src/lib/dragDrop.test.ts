import { describe, expect, it } from 'vitest';
import { findClosestDropTarget, resolveDropPosition, type DropTargetRect } from './dragDrop';

describe('drag drop helpers', () => {
  const target: DropTargetRect = {
    nodeId: 'a',
    left: 120,
    top: 200,
    width: 160,
    height: 48,
  };

  it('resolves before, inside, and after drop positions', () => {
    expect(resolveDropPosition(205, target)).toBe('before');
    expect(resolveDropPosition(224, target)).toBe('inside');
    expect(resolveDropPosition(245, target)).toBe('after');
  });

  it('matches the nearest target even when the pointer is slightly outside the node', () => {
    const match = findClosestDropTarget(
      { x: 100, y: 222 },
      [target],
    );

    expect(match?.nodeId).toBe('a');
  });

  it('prefers the closer target when multiple nodes are nearby', () => {
    const match = findClosestDropTarget(
      { x: 180, y: 286 },
      [
        target,
        { nodeId: 'b', left: 120, top: 280, width: 160, height: 48 },
      ],
    );

    expect(match?.nodeId).toBe('b');
  });

  it('returns null when the pointer is too far from all candidates', () => {
    const match = findClosestDropTarget(
      { x: 20, y: 20 },
      [target],
    );

    expect(match).toBeNull();
  });
});
