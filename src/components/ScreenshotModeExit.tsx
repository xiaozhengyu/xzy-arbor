type ScreenshotModeExitProps = {
  visible: boolean;
  onExit: () => void;
  onKeepVisible: () => void;
  onResumeAutoHide: () => void;
};

export function ScreenshotModeExit({
  visible,
  onExit,
  onKeepVisible,
  onResumeAutoHide,
}: ScreenshotModeExitProps) {
  return (
    <button
      type="button"
      className={`screenshot-mode-exit${visible ? ' visible' : ''}`}
      aria-label="退出截图模式，快捷键 Escape"
      onClick={onExit}
      onPointerEnter={onKeepVisible}
      onPointerMove={(event) => {
        event.stopPropagation();
        onKeepVisible();
      }}
      onPointerLeave={onResumeAutoHide}
      onFocus={onKeepVisible}
      onBlur={onResumeAutoHide}
    >
      <span>退出截图模式</span>
      <kbd>Esc</kbd>
    </button>
  );
}
