import { useState } from 'react';
import { RecentFileEntry } from '../lib/recentFiles';
import {
  BuiltInTemplateId,
  BuiltInTemplateSummary,
} from '../lib/templateDocuments';
import { RecentFilesMenu } from './RecentFilesMenu';
import { TemplateMenu } from './TemplateMenu';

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
}: ToolbarProps) {
  const [recentFilesOpen, setRecentFilesOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  function closeMenus() {
    setRecentFilesOpen(false);
    setTemplatesOpen(false);
  }

  return (
    <header className="toolbar">
      <div>
        <h1>XZY Arbor</h1>
        <p>{title}</p>
      </div>
      <div className="toolbar-actions">
        <button type="button" onClick={onUndo} disabled={!canUndo}>撤销</button>
        <button type="button" onClick={onRedo} disabled={!canRedo}>重做</button>
        <button type="button" onClick={onExpandAll}>展开全部</button>
        <button type="button" onClick={onCollapseAll}>折叠全部</button>
        <button type="button" onClick={() => { closeMenus(); onNew(); }}>新建</button>
        <button type="button" onClick={() => { closeMenus(); onOpen(); }}>打开</button>
        <RecentFilesMenu
          open={recentFilesOpen}
          entries={recentFiles}
          onToggle={() => {
            setTemplatesOpen(false);
            setRecentFilesOpen((open) => !open);
          }}
          onClose={() => setRecentFilesOpen(false)}
          onOpenRecent={(path) => {
            closeMenus();
            onOpenRecent(path);
          }}
        />
        <TemplateMenu
          open={templatesOpen}
          templates={templates}
          onToggle={() => {
            setRecentFilesOpen(false);
            setTemplatesOpen((open) => !open);
          }}
          onClose={() => setTemplatesOpen(false)}
          onSelectTemplate={(templateId) => {
            closeMenus();
            onSelectTemplate(templateId);
          }}
        />
        <button type="button" onClick={() => void onSave()}>保存</button>
        <button type="button" onClick={() => void onSaveAs()}>另存为</button>
        <button type="button" onClick={() => void onExportMarkdown()}>导出 Markdown</button>
        <button type="button" onClick={onEnterScreenshotMode}>截图模式</button>
        <button
          type="button"
          className="toolbar-muted-button"
          disabled={!hasSelectedNode}
          onClick={onToggleNotes}
        >
          {noteOpen ? '隐藏备注' : '显示备注'}
        </button>
      </div>
    </header>
  );
}
