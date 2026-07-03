# 最近文件列表接口契约

## 运行期数据模型

```ts
type RecentFileEntry = {
  path: string;
};

type PendingDocumentAction =
  | { type: 'new' }
  | { type: 'open' }
  | { type: 'openRecent'; path: string }
  | { type: 'close' };
```

- `RecentFileEntry` 第一版只持久化文件路径。
- 文件名由渲染层从 `path` 运行时解析，不单独持久化。
- 最近文件列表状态保存在前端运行期，并同步到本地存储。
- `openRecent` 作为新的待执行文档动作类型，复用现有未保存确认流程。

## 本地持久化契约

```ts
const RECENT_FILES_STORAGE_KEY = 'xzy-arbor.recent-files';
const MAX_RECENT_FILES = 8;
```

本地存储值为 JSON 字符串，格式如下：

```json
[
  { "path": "C:/maps/demo.json" },
  { "path": "D:/work/topic.json" }
]
```

约束：

- 非数组、缺失 `path`、空字符串路径等非法项在读取时应被过滤。
- 列表按最近使用顺序存储。
- 超过 8 项时，仅保留前 8 项。
- 当本地存储不可用时，运行期仍可继续工作，但最近文件不会跨重启保留。

## 最近文件纯逻辑契约

```ts
function loadRecentFiles(): RecentFileEntry[];
function saveRecentFiles(entries: RecentFileEntry[]): void;
function recordRecentFile(entries: RecentFileEntry[], path: string): RecentFileEntry[];
function removeRecentFile(entries: RecentFileEntry[], path: string): RecentFileEntry[];
```

行为要求：

- `loadRecentFiles`：从本地存储读取并返回已过滤、已截断的列表。
- `saveRecentFiles`：将当前列表写回本地存储。
- `recordRecentFile`：
  - 去掉同路径旧项。
  - 将新路径插入到首位。
  - 截断到最多 8 项。
- `removeRecentFile`：移除匹配路径的项；路径不存在时返回原列表。

## 文件打开契约

```ts
type OpenedMindMapFile = {
  path: string;
  document: MindMapDocument;
};

function openMindMapFile(): Promise<OpenedMindMapFile | null>;
function openMindMapFileAtPath(path: string): Promise<OpenedMindMapFile>;
```

- `openMindMapFile` 继续负责系统文件对话框选择。
- `openMindMapFileAtPath` 直接读取指定路径，不弹出系统文件对话框。
- 两者在读取、JSON 解析和导图校验失败时，使用相同错误码约定。

## 最近文件 UI 契约

工具栏新增一个按钮：

- 按钮文案：`最近文件`

点击后展示最近文件面板：

- 非空时按顺序展示列表项。
- 每项展示：
  - 主文本：文件名。
  - 次文本：完整路径。
- 空列表时展示文案：`还没有最近文件`。
- 面板中点击某一项后：
  - 关闭面板。
  - 请求执行 `{ type: 'openRecent', path }`。

## 文档动作契约

`runDocumentAction` 新增分支：

- `{ type: 'openRecent', path }`

行为：

- 尝试直接读取该路径的导图文件。
- 成功后：
  - 替换当前文档。
  - 设置 `filePath` 为目标路径。
  - 清空历史记录。
  - 选中根节点。
  - 清除未保存状态。
  - 将该路径记录为最近文件首项。
- 失败后：
  - 如果错误属于路径不存在或读取失败，移除该最近文件项。
  - 当前文档、文件路径、历史记录和未保存状态保持不变。

## 状态栏提示契约

建议提示文案：

- 通过最近文件打开成功：`已打开最近文件`。
- 最近文件为空：不需要状态栏提示。
- 最近文件路径读取失败并已移除：`最近文件已失效，已从列表移除。`
- 最近文件内容非法：复用现有打开失败提示，例如 `所选文件不是合法的 XZY Arbor 导图，当前导图未被替换。`

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、迁移脚本或初始化脚本变更。
