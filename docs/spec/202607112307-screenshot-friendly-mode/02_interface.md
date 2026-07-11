# 截图友好模式组件契约

## 页面/组件概览

- 路由：无独立路由，属于主应用 `App` 的运行期显示模式。
- 用途：把当前导图临时切换为适合系统截图工具捕获的干净画面。
- 关键交互：进入截图模式、缩放和平移构图、自动隐藏 / 唤回退出提示、按钮或 `Esc` 退出。

## 组件树

```text
App
├── Toolbar（screenshotMode=false）
│   └── ScreenshotModeButton (onEnter)
├── Workspace
│   ├── MindMapCanvas (screenshotMode, onPointerActivity)
│   │   ├── CanvasHelp（普通模式）
│   │   ├── ZoomControls（普通模式）
│   │   ├── MapContent
│   │   │   ├── Edges
│   │   │   ├── MindMapNodes
│   │   │   └── CollapseButtons（普通模式）
│   │   └── ScreenshotModeExit（截图模式）
│   └── NotesPanel（普通模式且 noteOpen=true）
└── Statusbar（普通模式）
```

## UI 状态表

本功能不涉及异步请求。

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| 普通编辑 | `screenshotMode === false` | 保持现有工具栏、状态栏、帮助、缩放、节点操作和备注侧栏行为 |
| 截图提示可见 | 刚进入模式、鼠标活动、按钮悬停或聚焦 | 只读导图画面右上角显示“退出 · Esc”胶囊 |
| 截图提示淡出 | 截图模式持续约 2 秒且没有新的指针活动 | 胶囊透明并不再拦截指针，导图画面保持不变 |
| 截图构图 | 截图模式中滚轮缩放或 `Ctrl + 拖拽` | 临时构图视口按现有规则变化，文档视口、节点内容与结构不变 |
| 截图只读 | 截图模式中点击、双击、拖拽节点或使用编辑快捷键 | 不选择、不编辑、不创建、不删除、不折叠、不重排节点 |
| 未保存文档 | `dirty === true` 时进入截图模式 | 正常进入，不出现确认框，不改变未保存标记 |
| 减少动态效果 | 系统匹配 `prefers-reduced-motion: reduce` | 退出提示无 opacity 过渡，但仍按计时规则切换可见性 |

## 组件 API

### 组件：ScreenshotModeExit

| Prop | 类型 | 必填 | 默认值 | 说明 |
|---|---|---|---|---|
| `visible` | `boolean` | 是 | `true` | 控制退出胶囊是否可见并接收指针 |
| `onExit` | `() => void` | 是 | 无 | 点击后退出截图模式 |
| `onKeepVisible` | `() => void` | 是 | 无 | 悬停或聚焦时请求保持可见 |
| `onResumeAutoHide` | `() => void` | 是 | 无 | 离开或失焦后重新启动自动隐藏计时 |

| Event | 参数 | 触发时机 |
|---|---|---|
| `onExit` | `()` | 用户点击“退出 · Esc” |
| `onKeepVisible` | `()` | 指针进入按钮或按钮获得焦点 |
| `onResumeAutoHide` | `()` | 指针离开按钮或按钮失去焦点 |

### 容器状态：App

| State / Ref | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `screenshotMode` | `boolean` | `false` | 当前是否处于截图模式 |
| `screenshotViewport` | `Viewport \| null` | `null` | 从文档视口复制的临时构图视口，退出时丢弃 |
| `screenshotExitVisible` | `boolean` | `false` | 退出提示是否可见 |
| `screenshotExitTimerRef` | `number \| null` | `null` | 自动隐藏定时器引用 |

## API 消费

本功能不新增后端接口、Tauri 命令、文件 API 或持久化字段。

## 用户交互流

### 交互：进入截图模式

1. 用户点击工具栏“截图模式”。
2. 当前输入框按现有失焦规则提交，最近文件和模板菜单关闭。
3. 当前文档视口复制到 `screenshotViewport`，`screenshotMode` 设置为 `true`，退出提示设置为可见并启动自动隐藏计时。
4. 普通编辑 UI 与节点编辑控件隐藏，备注侧栏不渲染。
5. 节点、连线、折叠结果与当前视口保持不变。

### 交互：截图构图

1. 用户滚动滚轮，沿用现有指针锚点缩放逻辑。
2. 用户按住 `Ctrl` 拖拽画布，沿用现有画布平移逻辑。
3. 变化只写入 `screenshotViewport`，不进入撤销历史，也不标记未保存。
4. 用户对节点执行点击、双击或拖拽时，节点层不触发编辑行为。

### 交互：退出提示自动隐藏与唤回

1. 进入模式或画布收到指针移动时，退出提示变为可见。
2. 应用清理旧定时器并启动约 2 秒的新定时器。
3. 到期后退出提示变为不可见且不拦截指针。
4. 指针悬停或键盘焦点停留在按钮上时暂停自动隐藏。
5. 指针离开或按钮失焦后重新启动计时。

### 交互：退出截图模式

1. 用户点击退出提示，或按下 `Esc`。
2. 应用先清理退出提示定时器并丢弃 `screenshotViewport`，再将 `screenshotMode` 设为 `false`。
3. 普通工具栏、状态栏与其他编辑 UI 恢复。
4. 进入前保留的选中节点、备注侧栏开关和文档视口继续生效。

## Notes

- 截图模式是 UI 状态，不进入文档历史或序列化。
- `Esc` 在截图模式下优先用于退出，不继续触发节点编辑取消等普通模式逻辑。
- 截图模式不改变折叠状态，只隐藏折叠按钮和隐藏数量控件。
- 退出提示的可见性是临时 UI 状态，不需要持久化。
- 截图构图视口与 `MindMapDocument.viewport` 隔离，退出后不保留模式内的缩放和平移。
