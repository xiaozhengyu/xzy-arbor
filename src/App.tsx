import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MindMapCanvas, type DropPreview } from './components/MindMapCanvas';
import { NotesPanel } from './components/NotesPanel';
import { StatusBar } from './components/StatusBar';
import { Toolbar } from './components/Toolbar';
import {
  UnsavedChangesDialog,
  type UnsavedDecision,
} from './components/UnsavedChangesDialog';
import {
  toExportUserMessage,
  toOpenUserMessage,
  toSaveUserMessage,
  toTemplateUserMessage,
  toUserMessage,
} from './lib/fileErrorMessages';
import {
  createHistory,
  recordHistory,
  redoHistory,
  replaceHistoryPresent,
  resetHistory,
  undoHistory,
} from './lib/history';
import {
  exportMarkdownOutlineFile,
  isTauriRuntime,
  openMindMapFile,
  openMindMapFileAtPath,
  saveMindMapFile,
  saveMindMapFileAs,
} from './lib/fileStorage';
import { findClosestDropTarget, resolveDropPosition, type DropTargetRect } from './lib/dragDrop';
import { computeRightTreeLayout } from './lib/layout';
import {
  builtInTemplates,
  createDocumentFromTemplate,
  type BuiltInTemplateId,
} from './lib/templateDocuments';
import {
  loadRecentFiles,
  recordRecentFile,
  removeRecentFile,
  saveRecentFiles,
  type RecentFileEntry,
} from './lib/recentFiles';
import {
  ROOT_ID,
  addChild,
  addSiblingBefore,
  addSiblingAfter,
  collapseAllNodes,
  createDefaultDocument,
  createNode,
  deleteNode,
  expandAllNodes,
  findNode,
  moveNode,
  pasteCopiedSubtree,
  pasteCutSubtree,
  toggleNodeCollapsed,
  updateNodeNote,
  updateNodeText,
  updateViewport,
} from './lib/tree';
import { MindMapDocument, MindMapDocumentError, MindMapNode, Viewport } from './lib/types';

const zoomStep = 0.1;
const minZoom = 0.35;
const maxZoom = 2;
const dragThreshold = 6;
const defaultNotePanelWidth = 320;
const screenshotExitAutoHideMs = 2000;

