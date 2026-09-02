# 桌面菜单栏工具栏实施细节

## 目标复述

把顶部平铺工具栏改为“菜单 + 文档标题 + 高频图标”的桌面式结构。低频操作进入 `文件`、`编辑`、`视图` 菜单；`帮助` 菜单承载使用提示；撤销、重做、展开全部、折叠全部、保存保留为右侧图标按钮，并使用 `lucide-react` 开源图标。

## 变更范围

### 新增文件

- `src/components/MenuBar.tsx` — 应用菜单与文件子列表。

### 修改文件

- `package.json` / `package-lock.json` — 新增 `lucide-react`。
- `src/components/Toolbar.tsx` — 使用 `MenuBar` 和高频图标按钮。
- `src/App.tsx` — 新增退出动作并传给 `Toolbar`。
- `src/components/MindMapCanvas.tsx` — 移除画布左上角常驻快捷键提示。
- `src/styles/app.css` — 新增菜单栏、下拉菜单、文件子列表和图标按钮样式。
- `docs/decisions/AI_CHANGELOG.md` — 记录实现与验证。

### 删除文件

- `src/components/RecentFilesMenu.tsx`
- `src/components/TemplateMenu.tsx`

最近文件和模板列表的展示逻辑迁入 `MenuBar`，文件读取、最近文件持久化和模板数据流不变。

### 路由与数据格式

- 不新增或修改路由。
- 不修改 `MindMapDocument` 版本和持久化字段。
- 无 SQL / database 变更。

## 状态设计

```text
Toolbar
├── openMenu: 'file' | 'edit' | 'view' | 'help' | null
├── fileSection: 'root' | 'recent' | 'template'
├── MenuBar
└── ToolbarActions（图标按钮）
```

`App` 继续持有文档、历史、文件、选中节点和跨区域状态。`Toolbar` / `MenuBar` 只持有菜单开关与文件子菜单这种短生命周期展示状态。

## 核心实现步骤

### Step 1：安装图标依赖

```bash
npm install lucide-react
```

确认依赖版本通过 `npm audit`。

### Step 2：新增 MenuBar

`MenuBar` 渲染 `文件`、`编辑`、`视图`、`帮助` 四个菜单按钮，并持有 `openMenu` 与 `fileSection`。

文件菜单根页面包含：

- 新建
- 打开
- 最近文件（进入子列表）
- 模板（进入子列表）
- 保存
- 另存为
- 导出 Markdown
- 退出

最近文件子列表复用现有空状态与条目样式；模板子列表复用现有类型标签、标题和描述样式。点击菜单外部遮罩、选择菜单项或再次点击当前菜单时关闭菜单。

帮助菜单使用静态使用提示列表，不触发文件或文档操作。

### Step 3：更新 Toolbar

`Toolbar` 保留标题区和右侧动作区：

- 标题区显示当前文件名与未保存状态。
- 右侧只保留 5 个图标按钮。
- 图标使用 `Undo2`、`Redo2`、`UnfoldVertical`、`FoldVertical`、`Save`。
- 图标按钮带 `title`、`aria-label`，并按 `canUndo` / `canRedo` 设置禁用态。

### Step 4：更新 App 退出入口

新增 `handleExit`：

```ts
function handleExit() {
  requestDocumentAction({ type: 'close' });
}
```

将 `onExit={handleExit}` 传给 `Toolbar`。退出仍复用未保存确认流程。

### Step 5：更新样式

`.toolbar` 改为三区网格布局：菜单、标题、图标动作。菜单下拉和文件子列表复用现有浮层风格，图标按钮使用弱背景色，保存图标使用主按钮色。

同时移除 `.canvas-help` 样式，新增帮助菜单提示列表样式。

### Step 6：移除画布提示

`MindMapCanvas` 不再渲染画布左上角 `canvas-help`，`App` 的画布点击例外判断同步移除该选择器。

### Step 7：移除旧组件

删除 `RecentFilesMenu.tsx` 和 `TemplateMenu.tsx`，确认没有其他文件引用它们。

## 关键边界

- 打开任一菜单时关闭另一个菜单，并将文件子列表重置为根页面。
- 点击遮罩、选择菜单项或按菜单打开逻辑后关闭菜单。
- 最近文件为空时继续显示“还没有最近文件”。
- 无选中节点时，`视图` 菜单中备注入口禁用。
- 截图模式不渲染 `Toolbar`，本功能不改变截图模式隐藏规则。
- 帮助菜单只读展示，不接收任何业务回调。
- 菜单和图标事件只报告动作，不修改文档逻辑。

## 验证计划

1. 运行 `npm test`。
2. 运行 `npm run build`。
3. 运行 `npm audit`。
4. 手动验证菜单互斥、文件子列表、帮助使用提示、5 个图标 tooltip、禁用态、退出确认和窄窗口单行布局。
5. 确认画布左上角不再显示快捷键提示。
