import { describe, expect, it } from 'vitest';
import {
  defaultMarkdownOutlineFileName,
  defaultMindMapFileName,
  toMarkdownExportPath,
} from './filePaths';

describe('file path helpers', () => {
  it('provides stable default file names', () => {
    expect(defaultMindMapFileName).toBe('mindmap.json');
    expect(defaultMarkdownOutlineFileName).toBe('mindmap-outline.md');
    expect(toMarkdownExportPath(null)).toBe(defaultMarkdownOutlineFileName);
  });

  it.each([
    ['C:\\maps\\plan.json', 'C:\\maps\\plan.md'],
    ['/home/user/maps/plan.json', '/home/user/maps/plan.md'],
    ['C:\\maps\\plan.final.json', 'C:\\maps\\plan.final.md'],
    ['/home/user/maps/plan', '/home/user/maps/plan.md'],
    ['C:\\maps.with.dots\\plan', 'C:\\maps.with.dots\\plan.md'],
  ])('maps %s to %s', (sourcePath, expectedPath) => {
    expect(toMarkdownExportPath(sourcePath)).toBe(expectedPath);
  });
});
