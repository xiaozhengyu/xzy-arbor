import type {
  ChangeEvent,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
} from 'react';
import { LayoutNode } from '../lib/layout';
import { ROOT_ID, DropPosition } from '../lib/tree';

type MindMapNodeViewProps = {
  layoutNode: LayoutNode;
  selected: boolean;
  editing: boolean;
  editingText: string;
  previewPosition: DropPosition | null;
  draggingSource: boolean;
  draggingActive: boolean;
  screenshotMode: boolean;
  onClick: (event: MouseEvent<HTMLDivElement>) => void;
  onStartEditing: () => void;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
  onEditingTextChange: (text: string) => void;
  onCommitEditing: () => void;
  onCancelEditing: () => void;
  onAddChild: () => void;
  onAddSiblingBefore: () => void;
  onAddSiblingAfter: () => void;
};

export function MindMapNodeView({
  layoutNode,
  selected,
  editing,
  editingText,
  previewPosition,
  draggingSource,
  draggingActive,
  screenshotMode,
  onClick,
  onStartEditing,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onEditingTextChange,
  onCommitEditing,
  onCancelEditing,
  onAddChild,
  onAddSiblingBefore,
  onAddSiblingAfter,
}: MindMapNodeViewProps) {
  const node = layoutNode.node;

  function handleDoubleClick(event: MouseEvent<HTMLDivElement>) {
    if (screenshotMode) {
      return;
    }

    event.stopPropagation();
    onStartEditing();
  }

  function handleEditorChange(event: ChangeEvent<HTMLInputElement>) {
    onEditingTextChange(event.target.value);
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      onCommitEditing();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      onCancelEditing();
    }
  }

  return (
    <div
      className={`mindmap-node${selected ? ' selected' : ''}${node.id === ROOT_ID ? ' root' : ''}${previewPosition ? ` drop-${previewPosition} drop-target` : ''}${draggingSource ? ' dragging-source' : ''}`}
      data-node-id={node.id}
      style={{
        left: layoutNode.x,
        top: layoutNode.y,
        width: layoutNode.width,
        height: layoutNode.height,
      }}
      onClick={onClick}
      onDoubleClick={handleDoubleClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {editing ? (
        <input
          className="node-editor"
          value={editingText}
          autoFocus
          onChange={handleEditorChange}
          onBlur={onCommitEditing}
          onKeyDown={handleEditorKeyDown}
        />
      ) : (
        <span className="node-text">{node.text}</span>
      )}
      {!screenshotMode && node.note && <span className="note-dot" title="有备注" />}
      {!screenshotMode && !editing && !node.collapsed && !draggingActive && (
        <button
          type="button"
          className="quick-create-button quick-create-child"
          aria-label="添加子节点"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onAddChild();
          }}
        >
          +
        </button>
      )}
      {!screenshotMode && !editing && node.id !== ROOT_ID && !draggingActive && (
        <button
          type="button"
          className="quick-create-button quick-create-sibling-before"
          aria-label="在前面添加同级节点"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onAddSiblingBefore();
          }}
        >
          +
        </button>
      )}
      {!screenshotMode && !editing && node.id !== ROOT_ID && !draggingActive && (
        <button
          type="button"
          className="quick-create-button quick-create-sibling-after"
          aria-label="在后面添加同级节点"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onAddSiblingAfter();
          }}
        >
          +
        </button>
      )}
    </div>
  );
}
