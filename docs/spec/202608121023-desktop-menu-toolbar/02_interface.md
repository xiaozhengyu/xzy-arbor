# 桌面菜单栏工具栏组件与交互契约

## 页面/组件概览

- 路由：无；现有 Tauri 单窗口主界面。
- 用途：重构顶部工具栏，让低频操作进入菜单，高频操作保留为图标。
- 关键交互：菜单打开/关闭、菜单互斥、文件菜单子列表、帮助使用提示、高频图标操作、现有文件/编辑/视图流程。

## 组件树

```text
App
├── Toolbar
│   ├── MenuBar（Toolbar 内部区域）
│   │   ├── File menu
│   │   │   ├── Recent files list
│   │   │   └── Template list
│   │   ├── Edit menu
│   │   ├── View menu
│   │   └── Help menu
│   └── ToolbarActions（Toolbar 内部区域）
│       ├── Undo icon button
│       ├── Redo icon button
│       ├── Expand all icon button
│       ├── Collapse all icon button
│       └── Save icon button
├── Workspace
│   ├── MindMapCanvas
│   └── NotesPanel
├── StatusBar
└── UnsavedChangesDialog
```

## UI 状态表

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| Normal | 不在截图模式 | 显示菜单栏、标题区、高频图标 |
| Menu Open | `openMenu` 非空 | 显示对应菜单和透明遮罩 |
| File Submenu Recent | `fileSection === 'recent'` | 文件菜单显示最近文件列表 |
| File Submenu Template | `fileSection === 'template'` | 文件菜单显示模板与示例列表 |
| Disabled Undo | `canUndo === false` | 撤销图标禁用 |
| Disabled Redo | `canRedo === false` | 重做图标禁用 |
| No Selection | `hasSelectedNode === false` | 视图菜单中备注入口禁用 |
| Screenshot | `screenshotMode === true` | 不显示 Toolbar |

## Toolbar 组件 API

### Props

| Prop | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 当前文件显示标题 |
| `canUndo` / `canRedo` | `boolean` | 是 | 撤销、重做可用性 |
| `hasSelectedNode` | `boolean` | 是 | 备注菜单项可用性 |
| `noteOpen` | `boolean` | 是 | 备注菜单项文案依据 |
| `recentFiles` | `RecentFileEntry[]` | 是 | 最近文件列表 |
| `templates` | `BuiltInTemplateSummary[]` | 是 | 模板与示例列表 |

### Events

| Event | 参数 | 触发时机 |
|---|---|---|
| `onUndo` / `onRedo` | `()` | 点击撤销/重做图标或编辑菜单项 |
| `onExpandAll` / `onCollapseAll` | `()` | 点击展开/折叠图标或编辑菜单项 |
| `onNew` / `onOpen` | `()` | 点击文件菜单新建/打开 |
| `onOpenRecent` | `(path: string)` | 选择最近文件 |
| `onSelectTemplate` | `(id: BuiltInTemplateId)` | 选择模板或示例 |
| `onSave` / `onSaveAs` | `()` | 点击保存图标或文件菜单保存/另存为 |
| `onExportMarkdown` | `()` | 点击文件菜单导出 Markdown |
| `onEnterScreenshotMode` | `()` | 点击视图菜单截图模式 |
| `onToggleNotes` | `()` | 点击视图菜单显示/隐藏备注 |
| `onExit` | `()` | 点击文件菜单退出 |

`Toolbar` 内部持有 `openMenu` 和 `fileSection` 两个展示状态；菜单互斥和选择后关闭由 `Toolbar` 负责。

## 菜单结构

### 文件

```text
新建
打开
最近文件 -> 子列表
模板 -> 子列表
---
保存
另存为
导出 Markdown
---
退出
```

### 编辑

```text
撤销
重做
---
展开全部
折叠全部
```

### 视图

```text
显示备注 / 隐藏备注
截图模式
```

### 帮助

```text
使用提示
- Enter 新建同级节点
- Tab 新建子节点
- Delete 删除选中节点
- Ctrl + 拖拽 平移画布
- 滚轮 缩放
- 悬停节点 快速创建
- 拖拽节点 调整结构
- Ctrl+C / Ctrl+X / Ctrl+V 复制、剪切、粘贴
- Ctrl+S 保存
- Ctrl+Z / Ctrl+Y 撤销、重做
```

## 高频图标

| 操作 | 图标 | 说明 |
|---|---|---|
| 撤销 | `Undo2` | `disabled={!canUndo}` |
| 重做 | `Redo2` | `disabled={!canRedo}` |
| 展开全部 | `UnfoldVertical` | 始终可用 |
| 折叠全部 | `FoldVertical` | 始终可用 |
| 保存 | `Save` | 始终可用，带主按钮视觉 |

所有图标按钮必须有 `aria-label` 和 `title`。
