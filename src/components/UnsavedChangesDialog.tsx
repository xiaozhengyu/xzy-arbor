export type UnsavedDecision = 'save' | 'discard' | 'cancel';

type UnsavedChangesDialogProps = {
  open: boolean;
  onDecision: (decision: UnsavedDecision) => void | Promise<unknown>;
};

export function UnsavedChangesDialog({ open, onDecision }: UnsavedChangesDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="dialog-backdrop">
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="unsaved-dialog-title">
        <div>
          <span className="dialog-kicker">未保存更改</span>
          <h2 id="unsaved-dialog-title">当前导图有未保存更改</h2>
          <p>继续操作前，请选择保存当前导图、放弃更改或取消操作。</p>
        </div>
        <div className="dialog-actions">
          <button type="button" onClick={() => void onDecision('save')}>保存</button>
          <button type="button" className="secondary-button" onClick={() => void onDecision('discard')}>
            放弃更改
          </button>
          <button type="button" className="ghost-button" onClick={() => void onDecision('cancel')}>
            取消
          </button>
        </div>
      </section>
    </div>
  );
}
