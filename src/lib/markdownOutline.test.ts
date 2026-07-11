import { describe, expect, it } from 'vitest';
import { serializeMarkdownOutline } from './markdownOutline';
import { MindMapDocument } from './types';

describe('serializeMarkdownOutline', () => {
  it('serializes the full tree as nested unordered lists', () => {
    const document: MindMapDocument = {
      version: 1,
      viewport: { x: 0, y: 0, zoom: 1 },
      root: {
        id: 'root',
        text: '项目计划',
        note: 'root note',
        collapsed: false,
        children: [
          {
            id: 'a',
            text: '里程碑一',
            note: 'ignored',
            collapsed: false,
            children: [
              {
                id: 'a-1',
                text: '任务拆解',
                note: '',
                collapsed: false,
                children: [],
              },
            ],
          },
          {
            id: 'b',
            text: '里程碑二',
            note: '',
            collapsed: false,
            children: [],
          },
        ],
      },
    };

    expect(serializeMarkdownOutline(document)).toBe(
      [
        '- 项目计划',
        '  - 里程碑一',
        '    - 任务拆解',
        '  - 里程碑二',
        '',
      ].join('\n'),
    );
  });

  it('ignores collapsed state and still exports descendants', () => {
    const document: MindMapDocument = {
      version: 1,
      viewport: { x: 0, y: 0, zoom: 1 },
      root: {
        id: 'root',
        text: '根主题',
        note: '',
        collapsed: false,
        children: [
          {
            id: 'a',
            text: '折叠分支',
            note: '',
            collapsed: true,
            children: [
              {
                id: 'a-1',
                text: '隐藏后代',
                note: '',
                collapsed: false,
                children: [],
              },
            ],
          },
        ],
      },
    };

    expect(serializeMarkdownOutline(document)).toContain('    - 隐藏后代\n');
  });

  it('flattens multiline and extra whitespace inside node text', () => {
    const document: MindMapDocument = {
      version: 1,
      viewport: { x: 0, y: 0, zoom: 1 },
      root: {
        id: 'root',
        text: '  周会\n纪要\t整理  ',
        note: '',
        collapsed: false,
        children: [],
      },
    };

    expect(serializeMarkdownOutline(document)).toBe('- 周会 纪要 整理\n');
  });
});
