# Markdown 大纲导出组件契约

## 页面/组件概览

- 路由：无独立路由，属于主应用 `App` 的工具栏文件操作区。
- 用途：把当前内存中的导图文档导出为 Markdown 层级列表文件。
- 关键交互：点击工具栏按钮、选择导出路径、写入 `.md` 文件、显示状态反馈。

## 组件树

```text
App
└── Toolbar
    ├── Save button
    ├── Save As button
    └── Export Markdown button (handleExportMarkdown)
```

## UI 状态表

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| 空闲 | 默认状态 | 工具栏显示“导出 Markdown”按钮 |
| 导出对话框打开 | 用户点击“导出 Markdown” | 系统保存对话框打开，过滤为 `.md` |
| 导出成功 | 用户确认路径且写入成功 | 状态栏显示“已导出 Markdown 大纲” |
| 导出取消 | 用户关闭保存对话框 | 当前 UI 状态保持不变，不修改导图状态 |
| 导出失败 | 文件写入异常或非 Tauri 环境调用 | 状态栏显示导出失败提示 |

## 组件 API

### `App.tsx`

| Prop / State | 类型 | 必填 | 默认值 | 说明 |
|---|---|---|---|---|
| `history.present` | `MindMapDocument` | 是 | 当前导图 | 导出源文档 |
| `filePath` | `string \| null` | 是 | `null` | 用于推导默认导出文件名 |

| Event | 参数 | 触发时机 |
|---|---|---|
| `handleExportMarkdown` | `() => Promise<void>` | 用户点击工具栏按钮 |

### `src/lib/fileStorage.ts`

| Function | 入参 | 返回 | 说明 |
|---|---|---|---|
| `exportMarkdownOutlineFile` | `document: MindMapDocument, sourcePath: string \| null` | `Promise<string \| null>` | 打开保存对话框并把 Markdown 文本写入本地文件 |

### `src/lib/markdownOutline.ts`

| Function | 入参 | 返回 | 说明 |
|---|---|---|---|
| `serializeMarkdownOutline` | `document: MindMapDocument` | `string` | 将完整树结构序列化为 Markdown 无序层级列表 |

## 用户交互流

### 交互：导出 Markdown

1. 用户点击工具栏“导出 Markdown”。
2. `handleExportMarkdown` 调用 `exportMarkdownOutlineFile(mindMapRef.current, filePathRef.current)`。
3. 文件层打开保存对话框，默认文件名优先使用当前 JSON 文件同名基名并改为 `.md`，否则使用 `mindmap-outline.md`。
4. 用户确认路径后，应用把当前完整树结构序列化为 Markdown 文本并写入文件。
5. 写入成功后状态栏显示成功提示；写入失败则显示失败提示。

### 交互：导出取消

1. 用户关闭保存对话框或取消保存。
2. 文件层返回 `null`。
3. `App` 不修改 `filePath`、`dirty`、历史记录和最近文件列表。

## 数据规则

- 根节点也作为列表节点输出，而不是特殊标题。
- 使用两个空格作为每层缩进，列表标记统一为 `- `。
- 节点文本中的换行、连续空白会被压平成单行文本，避免破坏 Markdown 列表结构。
- 忽略 `collapsed` 纯 UI 视图状态，始终导出完整树。
- 忽略 `note` 字段，后续如需支持备注导出再单独立规格。

## Notes

- 导出是只读输出动作，不应被当作“保存导图”。
- 首版不新增导出设置，因此“是否包含备注”不是运行时选项，而是固定为不导出。
