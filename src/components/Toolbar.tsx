import {
  FoldVertical,
  Redo2,
  Save,
  Undo2,
  UnfoldVertical,
} from 'lucide-react';
import { RecentFileEntry } from '../lib/recentFiles';
import {
  BuiltInTemplateId,
  BuiltInTemplateSummary,
} from '../lib/templateDocuments';
import { MenuBar } from './MenuBar';

type ToolbarProps = {
  title: string;
  canUndo: boolean;
  canRedo: boolean;
  hasSelectedNode: boolean;
  noteOpen: boolean;
  recentFiles: RecentFileEntry[];
  templates: BuiltInTemplateSummary[];
  onUndo: () => void;
  onRedo: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onNew: () => void;
  onOpen: () => void;
  onOpenRecent: (path: string) => void;
  onSelectTemplate: (templateId: BuiltInTemplateId) => void;
  onSave: () => void | Promise<unknown>;
  onSaveAs: () => void | Promise<unknown>;
  onExportMarkdown: () => void | Promise<unknown>;
  onEnterScreenshotMode: () => void;
  onToggleNotes: () => void;
  onExit: () => void;
};

export function Toolbar({
  title,
  canUndo,
  canRedo,
  hasSelectedNode,
  noteOpen,
  recentFiles,
  templates,
  onUndo,
  onRedo,
  onExpandAll,
  onCollapseAll,
  onNew,
  onOpen,
  onOpenRecent,
  onSelectTemplate,
  onSave,
  onSaveAs,
  onExportMarkdown,
  onEnterScreenshotMode,
  onToggleNotes,
  onExit,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <MenuBar
        canUndo={canUndo}
        canRedo={canRedo}
        hasSelectedNode={hasSelectedNode}
        noteOpen={noteOpen}
        recentFiles={recentFiles}
        templates={templates}
        onUndo={onUndo}
        onRedo={onRedo}
        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
        onNew={onNew}
        onOpen={onOpen}
        onOpenRecent={onOpenRecent}
        onSelectTemplate={onSelectTemplate}
        onSave={onSave}
        onSaveAs={onSaveAs}
        onExportMarkdown={onExportMarkdown}
        onEnterScreenshotMode={onEnterScreenshotMode}
        onToggleNotes={onToggleNotes}
        onExit={onExit}
      />
      <div className="toolbar-title">
        <h1>XZY Arbor</h1>
        <p>{title}</p>
      </div>
      <div className="toolbar-actions">
        <button
          type="button"
          className="toolbar-icon-button"
          disabled={!canUndo}
          title="撤销"
          aria-label="撤销"
          onClick={onUndo}
        >
          <Undo2 aria-hidden="true" size={17} />
        </button>
        <button
          type="button"
          className="toolbar-icon-button"
          disabled={!canRedo}
          title="重做"
          aria-label="重做"
          onClick={onRedo}
        >
          <Redo2 aria-hidden="true" size={17} />
        </button>
        <button
          type="button"
          className="toolbar-icon-button"
          title="展开全部"
          aria-label="展开全部"
          onClick={onExpandAll}
        >
          <UnfoldVertical aria-hidden="true" size={17} />
        </button>
        <button
          type="button"
          className="toolbar-icon-button"
          title="折叠全部"
          aria-label="折叠全部"
          onClick={onCollapseAll}
        >
          <FoldVertical aria-hidden="true" size={17} />
        </button>
        <button
          type="button"
          className="toolbar-icon-button toolbar-save-button"
          title="保存"
          aria-label="保存"
          onClick={() => void onSave()}
        >
          <Save aria-hidden="true" size={17} />
        </button>
      </div>
    </header>
  );
}