export function App() {
  const [history, setHistory] = useState(() => createHistory(createDefaultDocument()));
  const [selectedId, setSelectedId] = useState<string | null>(ROOT_ID);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [filePath, setFilePath] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [noteOpen, setNoteOpen] = useState(true);
  const [notePanelWidth, setNotePanelWidth] = useState(defaultNotePanelWidth);
  const [recentFiles, setRecentFiles] = useState<RecentFileEntry[]>(() => loadRecentFiles());
  const [status, setStatus] = useState('就绪');
  const [clipboard, setClipboard] = useState<NodeClipboard | null>(null);
  const [ctrlPressed, setCtrlPressed] = useState(false);
  const [panning, setPanning] = useState(false);
  const [dropPreview, setDropPreview] = useState<DropPreview | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingDocumentAction | null>(null);
  const [screenshotMode, setScreenshotMode] = useState(false);
  const [screenshotViewport, setScreenshotViewport] = useState<Viewport | null>(null);
  const [screenshotExitVisible, setScreenshotExitVisible] = useState(false);
  const dirtyRef = useRef(dirty);
  const mindMapRef = useRef(history.present);
  const filePathRef = useRef(filePath);
  const closeUnlistenRef = useRef<(() => void) | null>(null);
  const panningRef = useRef<{ startX: number; startY: number; viewport: Viewport } | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const dropPreviewRef = useRef<DropPreview | null>(null);
  const noteResizeRef = useRef<NoteResizeSession | null>(null);
  const stopNoteResizeRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef(false);
  const screenshotExitTimerRef = useRef<number | null>(null);

  const mindMap = history.present;
  const layout = useMemo(() => computeRightTreeLayout(mindMap.root), [mindMap.root]);
  const selectedNode = selectedId ? findNode(mindMap.root, selectedId) ?? null : null;
  const activeViewport = screenshotMode && screenshotViewport ? screenshotViewport : mindMap.viewport;
  const displayTitle = `${dirty ? '*' : ''}${getFileName(filePath)}`;
  const windowTitle = `XZY Arbor - ${displayTitle}`;

  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  useEffect(() => {
    mindMapRef.current = mindMap;
  }, [mindMap]);

  useEffect(() => {
    filePathRef.current = filePath;
  }, [filePath]);

  useEffect(() => {
    if (isTauriRuntime()) {
      void getCurrentWindow().setTitle(windowTitle);
      return;
    }

    document.title = windowTitle;
  }, [windowTitle]);

  useEffect(() => {
    if (!isTauriRuntime() || !dirty) {
      return;
    }

    let disposed = false;
    let unlisten: (() => void) | undefined;

    getCurrentWindow()
      .onCloseRequested((event) => {
        event.preventDefault();
        setPendingAction({ type: 'close' });
      })
      .then((handler) => {
        if (disposed) {
          handler();
        } else {
          unlisten = handler;
          closeUnlistenRef.current = handler;
        }
      });

    return () => {
      disposed = true;
      unlisten?.();
      if (closeUnlistenRef.current === unlisten) {
        closeUnlistenRef.current = null;
      }
    };
  }, [dirty]);

  useEffect(() => {
    function handleModifierKeyDown(event: KeyboardEvent) {
      if (event.key === 'Control') {
        setCtrlPressed(true);
      }
    }

    function handleModifierKeyUp(event: KeyboardEvent) {
      if (event.key === 'Control') {
        setCtrlPressed(false);
      }
    }

    function handleWindowBlur() {
      setCtrlPressed(false);
      setPanning(false);
    }

    window.addEventListener('keydown', handleModifierKeyDown);
    window.addEventListener('keyup', handleModifierKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleModifierKeyDown);
      window.removeEventListener('keyup', handleModifierKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  useEffect(() => {
    return () => {
      stopNoteResizeRef.current?.();
      clearScreenshotExitTimer();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (screenshotMode) {
        if (event.key === 'Escape') {
          event.preventDefault();
          exitScreenshotMode();
        }
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTextInput = isTextInputElement(target);
      const usesModifier = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      if (usesModifier && key === 's') {
        event.preventDefault();
        void handleSave();
        return;
      }

      if (usesModifier && !isTextInput && (key === 'z' || key === 'y')) {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (usesModifier && !isTextInput && key === 'c') {
        event.preventDefault();
        handleCopy();
        return;
      }

      if (usesModifier && !isTextInput && key === 'x') {
        event.preventDefault();
        handleCut();
        return;
      }

      if (usesModifier && !isTextInput && key === 'v') {
        event.preventDefault();
        handlePaste();
        return;
      }

      if (editingNodeId || isTextInput) {
        return;
      }

      if (!selectedNode || !selectedId) {
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        const node = createNode();
        updateDocument(addSiblingAfter(mindMap, selectedId, node));
        setSelectedId(node.id);
        startEditing(node, node.text);
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        const node = createNode();
        updateDocument(addChild(mindMap, selectedId, node));
        setSelectedId(node.id);
        startEditing(node, node.text);
        return;
      }

      if (event.key === 'Delete') {
        event.preventDefault();
        updateDocument(deleteNode(mindMap, selectedId));
        if (selectedId !== ROOT_ID) {
          setSelectedId(ROOT_ID);
        }
        return;
      }

      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        startEditing(selectedNode, event.key);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clipboard, editingNodeId, history, mindMap, screenshotMode, selectedId, selectedNode]);

  function clearScreenshotExitTimer() {
    if (screenshotExitTimerRef.current === null) {
      return;
    }

    window.clearTimeout(screenshotExitTimerRef.current);
    screenshotExitTimerRef.current = null;
  }

  function showScreenshotExitTemporarily() {
    clearScreenshotExitTimer();
    setScreenshotExitVisible(true);
    screenshotExitTimerRef.current = window.setTimeout(() => {
      screenshotExitTimerRef.current = null;
      setScreenshotExitVisible(false);
    }, screenshotExitAutoHideMs);
  }

  function keepScreenshotExitVisible() {
    clearScreenshotExitTimer();
    setScreenshotExitVisible(true);
  }

  function enterScreenshotMode() {
    if (editingNodeId) {
      commitEditing();
    }
    clearDragState();
    stopNoteResizeRef.current?.();
    panningRef.current = null;
    setPanning(false);
    setScreenshotViewport({ ...mindMap.viewport });
    setScreenshotMode(true);
    showScreenshotExitTemporarily();
  }

  function exitScreenshotMode() {
    clearScreenshotExitTimer();
    panningRef.current = null;
    setPanning(false);
    setScreenshotExitVisible(false);
    setScreenshotViewport(null);
    setScreenshotMode(false);
  }

  function updateDocument(nextDocument: MindMapDocument, record = true) {
    setHistory((currentHistory) => (
      record
        ? recordHistory(currentHistory, nextDocument)
        : replaceHistoryPresent(currentHistory, nextDocument)
    ));
    setDirty(true);
  }

  function updateStatus(message: string) {
    setStatus(message);
  }

  function updateRecentFiles(updater: (entries: RecentFileEntry[]) => RecentFileEntry[]) {
    setRecentFiles((currentEntries) => {
      const nextEntries = updater(currentEntries);
      saveRecentFiles(nextEntries);
      return nextEntries;
    });
  }

  function rememberRecentFile(path: string) {
    updateRecentFiles((currentEntries) => recordRecentFile(currentEntries, path));
  }

  function forgetRecentFile(path: string) {
    updateRecentFiles((currentEntries) => removeRecentFile(currentEntries, path));
  }

  function startEditing(node: MindMapNode, text = node.text) {
    setSelectedId(node.id);
    setEditingNodeId(node.id);
    setEditingText(text);
  }

  function commitEditing() {
    if (!editingNodeId) {
      return;
    }

    updateDocument(updateNodeText(mindMap, editingNodeId, editingText));
    setEditingNodeId(null);
    setEditingText('');
  }

  function cancelEditing() {
    setEditingNodeId(null);
    setEditingText('');
  }

  function handleUndo() {
    setHistory((currentHistory) => {
      const nextHistory = undoHistory(currentHistory);
      if (nextHistory === currentHistory) {
        return currentHistory;
      }

      setEditingNodeId(null);
      setEditingText('');
      setDirty(true);
      setSelectedId((currentSelectedId) => (
        currentSelectedId === null
          ? null
          : (findNode(nextHistory.present.root, currentSelectedId) ? currentSelectedId : ROOT_ID)
      ));
      updateStatus('已撤销上一步操作');
      return nextHistory;
    });
  }

  function handleCopy() {
    if (!selectedNode) {
      updateStatus('请先选择一个节点');
      return;
    }

    setClipboard({
      type: 'copy',
      node: selectedNode,
      sourceId: selectedNode.id,
    });
    updateStatus('已复制节点及其子树');
  }

  function handleCut() {
    if (!selectedNode) {
      updateStatus('请先选择一个节点');
      return;
    }

    if (selectedNode.id === ROOT_ID) {
      updateStatus('根节点不能剪切');
      return;
    }

    setClipboard({
      type: 'cut',
      node: selectedNode,
      sourceId: selectedNode.id,
    });
    updateStatus('已剪切节点及其子树');
  }

  function handlePaste() {
    if (!selectedId) {
      updateStatus('请先选择一个节点');
      return;
    }

    if (!clipboard) {
      updateStatus('当前没有可粘贴的节点');
      return;
    }

    try {
      const result = clipboard.type === 'copy'
        ? pasteCopiedSubtree(mindMapRef.current, selectedId, clipboard.node)
        : pasteCutSubtree(mindMapRef.current, clipboard.sourceId, selectedId, clipboard.node);

      updateDocument(result.document);
      setSelectedId(result.pastedRootId);
      setEditingNodeId(null);
      setEditingText('');
      if (clipboard.type === 'cut') {
        setClipboard(null);
        updateStatus('已移动节点到当前分支');
      } else {
        updateStatus('已粘贴复制的节点');
      }
    } catch (error) {
      updateStatus(toUserMessage(error));
    }
  }

  function handleRedo() {
    setHistory((currentHistory) => {
      const nextHistory = redoHistory(currentHistory);
      if (nextHistory === currentHistory) {
        return currentHistory;
      }

      setEditingNodeId(null);
      setEditingText('');
      setDirty(true);
      setSelectedId((currentSelectedId) => (
        currentSelectedId === null
          ? null
          : (findNode(nextHistory.present.root, currentSelectedId) ? currentSelectedId : ROOT_ID)
      ));
      updateStatus('已重做上一步操作');
      return nextHistory;
    });
  }

  function setDropPreviewState(nextPreview: DropPreview | null) {
    const currentPreview = dropPreviewRef.current;
    if (
      currentPreview?.targetId === nextPreview?.targetId &&
      currentPreview?.position === nextPreview?.position
    ) {
      return;
    }

    dropPreviewRef.current = nextPreview;
    setDropPreview(nextPreview);
  }

  function clearDragState() {
    dragRef.current = null;
    setDraggingNodeId(null);
    setDropPreviewState(null);
  }

  function getDropPreviewFromPoint(clientX: number, clientY: number, sourceId: string): DropPreview | null {
    const sourceNode = findNode(mindMapRef.current.root, sourceId);
    if (!sourceNode) {
      return null;
    }

    const blockedIds = collectNodeIds(sourceNode);
    const candidates = Array.from(document.querySelectorAll<HTMLElement>('.mindmap-node[data-node-id]'))
      .map((nodeElement) => {
        const targetId = nodeElement.dataset.nodeId;
        if (!targetId || blockedIds.has(targetId)) {
          return null;
        }

        const rect = nodeElement.getBoundingClientRect();
        const targetRect: DropTargetRect = {
          nodeId: targetId,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };

        return targetRect;
      })
      .filter((target): target is DropTargetRect => target !== null);
    const matchedTarget = findClosestDropTarget({ x: clientX, y: clientY }, candidates);
    if (!matchedTarget) {
      return null;
    }

    return {
      targetId: matchedTarget.nodeId,
      position: matchedTarget.nodeId === ROOT_ID ? 'inside' : resolveDropPosition(clientY, matchedTarget),
    };
  }

  function requestDocumentAction(action: PendingDocumentAction) {
    if (dirtyRef.current) {
      setPendingAction(action);
      return;
    }

    void runDocumentAction(action);
  }

  async function handleUnsavedDecision(decision: UnsavedDecision) {
    const action = pendingAction;
    if (!action) {
      return;
    }

    if (decision === 'cancel') {
      setPendingAction(null);
      return;
    }

    if (decision === 'save') {
      const saved = await handleSave();
      setPendingAction(null);
      if (!saved) {
        return;
      }
      await runDocumentAction(action);
      return;
    }

    setPendingAction(null);
    await runDocumentAction(action);
  }

  async function runDocumentAction(action: PendingDocumentAction) {
    if (action.type === 'new') {
      replaceCurrentDocument(createDefaultDocument(), '已创建新导图');
      return;
    }

    if (action.type === 'open') {
      try {
        const opened = await openMindMapFile();
        if (!opened) {
          return;
        }

        replaceCurrentDocument(opened.document, '已打开导图');
        setFilePath(opened.path);
        rememberRecentFile(opened.path);
      } catch (error) {
        updateStatus(toOpenUserMessage(error));
      }
      return;
    }

    if (action.type === 'openRecent') {
      try {
        const opened = await openMindMapFileAtPath(action.path);
        replaceCurrentDocument(opened.document, '已打开最近文件');
        setFilePath(opened.path);
        rememberRecentFile(opened.path);
      } catch (error) {
        if (error instanceof MindMapDocumentError && error.code === 'READ_FAILED') {
          forgetRecentFile(action.path);
          updateStatus('最近文件已失效，已从列表移除。');
          return;
        }

        updateStatus(toOpenUserMessage(error));
      }
      return;
    }

    if (action.type === 'template') {
      try {
        const nextDocument = createDocumentFromTemplate(action.templateId);
        const template = builtInTemplates.find((entry) => entry.id === action.templateId);
        replaceCurrentDocument(
          nextDocument,
          template?.kind === 'example' ? '已打开示例导图' : '已从模板创建导图',
        );
      } catch (error) {
        updateStatus(toTemplateUserMessage(error));
      }
      return;
    }

    if (!isTauriRuntime()) {
      window.close();
      return;
    }

    closeUnlistenRef.current?.();
    closeUnlistenRef.current = null;
    dirtyRef.current = false;
    await getCurrentWindow().destroy();
  }

  function replaceCurrentDocument(document: MindMapDocument, message: string) {
    setHistory(resetHistory(document));
    setSelectedId(document.root.id);
    setEditingNodeId(null);
    setEditingText('');
    setClipboard(null);
    setFilePath(null);
    setDirty(false);
    updateStatus(message);
  }

  function handleNew() {
    requestDocumentAction({ type: 'new' });
  }

  function handleExit() {
    requestDocumentAction({ type: 'close' });
  }

  function handleOpen() {
    requestDocumentAction({ type: 'open' });
  }

  function handleOpenRecent(path: string) {
    requestDocumentAction({ type: 'openRecent', path });
  }

  function handleCreateFromTemplate(templateId: BuiltInTemplateId) {
    requestDocumentAction({ type: 'template', templateId });
  }

  async function handleSave(): Promise<boolean> {
    try {
      const savedPath = await saveMindMapFile(mindMapRef.current, filePathRef.current);
      if (!savedPath) {
        updateStatus('保存已取消，当前导图仍有未保存更改');
        return false;
      }

      setFilePath(savedPath);
      setDirty(false);
      rememberRecentFile(savedPath);
      updateStatus('已保存导图');
      return true;
    } catch (error) {
      updateStatus(toSaveUserMessage(error));
      return false;
    }
  }

  async function handleSaveAs() {
    try {
      const savedPath = await saveMindMapFileAs(mindMapRef.current);
      if (!savedPath) {
        return;
      }

      setFilePath(savedPath);
      setDirty(false);
      rememberRecentFile(savedPath);
      updateStatus('已另存为导图');
    } catch (error) {
      updateStatus(toSaveUserMessage(error));
    }
  }

  async function handleExportMarkdown() {
    try {
      const exportedPath = await exportMarkdownOutlineFile(mindMapRef.current, filePathRef.current);
      if (!exportedPath) {
        return;
      }

      updateStatus('已导出 Markdown 大纲');
    } catch (error) {
      updateStatus(toExportUserMessage(error));
    }
  }

  function handleAddChildFromButton(nodeId: string) {
    const node = createNode();
    updateDocument(addChild(mindMap, nodeId, node));
    setSelectedId(node.id);
    setEditingNodeId(null);
    setEditingText('');
    updateStatus('已添加子节点');
  }

  function handleAddSiblingBeforeFromButton(nodeId: string) {
    if (nodeId === ROOT_ID) {
      return;
    }

    const node = createNode();
    updateDocument(addSiblingBefore(mindMap, nodeId, node));
    setSelectedId(node.id);
    setEditingNodeId(null);
    setEditingText('');
    updateStatus('已在前面添加同级节点');
  }

  function handleAddSiblingFromButton(nodeId: string) {
    if (nodeId === ROOT_ID) {
      return;
    }

    const node = createNode();
    updateDocument(addSiblingAfter(mindMap, nodeId, node));
    setSelectedId(node.id);
    setEditingNodeId(null);
    setEditingText('');
    updateStatus('已在后面添加同级节点');
  }

  function handleToggleCollapse(nodeId: string) {
    updateDocument(toggleNodeCollapsed(mindMap, nodeId));
  }

  function handleExpandAll() {
    updateDocument(expandAllNodes(mindMap));
    updateStatus('已展开全部节点');
  }

  function handleCollapseAll() {
    updateDocument(collapseAllNodes(mindMap));
    updateStatus('已折叠全部分支');
  }

  function handleNoteChange(note: string) {
    if (!selectedNode) {
      return;
    }

    updateDocument(updateNodeNote(mindMap, selectedNode.id, note));
  }

  function handleNoteResizePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    noteResizeRef.current = {
      startX: event.clientX,
      startWidth: notePanelWidth,
    };
    document.body.classList.add('resizing-note-panel');

    function handleNoteResizePointerMove(moveEvent: PointerEvent) {
      const resize = noteResizeRef.current;
      if (!resize) {
        return;
      }

      moveEvent.preventDefault();
      const deltaX = moveEvent.clientX - resize.startX;
      setNotePanelWidth(Math.max(0, resize.startWidth - deltaX));
    }

    function stopNoteResize() {
      noteResizeRef.current = null;
      stopNoteResizeRef.current = null;
      document.body.classList.remove('resizing-note-panel');
      window.removeEventListener('pointermove', handleNoteResizePointerMove);
      window.removeEventListener('pointerup', stopNoteResize);
      window.removeEventListener('pointercancel', stopNoteResize);
    }

    stopNoteResizeRef.current?.();
    stopNoteResizeRef.current = stopNoteResize;
    window.addEventListener('pointermove', handleNoteResizePointerMove);
    window.addEventListener('pointerup', stopNoteResize);
    window.addEventListener('pointercancel', stopNoteResize);
  }

  function handleNodePointerDown(event: React.PointerEvent<HTMLDivElement>, nodeId: string) {
    if (screenshotMode) {
      return;
    }

    event.stopPropagation();
    if (event.button !== 0 || nodeId === ROOT_ID) {
      return;
    }

    dragRef.current = {
      sourceId: nodeId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      started: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleNodePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (screenshotMode) {
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    event.stopPropagation();
    if (!drag.started) {
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (distance < dragThreshold) {
        return;
      }

      drag.started = true;
      setDraggingNodeId(drag.sourceId);
      suppressClickRef.current = true;
    }

    setDropPreviewState(getDropPreviewFromPoint(event.clientX, event.clientY, drag.sourceId));
  }

  function handleNodePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (screenshotMode) {
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const preview = drag.started
      ? getDropPreviewFromPoint(event.clientX, event.clientY, drag.sourceId) ?? dropPreviewRef.current
      : null;
    const sourceId = drag.sourceId;
    const started = drag.started;
    clearDragState();

    if (!started || !preview) {
      return;
    }

    try {
      updateDocument(moveNode(mindMapRef.current, sourceId, preview.targetId, preview.position));
      setSelectedId(sourceId);
      updateStatus(preview.position === 'inside' ? '已移动为子节点' : '已调整节点顺序');
    } catch (error) {
      updateStatus(toUserMessage(error));
    }
  }

  function handleNodePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
    if (screenshotMode) {
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    clearDragState();
  }

  function handleNodeClick(event: React.MouseEvent<HTMLDivElement>, nodeId: string) {
    if (screenshotMode) {
      return;
    }

    event.stopPropagation();
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    setSelectedId(nodeId);
  }

  function handleCanvasClick(event: React.MouseEvent<HTMLElement>) {
    if (screenshotMode) {
      return;
    }

    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    if (event.ctrlKey) {
      return;
    }

    const target = event.target as HTMLElement | SVGElement;
    if (
      target !== event.currentTarget &&
      (target.closest('.zoom-controls') || target.closest('.canvas-help'))
    ) {
      return;
    }

    setSelectedId(null);
    setNoteOpen(false);
  }

  function handleCanvasPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.ctrlKey) {
      return;
    }

    const target = event.target as HTMLElement | SVGElement;
    if (
      target !== event.currentTarget &&
      !target.closest('.map-content') &&
      !target.closest('.edges')
    ) {
      return;
    }

    event.preventDefault();
    panningRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      viewport: activeViewport,
    };
    setPanning(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleCanvasPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (screenshotMode) {
      showScreenshotExitTemporarily();
    }

    const panning = panningRef.current;
    if (!panning) {
      return;
    }

    const nextViewport = {
      ...panning.viewport,
      x: panning.viewport.x + event.clientX - panning.startX,
      y: panning.viewport.y + event.clientY - panning.startY,
    };

    if (screenshotMode) {
      setScreenshotViewport(nextViewport);
      return;
    }

    updateDocument(updateViewport(mindMap, nextViewport), false);
  }

  function handleCanvasPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    panningRef.current = null;
    setPanning(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();

    const viewport = activeViewport;
    const nextZoom = clamp(viewport.zoom + (event.deltaY > 0 ? -zoomStep : zoomStep), minZoom, maxZoom);
    const canvasRect = event.currentTarget.getBoundingClientRect();
    const pointerX = event.clientX - canvasRect.left;
    const pointerY = event.clientY - canvasRect.top;
    const contentX = (pointerX - viewport.x) / viewport.zoom;
    const contentY = (pointerY - viewport.y) / viewport.zoom;

    const nextViewport = {
      ...viewport,
      x: pointerX - contentX * nextZoom,
      y: pointerY - contentY * nextZoom,
      zoom: nextZoom,
    };

    if (screenshotMode) {
      setScreenshotViewport(nextViewport);
      showScreenshotExitTemporarily();
      return;
    }

    updateDocument(updateViewport(mindMap, nextViewport), false);
  }

  function handleZoom(delta: number) {
    updateDocument(
      updateViewport(mindMap, {
        ...mindMap.viewport,
        zoom: clamp(mindMap.viewport.zoom + delta, minZoom, maxZoom),
      }),
      false,
    );
  }

  return (
    <div className={`app-shell${screenshotMode ? ' screenshot-mode' : ''}`}>
      {!screenshotMode && (
        <Toolbar
          title={displayTitle}
          canUndo={history.past.length > 0}
          canRedo={history.future.length > 0}
          hasSelectedNode={Boolean(selectedNode)}
          noteOpen={noteOpen}
          recentFiles={recentFiles}
          templates={builtInTemplates}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
          onNew={handleNew}
          onOpen={handleOpen}
          onOpenRecent={handleOpenRecent}
          onSelectTemplate={handleCreateFromTemplate}
          onSave={handleSave}
          onSaveAs={handleSaveAs}
          onExportMarkdown={handleExportMarkdown}
          onEnterScreenshotMode={enterScreenshotMode}
          onToggleNotes={() => {
            if (selectedNode) {
              setNoteOpen((open) => !open);
            }
          }}
          onExit={handleExit}
        />
      )}

      <main
        className="workspace"
        style={{
          gridTemplateColumns: !screenshotMode && noteOpen
            ? `minmax(0, 1fr) ${notePanelWidth}px`
            : 'minmax(0, 1fr)',
        }}
      >
        <MindMapCanvas
          layout={layout}
          viewport={activeViewport}
          zoomStep={zoomStep}
          selectedId={selectedId}
          editingNodeId={editingNodeId}
          editingText={editingText}
          dropPreview={dropPreview}
          draggingNodeId={draggingNodeId}
          ctrlPressed={ctrlPressed}
          panning={panning}
          screenshotMode={screenshotMode}
          screenshotExitVisible={screenshotExitVisible}
          onCanvasClick={handleCanvasClick}
          onCanvasPointerDown={handleCanvasPointerDown}
          onCanvasPointerMove={handleCanvasPointerMove}
          onCanvasPointerUp={handleCanvasPointerUp}
          onWheel={handleWheel}
          onZoom={handleZoom}
          onNodeClick={handleNodeClick}
          onStartEditing={startEditing}
          onNodePointerDown={handleNodePointerDown}
          onNodePointerMove={handleNodePointerMove}
          onNodePointerUp={handleNodePointerUp}
          onNodePointerCancel={handleNodePointerCancel}
          onEditingTextChange={setEditingText}
          onCommitEditing={commitEditing}
          onCancelEditing={cancelEditing}
          onAddChild={handleAddChildFromButton}
          onAddSiblingBefore={handleAddSiblingBeforeFromButton}
          onAddSiblingAfter={handleAddSiblingFromButton}
          onToggleCollapse={handleToggleCollapse}
          onExitScreenshotMode={exitScreenshotMode}
          onKeepScreenshotExitVisible={keepScreenshotExitVisible}
          onResumeScreenshotExitAutoHide={showScreenshotExitTemporarily}
        />

        {!screenshotMode && noteOpen && selectedNode && (
          <NotesPanel
            node={selectedNode}
            width={notePanelWidth}
            onNoteChange={handleNoteChange}
            onCollapse={() => setNoteOpen(false)}
            onResizePointerDown={handleNoteResizePointerDown}
          />
        )}
      </main>

      {!screenshotMode && <StatusBar status={status} dirty={dirty} />}

      <UnsavedChangesDialog open={Boolean(pendingAction)} onDecision={handleUnsavedDecision} />
    </div>
  );
}

type DragSession = {
  sourceId: string;
  pointerId: number;
  startX: number;
  startY: number;
  started: boolean;
};

type NoteResizeSession = {
  startX: number;
  startWidth: number;
};

type PendingDocumentAction =
  | { type: 'new' }
  | { type: 'open' }
  | { type: 'openRecent'; path: string }
  | { type: 'template'; templateId: BuiltInTemplateId }
  | { type: 'close' };

type NodeClipboard = {
  type: 'copy' | 'cut';
  node: MindMapNode;
  sourceId: string;
};

function collectNodeIds(node: MindMapNode): Set<string> {
  const nodeIds = new Set<string>([node.id]);

  for (const child of node.children) {
    collectNodeIds(child).forEach((nodeId) => nodeIds.add(nodeId));
  }

  return nodeIds;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function isTextInputElement(target: HTMLElement | null): boolean {
  if (!target) {
    return false;
  }

  const editable = target.closest<HTMLElement>('input, textarea, [contenteditable="true"], [contenteditable=""]');
  return Boolean(editable) || target.isContentEditable;
}

function getFileName(path: string | null): string {
  return path ? path.split(/[\\/]/).pop() || path : '未命名导图';
}
