import type { DropPosition } from './tree';

export type DropTargetRect = {
  nodeId: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

const horizontalSlack = 64;
const verticalSlack = 18;
const maxSnapDistance = 84;

export function resolveDropPosition(clientY: number, rect: Pick<DropTargetRect, 'top' | 'height'>): DropPosition {
  const edgeBand = clamp(rect.height * 0.24, 12, 22);

  if (clientY <= rect.top + edgeBand) {
    return 'before';
  }

  if (clientY >= rect.top + rect.height - edgeBand) {
    return 'after';
  }

  return 'inside';
}

export function findClosestDropTarget(
  point: { x: number; y: number },
  targets: DropTargetRect[],
): DropTargetRect | null {
  let bestMatch: { target: DropTargetRect; distance: number; centerDistance: number } | null = null;

  for (const target of targets) {
    const expandedRect = {
      left: target.left - horizontalSlack,
      right: target.left + target.width + horizontalSlack,
      top: target.top - verticalSlack,
      bottom: target.top + target.height + verticalSlack,
    };
    const distance = distanceToRect(point, expandedRect);

    if (distance > maxSnapDistance) {
      continue;
    }

    const centerDistance = Math.abs(point.y - (target.top + target.height / 2));
    if (
      !bestMatch ||
      distance < bestMatch.distance ||
      (distance === bestMatch.distance && centerDistance < bestMatch.centerDistance)
    ) {
      bestMatch = { target, distance, centerDistance };
    }
  }

  return bestMatch?.target ?? null;
}

function distanceToRect(
  point: { x: number; y: number },
  rect: { left: number; right: number; top: number; bottom: number },
): number {
  const dx = point.x < rect.left ? rect.left - point.x : point.x > rect.right ? point.x - rect.right : 0;
  const dy = point.y < rect.top ? rect.top - point.y : point.y > rect.bottom ? point.y - rect.bottom : 0;

  return Math.hypot(dx, dy);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}
