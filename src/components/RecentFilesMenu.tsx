import { RecentFileEntry } from '../lib/recentFiles';

type RecentFilesMenuProps = {
  open: boolean;
  entries: RecentFileEntry[];
  onToggle: () => void;
  onClose: () => void;
  onOpenRecent: (path: string) => void;
};

export function RecentFilesMenu({
  open,
  entries,
  onToggle,
  onClose,
  onOpenRecent,
}: RecentFilesMenuProps) {
  return (
    <div className="recent-files-menu">
      <button type="button" onClick={onToggle}>最近文件</button>
      {open && (
        <>
          <button
            type="button"
            className="recent-files-backdrop"
            aria-label="关闭最近文件列表"
            onClick={onClose}
          />
          <section className="recent-files-panel" aria-label="最近文件">
            {entries.length === 0 ? (
              <p className="recent-files-empty">还没有最近文件</p>
            ) : (
              entries.map((entry) => (
                <button
                  key={entry.path}
                  type="button"
                  className="recent-file-item"
                  onClick={() => onOpenRecent(entry.path)}
                >
                  <strong>{getFileName(entry.path)}</strong>
                  <span>{entry.path}</span>
                </button>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}

function getFileName(path: string): string {
  return path.split(/[\\/]/).pop() || path;
}
