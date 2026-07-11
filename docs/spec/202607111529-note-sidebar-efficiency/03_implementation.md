# 备注侧栏效率实施细节

## 目标复述

为现有备注侧栏增加更直接的使用效率能力：侧栏可从面板内部折叠，也可通过左侧手柄拖拽调整宽度。实现保持在 `App.tsx` 和 `app.css` 内，不新增依赖，不改变导图 JSON 文件格式。备注文本编辑继续沿用现有树操作、历史记录、未保存状态和保存流程。

## 变更范围

### 涉及文件

- `src/App.tsx` — 新增备注侧栏宽度状态、拖拽状态引用、拖拽事件处理、侧栏内折叠按钮和动态宽度样式。
- `src/styles/app.css` — 新增拖拽手柄、侧栏标题布局、折叠按钮样式和拖拽时的选择控制。
- `docs/spec/202607111529-note-sidebar-efficiency/*` — 本规格三件套。
- `docs/decisions/AI_CHANGELOG.md` — 记录本次交互决策和验证结果。

### 路由变更

- 不新增或修改路由。

## 状态设计

```
App
├── state: selectedId: string | null
├── state: noteOpen: boolean
├── state: notePanelWidth: number
├── ref: noteResizeRef
│   ├── startX: number
│   └── startWidth: number
├── selectedNode: MindMapNode | null
└── NotesPanel
    ├── style.width = notePanelWidth
    ├── ResizeHandle → handleNoteResizePointerDown
    ├── CollapseButton → setNoteOpen(false)
    └── textarea → handleNoteChange
```

- `selectedId` 允许为空，表示当前没有选中节点。
- `noteOpen` 沿用现有运行期状态，但 `selectedId === null` 时必须为隐藏态。
- `notePanelWidth` 新增，默认 `320`，不设置产品级范围限制，仅防止出现负宽度。
- `noteResizeRef` 只在拖拽过程中记录起始状态，不参与渲染。
- 侧栏状态不写入 `MindMapDocument`，也不进入历史记录。

## 核心流程（伪代码）

### 流程1：折叠 / 展开备注侧栏

```
1) 工具栏按钮点击：
   if selectedNode exists:
     setNoteOpen(open => !open)

2) 侧栏内折叠按钮点击：
   setNoteOpen(false)

3) noteOpen=false：
   NotesPanel 不渲染
   Workspace 中 MindmapCanvas 自动占用剩余空间
```

### 流程1B：点击空白处取消选中

```
1) 用户点击画布空白区域
2) setSelectedId(null)
3) setNoteOpen(false)
4) 下一次节点点击只恢复选中，不自动打开备注侧栏
```

### 流程2：拖拽调整侧栏宽度

```
handleNoteResizePointerDown(event):
  stopPropagation()
  preventDefault()
  noteResizeRef.current = {
    startX: event.clientX,
    startWidth: notePanelWidth
  }
  window.addEventListener("pointermove", handleNoteResizePointerMove)
  window.addEventListener("pointerup", stopNoteResize)
  window.addEventListener("pointercancel", stopNoteResize)

handleNoteResizePointerMove(event):
  if no active resize session: return
  deltaX = event.clientX - startX
  nextWidth = max(0, startWidth - deltaX)
  setNotePanelWidth(nextWidth)

stopNoteResize():
  noteResizeRef.current = null
  remove window listeners
```

### 流程3：编辑备注

```
textarea.onChange:
  handleNoteChange(event.target.value)
  updateDocument(updateNodeNote(mindMap, selectedNode.id, note))
```

## 关键校验与边界

- 不设置产品级最小值或最大值，只避免出现负宽度。
- 无选中状态下，节点级键盘操作、复制 / 剪切 / 粘贴目标和备注显示入口都不能隐式退回到根节点。
- 拖拽手柄阻止事件冒泡，避免启动画布平移或节点拖拽。
- 组件卸载时清理拖拽监听，避免悬挂全局事件。
- 侧栏折叠后不渲染 textarea，输入焦点自然释放。

## 分步执行计划

- Step1：在 `App.tsx` 增加备注侧栏宽度常量、state、ref 和拖拽处理函数。
- Step2：调整备注侧栏 JSX，添加拖拽手柄、侧栏内折叠按钮和动态宽度 style。
- Step3：更新 `app.css`，补充拖拽手柄、标题布局和折叠按钮样式。
- Step4：补充空白点击取消选中、无选中态下备注入口禁用和节点级快捷键保护。
- Step5：更新 `AI_CHANGELOG.md` 记录决策和验证。
- Step6：运行 `npm test` 和 `npm run build` 验证。

## 回滚与兼容

- 回滚策略：删除新增的宽度 state、拖拽事件处理和侧栏内按钮，恢复固定备注侧栏。
- 兼容策略：不改变导图文档结构，旧文件可直接打开，保存结果仍是 `version: 1`。
