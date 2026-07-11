# 截图友好模式实施细节

## 目标复述

在现有主应用中增加纯运行期截图模式，让用户隐藏所有编辑性界面后使用系统截图工具获取干净导图。截图模式复用当前节点、连线、折叠结果和视口，只保留缩放与画布平移。实现不新增依赖，不改变 JSON 文件结构、历史记录、未保存状态或文件流程。

## 变更范围

### 涉及文件

- `src/App.tsx` — 新增截图模式状态、进入 / 退出流程、快捷键保护、事件只读保护和条件渲染。
- `src/components/ScreenshotModeExit.tsx` — 封装自动淡出的退出胶囊及其无障碍文本。
- `src/styles/app.css` — 新增截图模式布局、干净画布、控件隐藏、退出胶囊与减少动态效果样式。
- `docs/spec/202607112307-screenshot-friendly-mode/*` — 本规格三件套。
- `docs/superpowers/specs/2026-07-11-screenshot-friendly-mode-design.md` — 已确认设计记录。
- `docs/decisions/AI_CHANGELOG.md` — 记录功能决策、实现范围和验证结果。

### 路由变更

- 不新增或修改路由。

## 状态设计

```text
App
├── state: screenshotMode: boolean
├── state: screenshotViewport: Viewport | null
├── state: screenshotExitVisible: boolean
├── ref: screenshotExitTimerRef
├── enterScreenshotMode()
├── exitScreenshotMode()
├── showScreenshotExitTemporarily()
├── stopScreenshotExitAutoHide()
├── Toolbar
│   └── ScreenshotModeButton → enterScreenshotMode
└── Workspace
    └── MindMapCanvas
        ├── MapContent（复用现有 layout + viewport）
        └── ScreenshotModeExit
            ├── visible ← screenshotExitVisible
            ├── onExit → exitScreenshotMode
            ├── onKeepVisible → stopScreenshotExitAutoHide
            └── onResumeAutoHide → showScreenshotExitTemporarily
```

- `screenshotMode` 和退出提示状态只属于 `App` 运行期 UI。
- `screenshotExitTimerRef` 不参与渲染，组件卸载和退出模式时必须清理。
- 不复制完整 `MindMapDocument`；只从 `mindMap.viewport` 创建 `screenshotViewport`，截图构图变化不写回文档。
- `selectedId`、`noteOpen` 和 `notePanelWidth` 保持原值，只在截图模式中不展示对应视觉状态。

## 核心流程（伪代码）

### 流程1：进入截图模式

```text
enterScreenshotMode():
  commitEditing() if an editor is active
  clear drag/drop transient state
  setRecentFilesOpen(false)
  setTemplatesOpen(false)
  setScreenshotViewport({ ...mindMap.viewport })
  setScreenshotMode(true)
  showScreenshotExitTemporarily()
```

### 流程2：退出提示计时

```text
showScreenshotExitTemporarily():
  clear existing timer
  setScreenshotExitVisible(true)
  timer = window.setTimeout(
    () => setScreenshotExitVisible(false),
    approximately 2000ms
  )

stopScreenshotExitAutoHide():
  clear existing timer
  setScreenshotExitVisible(true)

cleanup():
  clear existing timer
```

### 流程3：只读事件保护

```text
global keydown:
  if screenshotMode:
    if key == Escape: exitScreenshotMode()
    return
  continue existing shortcuts

node click / double click / pointer down:
  if screenshotMode: return
  continue existing node behavior

canvas wheel:
  if screenshotMode: update screenshotViewport only
  else: continue existing document viewport behavior

canvas pointer handlers:
  allow existing Ctrl + drag panning
  if screenshotMode: update screenshotViewport only
  else: continue existing document viewport behavior
  ignore node drag/drop paths while screenshotMode
```

### 流程4：渲染

```text
AppShell class includes screenshot-mode when active

if not screenshotMode:
  render Toolbar
  render CanvasHelp and ZoomControls
  render quick-create and collapse buttons
  render NotesPanel according to noteOpen
  render Statusbar

always:
  render nodes and edges

if screenshotMode:
  render ScreenshotModeExit
  suppress selected class and note indicator
```

## 关键校验与边界

- 模式切换不得调用 `updateDocument`，避免改变历史与未保存状态。
- 截图模式内的缩放和平移必须写入 `screenshotViewport`，不得写入 `MindMapDocument.viewport`。
- 进入截图模式前结束编辑与拖拽瞬态，避免隐藏输入框或拖拽源后遗留全局状态。
- 截图模式的快捷键守卫必须位于普通编辑快捷键之前。
- 退出提示隐藏时设置 `pointer-events: none`，避免透明元素遮挡画布。
- 定时器在重新计时、退出模式和组件卸载时清理。
- 截图模式隐藏备注侧栏时，`noteOpen` 保持原值；退出后按原状态恢复。
- 不因工作区列数变化自动修改 `viewport`。
- 退出截图模式时将 `screenshotViewport` 置空，恢复原文档视口。
- 减少动态效果偏好只移除过渡，不改变功能时序。

## 分步执行计划

- Step1：新增 `ScreenshotModeExit` 组件，定义可见性、退出和计时控制契约。
- Step2：在 `App.tsx` 增加截图模式状态、定时器与进入 / 退出处理。
- Step3：为全局键盘、节点和拖拽事件增加截图模式只读保护，同时保留滚轮缩放与 `Ctrl + 拖拽` 平移。
- Step4：调整 JSX 条件渲染，隐藏普通模式 UI、选中高亮和备注提示点。
- Step5：在 `app.css` 增加截图模式纸面、布局、投影、退出胶囊和减少动态效果样式。
- Step6：更新 `AI_CHANGELOG.md`，记录实现决策和验证结果。
- Step7：运行 `npm test`、`npm run build`，再完成真实项目计划或会议纪要截图冒烟验证。

## 回滚与兼容

- 回滚策略：删除截图状态、退出组件、工具栏入口和截图模式 CSS，普通编辑功能无需数据迁移即可恢复。
- 兼容策略：不改变 `MindMapDocument` 和 `version: 1` 文件结构，旧文件与本功能生成的保存文件完全兼容。
