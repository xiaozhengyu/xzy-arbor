import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { RecentFileEntry } from '../lib/recentFiles';
import {
  BuiltInTemplateId,
  BuiltInTemplateSummary,
} from '../lib/templateDocuments';

type MenuBarProps = {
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

type OpenMenu = 'file' | 'edit' | 'view' | 'help' | null;
type FileSection = 'root' | 'recent' | 'template';

export function MenuBar({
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
}: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [fileSection, setFileSection] = useState<FileSection>('root');

  function closeMenus() {
    setOpenMenu(null);
    setFileSection('root');
  }

  function toggleMenu(menu: Exclude<OpenMenu, null>) {
    setOpenMenu((current) => (current === menu ? null : menu));
    setFileSection('root');
  }

  function runFileAction(action: () => void) {
    closeMenus();
    action();
  }

  return (
    <nav className="menu-bar" aria-label="应用菜单">
      <div className="menu-anchor">
        <button
          type="button"
          className={`menu-button${openMenu === 'file' ? ' open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={openMenu === 'file'}
          onClick={() => toggleMenu('file')}
        >
          文件
        </button>
        {openMenu === 'file' && (
          <>
          <button
            type="button"
            className="menu-backdrop"
            aria-label="关闭文件菜单"
            onClick={closeMenus}
          />
          <section className="menu-dropdown file-menu" aria-label="文件菜单">
            {fileSection === 'root' && (
              <>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(onNew)}
                >
                  新建
                </button>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(onOpen)}
                >
                  打开
                </button>
                <button
                  type="button"
                  className="menu-item menu-submenu-trigger"
                  onClick={() => setFileSection('recent')}
                >
                  最近文件
                  <ChevronRight aria-hidden="true" size={15} />
                </button>
                <button
                  type="button"
                  className="menu-item menu-submenu-trigger"
                  onClick={() => setFileSection('template')}
                >
                  模板
                  <ChevronRight aria-hidden="true" size={15} />
                </button>
                <div className="menu-separator" role="separator" />
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(() => void onSave())}
                >
                  保存
                </button>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(() => void onSaveAs())}
                >
                  另存为
                </button>
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(() => void onExportMarkdown())}
                >
                  导出 Markdown
                </button>
                <div className="menu-separator" role="separator" />
                <button
                  type="button"
                  className="menu-item"
                  onClick={() => runFileAction(onExit)}
                >
                  退出
                </button>
              </>
            )}
            {fileSection === 'recent' && (
              <>
                <button
                  type="button"
                  className="menu-back-link"
                  onClick={() => setFileSection('root')}
                >
                  返回
                </button>
                <div className="menu-list-section" aria-label="最近文件">
                  {recentFiles.length === 0 ? (
                    <p className="recent-files-empty">还没有最近文件</p>
                  ) : (
                    recentFiles.map((entry) => (
                      <button
                        key={entry.path}
                        type="button"
                        className="recent-file-item"
                        onClick={() => runFileAction(() => onOpenRecent(entry.path))}
                      >
                        <strong>{getFileName(entry.path)}</strong>
                        <span>{entry.path}</span>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
            {fileSection === 'template' && (
              <>
                <button
                  type="button"
                  className="menu-back-link"
                  onClick={() => setFileSection('root')}
                >
                  返回
                </button>
                <div className="menu-list-section" aria-label="模板与示例文件">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      className="template-item"
                      onClick={() => runFileAction(() => onSelectTemplate(template.id))}
                    >
                      <span className="template-item-kicker">
                        {template.kind === 'example' ? '示例导图' : '内置模板'}
                      </span>
                      <strong>{template.title}</strong>
                      <span>{template.description}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
          </>
        )}
      </div>
      <div className="menu-anchor">
        <button
          type="button"
          className={`menu-button${openMenu === 'edit' ? ' open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={openMenu === 'edit'}
          onClick={() => toggleMenu('edit')}
        >
          编辑
        </button>
        {openMenu === 'edit' && (
          <>
          <button
            type="button"
            className="menu-backdrop"
            aria-label="关闭编辑菜单"
            onClick={closeMenus}
          />
          <section className="menu-dropdown" aria-label="编辑菜单">
            <button
              type="button"
              className="menu-item"
              disabled={!canUndo}
              onClick={() => runFileAction(onUndo)}
            >
              撤销
            </button>
            <button
              type="button"
              className="menu-item"
              disabled={!canRedo}
              onClick={() => runFileAction(onRedo)}
            >
              重做
            </button>
            <div className="menu-separator" role="separator" />
            <button
              type="button"
              className="menu-item"
              onClick={() => runFileAction(onExpandAll)}
            >
              展开全部
            </button>
            <button
              type="button"
              className="menu-item"
              onClick={() => runFileAction(onCollapseAll)}
            >
              折叠全部
            </button>
          </section>
          </>
        )}
      </div>
      <div className="menu-anchor">
        <button
          type="button"
          className={`menu-button${openMenu === 'view' ? ' open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={openMenu === 'view'}
          onClick={() => toggleMenu('view')}
        >
          视图
        </button>
        {openMenu === 'view' && (
          <>
          <button
            type="button"
            className="menu-backdrop"
            aria-label="关闭视图菜单"
            onClick={closeMenus}
          />
          <section className="menu-dropdown" aria-label="视图菜单">
            <button
              type="button"
              className="menu-item"
              disabled={!hasSelectedNode}
              onClick={() => runFileAction(onToggleNotes)}
            >
              {noteOpen ? '隐藏备注' : '显示备注'}
            </button>
            <button
              type="button"
              className="menu-item"
              onClick={() => runFileAction(onEnterScreenshotMode)}
            >
              截图模式
            </button>
          </section>
          </>
        )}
      </div>
      <div className="menu-anchor">
        <button
          type="button"
          className={`menu-button${openMenu === 'help' ? ' open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={openMenu === 'help'}
          onClick={() => toggleMenu('help')}
        >
          帮助
        </button>
        {openMenu === 'help' && (
          <>
            <button
              type="button"
              className="menu-backdrop"
              aria-label="关闭帮助菜单"
              onClick={closeMenus}
            />
            <section className="menu-dropdown help-menu" aria-label="帮助菜单">
              <h2 className="help-heading">使用提示</h2>
              <ul className="help-tips">
                <li><kbd>Enter</kbd><span>新建同级节点</span></li>
                <li><kbd>Tab</kbd><span>新建子节点</span></li>
                <li><kbd>Delete</kbd><span>删除选中节点</span></li>
                <li><kbd>Ctrl</kbd><span>按住并拖动画布可平移</span></li>
                <li><span>滚轮</span><span>以鼠标位置为中心缩放</span></li>
                <li><span>悬停节点</span><span>快速创建子节点或同级节点</span></li>
                <li><span>拖拽节点</span><span>调整同级顺序或父子关系</span></li>
                <li><kbd>Ctrl+C</kbd><span>复制节点及其子树</span></li>
                <li><kbd>Ctrl+X</kbd><span>剪切节点及其子树</span></li>
                <li><kbd>Ctrl+V</kbd><span>粘贴为当前节点的子节点</span></li>
                <li><kbd>Ctrl+S</kbd><span>保存当前导图</span></li>
                <li><kbd>Ctrl+Z</kbd><span>撤销上一步操作</span></li>
                <li><kbd>Ctrl+Y</kbd><span>重做上一步操作</span></li>
              </ul>
            </section>
          </>
        )}
      </div>
    </nav>
  );
}

function getFileName(path: string): string {
  return path.split(/[\\/]/).pop() || path;
}
