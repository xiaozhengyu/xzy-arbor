# P3 工程质量补强组件与模块契约

## 页面/组件概览

- 路由：无；现有 Tauri 单窗口主界面。
- 用途：在不改变产品行为的前提下，明确主界面组件边界和文件纯逻辑边界。
- 关键交互：保持现有新建、打开、保存、导出、编辑、拖拽、缩放、备注、模板和截图模式流程。

## 组件树

```text
App
├── Toolbar
│   ├── RecentFilesMenu
│   └── TemplateMenu
├── Workspace
│   ├── MindMapCanvas
│   │   ├── Edges
│   │   ├── MindMapNodeView[]
│   │   ├── CollapseButton[]
│   │   └── ScreenshotModeExit
│   └── NotesPanel
├── StatusBar
└── UnsavedChangesDialog
```

数据流采用 props down、events up。`App` 保留文档、历史、文件、选中节点和跨区域状态；组件只持有自身短生命周期展示状态，例如 `Toolbar` 的两个菜单开关。

## UI 状态表

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| Normal | 文档可用且不在截图模式 | 工具栏、画布、可选备注侧栏和状态栏按现有规则显示 |
| Recent Empty | 打开最近文件菜单且列表为空 | 显示“还没有最近文件” |
| No Selection | `selectedNode` 为空 | 备注按钮禁用，备注侧栏不显示 |
| Editing | 当前节点 ID 等于 `editingNodeId` | 对应节点显示输入框，并保留提交/取消语义 |
| Dragging | 拖拽达到启动阈值 | 源节点、目标落点和画布拖拽反馈按现有类名显示 |
| Screenshot | `screenshotMode=true` | 隐藏编辑 UI，只保留导图与截图退出入口 |
| Pending Confirmation | 存在未保存更改且请求替换/关闭文档 | 显示未保存确认对话框 |
| File Success | 打开、保存或导出成功 | 状态栏显示现有成功提示，相关文件状态按当前规则更新 |
| File Cancelled | 用户取消文件对话框 | 不修改文档和文件状态，不显示错误 |
| File Error | 文件读写、校验或运行环境失败 | 状态栏显示场景化安全提示，当前文档保持不变 |

文件调用没有新增可见 Loading 状态；继续沿用当前桌面对话框阻塞式交互和状态栏结果提示。

## 组件 API

### `Toolbar`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 当前文件显示标题 |
| `canUndo` / `canRedo` | `boolean` | 是 | 撤销、重做按钮可用性 |
| `hasSelectedNode` | `boolean` | 是 | 备注按钮可用性 |
| `noteOpen` | `boolean` | 是 | 备注按钮当前文案依据 |
| `recentFiles` | `RecentFileEntry[]` | 是 | 最近文件列表 |
| `templates` | `BuiltInTemplateSummary[]` | 是 | 模板与示例列表 |

| Event | 参数 | 触发时机 |
|---|---|---|
| `onUndo` / `onRedo` | `()` | 点击撤销/重做 |
| `onExpandAll` / `onCollapseAll` | `()` | 点击批量展开/折叠 |
| `onNew` / `onOpen` | `()` | 点击新建/打开 |
| `onOpenRecent` | `(path: string)` | 选择最近文件 |
| `onSelectTemplate` | `(id: BuiltInTemplateId)` | 选择模板或示例 |
| `onSave` / `onSaveAs` | `()` | 点击保存/另存为 |
| `onExportMarkdown` | `()` | 点击导出 Markdown |
| `onEnterScreenshotMode` | `()` | 点击截图模式 |
| `onToggleNotes` | `()` | 点击显示/隐藏备注 |

`Toolbar` 内部保证最近文件菜单与模板菜单互斥；选择菜单项后关闭当前菜单。

### `RecentFilesMenu`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `open` | `boolean` | 是 | 是否显示列表与遮罩 |
| `entries` | `RecentFileEntry[]` | 是 | 已清洗的最近文件 |
| `onToggle` | `()` | 是 | 切换菜单 |
| `onClose` | `()` | 是 | 遮罩或选择后关闭 |
| `onOpenRecent` | `(path: string)` | 是 | 报告用户选择 |

### `TemplateMenu`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `open` | `boolean` | 是 | 是否显示列表与遮罩 |
| `templates` | `BuiltInTemplateSummary[]` | 是 | 模板元数据 |
| `onToggle` / `onClose` | `()` | 是 | 切换或关闭菜单 |
| `onSelectTemplate` | `(id: BuiltInTemplateId)` | 是 | 报告用户选择 |

### `MindMapCanvas`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `layout` | `MindMapLayout` | 是 | 已计算的可见节点、边和画布尺寸 |
| `viewport` | `Viewport` | 是 | 当前普通或截图临时视口 |
| `selectedId` / `editingNodeId` | `string \| null` | 是 | 节点选择与编辑状态 |
| `editingText` | `string` | 是 | 当前输入框文本 |
| `dropPreview` | `DropPreview \| null` | 是 | 当前拖放目标和位置 |
| `draggingNodeId` | `string \| null` | 是 | 当前拖拽源节点 |
| `ctrlPressed` / `panning` | `boolean` | 是 | 画布平移视觉状态 |
| `screenshotMode` | `boolean` | 是 | 只读截图展示状态 |
| `screenshotExitVisible` | `boolean` | 是 | 截图退出入口可见性 |

