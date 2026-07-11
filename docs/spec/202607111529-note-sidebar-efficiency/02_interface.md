# 备注侧栏效率组件契约

## 页面/组件概览

- 路由：无独立路由，属于主应用 `App` 的工作区布局。
- 用途：为当前选中节点提供纯文本备注编辑，并允许用户临时调整备注区域占用空间。
- 关键交互：显示 / 隐藏备注侧栏、侧栏内折叠、拖拽调整宽度、编辑当前选中节点备注、点击画布空白处取消选中。

## 组件树

```
App
├── Toolbar
│   └── Note toggle button (noteOpen, setNoteOpen)
└── Workspace
    ├── MindmapCanvas
    └── NotesPanel (visible when noteOpen)
        ├── ResizeHandle (onPointerDown)
        ├── PanelHeading
        │   ├── title: 备注
        │   ├── selected node text
        │   └── collapse button
        └── textarea (selectedNode.note, handleNoteChange)
```

## UI 状态表

本功能不涉及异步请求。

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| 展开 | `noteOpen === true` | 右侧显示备注侧栏、标题、当前节点名、折叠按钮、拖拽手柄和文本域 |
| 折叠 | `noteOpen === false` | 备注侧栏不渲染，画布占用工作区剩余空间，工具栏按钮显示“显示备注” |
| 无选中 | `selectedNode === null` | 节点高亮消失，备注侧栏强制隐藏，工具栏“显示备注”按钮禁用 |
| 拖拽调整中 | 用户按下侧栏左侧拖拽手柄并移动指针 | 侧栏宽度跟随指针变化，不设置产品级范围限制 |
| 无备注内容 | 当前选中节点 `note === ""` | 文本域为空，显示纯文本备注占位提示 |
| 有备注内容 | 当前选中节点 `note !== ""` | 文本域显示备注，节点上的绿色备注提示点继续显示 |
| 长节点标题 | 当前节点文本超过侧栏标题可用宽度 | 标题区域单行省略，不撑破布局 |

## 组件 API

### 组件：NotesPanel（在 `App.tsx` 内联实现）

| Prop / State | 类型 | 必填 | 默认值 | 说明 |
|---|---|---|---|---|
| `noteOpen` | `boolean` | 是 | `true` | 控制备注侧栏是否渲染 |
| `notePanelWidth` | `number` | 是 | `320` | 备注侧栏当前宽度，单位 px |
| `selectedNode` | `MindMapNode \| null` | 是 | 根节点或空 | 当前编辑备注的节点；无选中时为 `null` |

| Event | 参数 | 触发时机 |
|---|---|---|
| `setNoteOpen` | `(open: boolean) => void` | 工具栏或侧栏内折叠按钮点击 |
| `handleNoteResizePointerDown` | `(event: React.PointerEvent<HTMLDivElement>) => void` | 用户按下拖拽手柄 |
| `handleNoteChange` | `(note: string) => void` | 用户编辑备注文本 |
| `handleCanvasClick` | `(event: React.MouseEvent<HTMLElement>) => void` | 用户点击画布空白处 |

## API 消费

本功能不新增后端、Tauri 命令或文件 API。

## 用户交互流

### 交互：侧栏内折叠

1. 用户点击备注侧栏标题区的折叠按钮。
2. `noteOpen` 设置为 `false`。
3. 备注侧栏不再渲染，画布占用更多工作区宽度。
4. 当前导图文档、历史记录和未保存状态不变。

### 交互：工具栏展开

1. 用户点击工具栏“显示备注”按钮。
2. `noteOpen` 设置为 `true`。
3. 备注侧栏以当前运行期宽度重新显示。
4. 文本域显示当前选中节点备注。

### 交互：拖拽调整宽度

1. 用户在备注侧栏左侧拖拽手柄按下鼠标。
2. 应用记录起始指针位置和起始侧栏宽度。
3. 用户横向移动指针时，根据 `startWidth - deltaX` 计算新宽度。
4. 新宽度经过非负值保护后写入 `notePanelWidth`。
5. 用户松开指针或取消指针时，结束拖拽监听。

### 交互：点击空白处取消选中

1. 用户点击画布空白区域，而不是节点、缩放按钮或其他控件。
2. 应用把 `selectedId` 置为空。
3. 应用同时把 `noteOpen` 置为 `false`。
4. 节点高亮消失，备注侧栏隐藏。
5. 重新点击任意节点后恢复选中状态，但备注侧栏不会自动重新展开。

### 交互：编辑备注

1. 用户选中节点。
2. 备注侧栏文本域显示该节点 `note`。
3. 用户输入备注文本。
4. `handleNoteChange` 调用现有 `updateNodeNote`，进入历史记录并标记未保存。

## Notes

- 侧栏折叠和宽度调整是 UI 状态，不进入撤销 / 重做历史。
- 空白点击取消选中和自动隐藏备注侧栏也是 UI 状态，不进入撤销 / 重做历史。
- 本轮继续保持纯文本备注，不改变 JSON 文档格式。
