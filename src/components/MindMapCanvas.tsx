import type {
  MouseEvent,
  PointerEvent,
  WheelEvent,
} from 'react';
import { MindMapLayout } from '../lib/layout';
import { DropPosition } from '../lib/tree';
import { MindMapNode, Viewport } from '../lib/types';
import { MindMapNodeView } from './MindMapNodeView';
import { ScreenshotModeExit } from './ScreenshotModeExit';

export type DropPreview = {
  targetId: string;
  position: DropPosition;
};

type MindMapCanvasProps = {
  layout: MindMapLayout;
  viewport: Viewport;
  zoomStep: number;
  selectedId: string | null;
  editingNodeId: string | null;
  editingText: string;
  dropPreview: DropPreview | null;
  draggingNodeId: string | null;
  ctrlPressed: boolean;
  panning: boolean;
  screenshotMode: boolean;
  screenshotExitVisible: boolean;
  onCanvasClick: (event: MouseEvent<HTMLElement>) => void;
  onCanvasPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onCanvasPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onCanvasPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onWheel: (event: WheelEvent<HTMLDivElement>) => void;
  onZoom: (delta: number) => void;
  onNodeClick: (event: MouseEvent<HTMLDivElement>, nodeId: string) => void;
  onStartEditing: (node: MindMapNode) => void;
  onNodePointerDown: (event: PointerEvent<HTMLDivElement>, nodeId: string) => void;
  onNodePointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onNodePointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onNodePointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
  onEditingTextChange: (text: string) => void;
  onCommitEditing: () => void;
  onCancelEditing: () => void;
  onAddChild: (nodeId: string) => void;
  onAddSiblingBefore: (nodeId: string) => void;
  onAddSiblingAfter: (nodeId: string) => void;
  onToggleCollapse: (nodeId: string) => void;
  onExitScreenshotMode: () => void;
  onKeepScreenshotExitVisible: () => void;
  onResumeScreenshotExitAutoHide: () => void;
};

export function MindMapCanvas({
  layout,
  viewport,
  zoomStep,
  selectedId,
  editingNodeId,
  editingText,
  dropPreview,
  draggingNodeId,
  ctrlPressed,
  panning,
  screenshotMode,
  screenshotExitVisible,
  onCanvasClick,
  onCanvasPointerDown,
  onCanvasPointerMove,
  onCanvasPointerUp,
  onWheel,
  onZoom,
  onNodeClick,
  onStartEditing,
  onNodePointerDown,
  onNodePointerMove,
  onNodePointerUp,
  onNodePointerCancel,
  onEditingTextChange,
  onCommitEditing,
  onCancelEditing,
  onAddChild,
  onAddSiblingBefore,
  onAddSiblingAfter,
  onToggleCollapse,
  onExitScreenshotMode,
  onKeepScreenshotExitVisible,
  onResumeScreenshotExitAutoHide,
}: MindMapCanvasProps) {
  return (
    <section
      className={`mindmap-canvas${ctrlPressed ? ' ctrl-pan-ready' : ''}${panning ? ' panning' : ''}${draggingNodeId ? ' node-dragging' : ''}`}
      onClick={onCanvasClick}
      onPointerDown={onCanvasPointerDown}
      onPointerMove={onCanvasPointerMove}
      onPointerUp={onCanvasPointerUp}
      onWheel={onWheel}
    >
      {!screenshotMode && (
        <div className="canvas-help">
          Enter 同级 · Tab 子级 · Delete 删除 · Ctrl + 拖拽画布平移
        </div>
      )}
      {!screenshotMode && (
        <div className="zoom-controls">
          <button type="button" onClick={() => onZoom(-zoomStep)}>-</button>
          <span>{Math.round(viewport.zoom * 100)}%</span>
          <button type="button" onClick={() => onZoom(zoomStep)}>+</button>
        </div>
      )}
      <div
        className="map-content"
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        }}
      >
        <svg className="edges" width={layout.width} height={layout.height}>
          {layout.edges.map((edge) => {
            const midX = (edge.fromX + edge.toX) / 2;
            return (
              <path
                key={edge.id}
                d={`M ${edge.fromX} ${edge.fromY} L ${midX} ${edge.fromY} L ${midX} ${edge.toY} L ${edge.toX} ${edge.toY}`}
              />
            );
          })}
        </svg>
        {layout.nodes.map((layoutNode) => {
          const node = layoutNode.node;
          return (
            <MindMapNodeView
              key={node.id}
              layoutNode={layoutNode}
              selected={!screenshotMode && selectedId === node.id}
              editing={!screenshotMode && editingNodeId === node.id}
              editingText={editingText}
              previewPosition={dropPreview?.targetId === node.id ? dropPreview.position : null}
              draggingSource={draggingNodeId === node.id}
              draggingActive={Boolean(draggingNodeId)}
              screenshotMode={screenshotMode}
              onClick={(event) => onNodeClick(event, node.id)}
              onStartEditing={() => onStartEditing(node)}
              onPointerDown={(event) => onNodePointerDown(event, node.id)}
              onPointerMove={onNodePointerMove}
              onPointerUp={onNodePointerUp}
              onPointerCancel={onNodePointerCancel}
              onEditingTextChange={onEditingTextChange}
              onCommitEditing={onCommitEditing}
              onCancelEditing={onCancelEditing}
              onAddChild={() => onAddChild(node.id)}
              onAddSiblingBefore={() => onAddSiblingBefore(node.id)}
              onAddSiblingAfter={() => onAddSiblingAfter(node.id)}
            />
          );
        })}
        {!screenshotMode && layout.nodes.map((layoutNode) => {
          const node = layoutNode.node;
          if (node.children.length === 0) {
            return null;
          }

          return (
            <button
              key={`collapse-${node.id}`}
              type="button"
              className="collapse-button"
              aria-label={node.collapsed ? '展开分支' : '折叠分支'}
              style={{
                left: layoutNode.x + layoutNode.width + 12,
                top: layoutNode.y + layoutNode.height / 2,
              }}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onToggleCollapse(node.id);
              }}
            >
              {node.collapsed ? layoutNode.hiddenCount : '-'}
            </button>
          );
        })}
      </div>
      {screenshotMode && (
        <ScreenshotModeExit
          visible={screenshotExitVisible}
          onExit={onExitScreenshotMode}
          onKeepVisible={onKeepScreenshotExitVisible}
          onResumeAutoHide={onResumeScreenshotExitAutoHide}
        />
      )}
    </section>
  );
}
