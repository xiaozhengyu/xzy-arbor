import type { PointerEvent } from 'react';
import { MindMapNode } from '../lib/types';

type NotesPanelProps = {
  node: MindMapNode;
  width: number;
  onNoteChange: (note: string) => void;
  onCollapse: () => void;
  onResizePointerDown: (event: PointerEvent<HTMLDivElement>) => void;
};

export function NotesPanel({
  node,
  width,
  onNoteChange,
  onCollapse,
  onResizePointerDown,
}: NotesPanelProps) {
  return (
    <aside className="notes-panel" style={{ width }}>
      <div
        className="note-resize-handle"
        role="separator"
        aria-label="调整备注侧栏宽度"
        aria-orientation="vertical"
        onPointerDown={onResizePointerDown}
      />
      <div className="panel-heading">
        <div>
          <span>备注</span>
          <strong>{node.text}</strong>
        </div>
        <button type="button" className="panel-collapse-button" onClick={onCollapse}>
          收起
        </button>
      </div>
      <textarea
        value={node.note}
        onChange={(event) => onNoteChange(event.target.value)}
        placeholder="为当前节点添加纯文本备注..."
      />
    </aside>
  );
}