事件按职责分组传入：画布点击/指针/滚轮/缩放，节点点击/双击编辑/指针拖拽，编辑文本变更/提交/取消，快速创建，折叠切换，以及截图退出入口事件。事件处理和文档更新仍由 `App` 编排。

### `MindMapNodeView`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `layoutNode` | `LayoutNode` | 是 | 节点数据、坐标、尺寸和隐藏数量 |
| `selected` / `editing` | `boolean` | 是 | 节点显示状态 |
| `editingText` | `string` | 是 | 编辑输入值 |
| `previewPosition` | `DropPosition \| null` | 是 | 拖放落点状态 |
| `draggingSource` / `draggingActive` | `boolean` | 是 | 源节点与全局拖拽状态 |
| `screenshotMode` | `boolean` | 是 | 是否隐藏编辑控件 |

事件包括节点点击、开始编辑、指针拖拽、编辑文本变更/提交/取消，以及添加子节点和前后同级节点。

### `NotesPanel`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `node` | `MindMapNode` | 是 | 当前选中节点 |
| `width` | `number` | 是 | 当前侧栏宽度 |
| `onNoteChange` | `(note: string)` | 是 | 更新备注 |
| `onCollapse` | `()` | 是 | 收起侧栏 |
| `onResizePointerDown` | `(event)` | 是 | 启动侧栏宽度调整 |

### `UnsavedChangesDialog`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `open` | `boolean` | 是 | 是否显示对话框 |
| `onDecision` | `(decision: 'save' \| 'discard' \| 'cancel')` | 是 | 返回用户决策 |

### `StatusBar`

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `status` | `string` | 是 | 最近操作提示 |
| `dirty` | `boolean` | 是 | 是否存在未保存更改 |

## 纯逻辑模块契约

### `filePaths.ts`

| 导出 | 签名 | 说明 |
|---|---|---|
| `defaultMindMapFileName` | `string` | 默认 JSON 保存文件名 |
| `defaultMarkdownOutlineFileName` | `string` | 无源路径时的默认 Markdown 文件名 |
| `toMarkdownExportPath` | `(sourcePath: string \| null) => string` | 保留目录和文件基名并改为 `.md` |

### `fileErrorMessages.ts`

| 导出 | 签名 | 说明 |
|---|---|---|
| `toOpenUserMessage` | `(error: unknown) => string` | 打开场景提示 |
| `toSaveUserMessage` | `(error: unknown) => string` | 保存场景提示 |
| `toExportUserMessage` | `(error: unknown) => string` | Markdown 导出场景提示 |
| `toTemplateUserMessage` | `(error: unknown) => string` | 模板创建场景提示 |
| `toUserMessage` | `(error: unknown) => string` | 通用兜底提示 |

### 文档校验

`validateMindMapDocument(value)` 继续返回 `MindMapDocument` 或抛出 `MindMapDocumentError`。重复 ID、非法 `viewport`、非法节点字段和非法 `children` 均归类为 `INVALID_DOCUMENT`。

## 外部 API 消费

本阶段不新增网络或后端 API。`fileStorage.ts` 继续消费现有 Tauri dialog/fs 插件：

- `open(...)`：选择 JSON 文件。
- `save(...)`：选择 JSON 或 Markdown 目标路径。
- `readTextFile(path)`：读取导图 JSON。
- `writeTextFile(path, content)`：写入 JSON 或 Markdown。

Tauri 调用失败转换为现有 `MindMapDocumentError`，再由纯提示模块按操作场景生成用户文案。

## 用户交互流

### 打开文件

1. 用户点击打开或最近文件。
2. `App` 发起文件服务调用。
3. 文件服务读取并调用文档解析与校验。
4. 成功：替换当前文档并更新现有文件状态。
5. 取消：保持所有状态不变。
6. 失败：纯提示模块生成打开场景文案，当前导图不被替换。

### 保存与导出

1. 用户点击保存、另存为或导出 Markdown。
2. 文件服务通过纯路径模块提供默认目标名称。
3. 用户取消时不修改状态。
4. 写入成功时按现有规则更新文件状态或仅更新导出提示。
5. 失败时显示场景化提示并保留未保存安全语义。

### 节点与画布交互

1. `MindMapCanvas` 和 `MindMapNodeView` 报告语义化事件。
2. `App` 运行现有选择、编辑、拖拽、平移或缩放处理。
3. 文档更新继续经过历史与 dirty 状态入口。
4. 新 props 向下传回组件，保持单向数据流。

## Notes

- 本阶段没有新的加载、空数据或错误页面；状态表描述的是既有桌面交互的保持契约。
- 组件拆分不得改变事件传播顺序和现有 CSS 选择器可匹配的结构。
- 纯逻辑模块不得导入 React、`window` 或 Tauri 包。
