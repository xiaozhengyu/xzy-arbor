type StatusBarProps = {
  status: string;
  dirty: boolean;
};

export function StatusBar({ status, dirty }: StatusBarProps) {
  return (
    <footer className="statusbar">
      <span>{status}</span>
      <span>{dirty ? '有未保存更改' : '所有更改已保存'}</span>
    </footer>
  );
}
