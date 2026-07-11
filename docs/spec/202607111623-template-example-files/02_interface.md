# 模板与示例文件组件契约

## 页面/组件概览

- 路由：无独立路由，属于主应用 `App` 的工具栏文档操作区。
- 用途：让用户基于内置模板或示例导图快速创建新的导图文档。
- 关键交互：打开模板菜单、选择模板 / 示例、处理未保存确认、创建新文档、显示状态反馈。

## 组件树

```text
App
└── Toolbar
    ├── New button
    ├── Open button
    ├── Recent files menu
    ├── Template menu
    │   ├── Template menu button
    │   ├── Backdrop close button
    │   └── Template panel
    │       ├── Template item: 项目计划
    │       ├── Template item: 会议记录
    │       ├── Template item: 读书笔记
    │       ├── Template item: 问题拆解
    │       └── Example item: XZY Arbor 功能示例
    ├── Save button
    ├── Save As button
    └── Export Markdown button
```

## UI 状态表

| 状态 | 触发条件 | UI 表现 |
|---|---|---|
| 默认 | 应用正常打开 | 工具栏显示“模板”按钮，模板面板关闭 |
| 模板面板打开 | 用户点击“模板” | 显示包含模板和示例的轻量下拉面板，点击面板外可关闭 |
| 模板面板为空 | 模板清单异常为空 | 显示“暂无模板”，不提供选择项；首版正常情况下不应出现 |
| 选择模板且无未保存更改 | 用户点击模板项，`dirty=false` | 立即创建新导图，关闭模板面板，状态栏提示已从模板创建 |
| 选择模板且有未保存更改 | 用户点击模板项，`dirty=true` | 关闭或保留模板面板均可，但必须弹出现有未保存确认对话框 |
| 未保存确认：保存 | 用户在确认弹窗点击“保存”且保存成功 | 保存当前导图后继续基于模板创建新导图 |
| 未保存确认：放弃更改 | 用户点击“放弃更改” | 不保存当前导图，继续基于模板创建新导图 |
| 未保存确认：取消 | 用户点击“取消” | 不创建模板导图，当前导图保持不变 |
| 创建成功 | 模板文档生成并写入历史现态 | 状态栏显示“已从模板创建导图”或“已打开示例导图” |
| 创建失败 | 模板数据不合法或生成异常 | 状态栏显示模板创建失败，当前导图保持不变 |

## 组件 API

### `App.tsx`

| State / Ref | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `templatesOpen` | `boolean` | `false` | 控制模板下拉面板显示状态 |
| `pendingAction` | `PendingDocumentAction \| null` | `null` | 复用现有未保存确认动作队列，新增模板动作类型 |
| `history.present` | `MindMapDocument` | 当前导图 | 当前内存中的导图 |
| `dirty` | `boolean` | `false` | 当前导图是否有未保存更改 |
| `filePath` | `string \| null` | `null` | 模板创建后必须重置为 `null` |

| Event | 参数 | 触发时机 |
|---|---|---|
| `handleTemplateMenuToggle` | `() => void` | 用户点击“模板”按钮 |
| `handleCreateFromTemplate` | `(templateId: BuiltInTemplateId) => void` | 用户选择模板或示例 |
| `requestDocumentAction` | `PendingDocumentAction` | 模板选择需要进入新文档动作流程 |
| `runDocumentAction` | `PendingDocumentAction` | 未保存确认完成后实际创建模板导图 |

### `src/lib/templateDocuments.ts`

| Export | 类型 | 说明 |
|---|---|---|
| `BuiltInTemplateId` | union string type | 内置模板 / 示例 ID |
| `BuiltInTemplateKind` | `'template' \| 'example'` | 区分普通模板和示例导图 |
| `BuiltInTemplateSummary` | object type | 模板菜单展示所需元信息 |
| `builtInTemplates` | `BuiltInTemplateSummary[]` | 模板菜单清单，顺序即 UI 展示顺序 |
| `createDocumentFromTemplate` | `(templateId: BuiltInTemplateId) => MindMapDocument` | 基于模板 ID 创建新的导图文档 |

建议类型：

```ts
export type BuiltInTemplateKind = 'template' | 'example';

export type BuiltInTemplateId =
  | 'project-plan'
  | 'meeting-notes'
  | 'reading-notes'
  | 'problem-breakdown'
  | 'xzy-arbor-example';

export type BuiltInTemplateSummary = {
  id: BuiltInTemplateId;
  kind: BuiltInTemplateKind;
  title: string;
  description: string;
};
```

## 用户交互流

### 交互：打开模板菜单

1. 用户点击工具栏“模板”按钮。
2. `templatesOpen` 在 `true` / `false` 间切换。
3. 面板打开时显示模板标题和简短说明。
4. 用户点击面板外背景或选择任一模板后，面板关闭。

### 交互：无未保存更改时选择模板

1. 用户点击模板项。
2. `handleCreateFromTemplate(templateId)` 关闭模板面板。
3. 调用 `requestDocumentAction({ type: 'template', templateId })`。
4. 因 `dirty=false`，直接进入 `runDocumentAction`。
5. `createDocumentFromTemplate(templateId)` 返回新文档。
6. `App` 重置历史记录、选中根节点、清空编辑态、清空剪贴板、清空文件路径。
7. 状态栏显示创建成功文案。

### 交互：有未保存更改时选择模板

1. 用户点击模板项。
2. `requestDocumentAction({ type: 'template', templateId })` 检测到 `dirty=true`。
3. 应用显示现有未保存确认弹窗。
4. 用户选择“保存”：
   - 保存成功后继续创建模板导图。
   - 保存失败或取消保存时，不创建模板导图。
5. 用户选择“放弃更改”：直接创建模板导图。
6. 用户选择“取消”：清空 `pendingAction`，当前导图保持不变。

### 交互：保存模板生成的导图

1. 用户从模板创建新导图后点击“保存”。
2. 因 `filePath=null`，复用现有保存对话框。
3. 用户选择路径后，应用把当前导图保存为普通 JSON 文件。
4. 保存成功后，该 JSON 文件才进入最近文件列表。

## 数据规则

- 模板本质是 `MindMapDocument`，必须使用 `version: 1`。
- 根节点 ID 固定为 `root`，根节点文本体现模板主题。
- 子节点 ID 在每次创建时重新生成；模板源数据中不应暴露给最终文档固定子节点 ID。
- 模板中的 `note` 使用纯文本，保持与现有备注能力一致。
- 模板中的 `collapsed` 可用于示例导图展示折叠能力；普通模板默认尽量展开。
- 模板创建不会继承当前导图视口、文件路径、历史记录、最近文件记录或应用内剪贴板。
- 模板生成出的文档应可被 Markdown 大纲导出完整输出。

## Notes

- “模板”入口是新建文档入口，不是打开本地文件入口。
- 示例导图的目标是帮助理解当前能力，不承担完整教程、演示模式或发布说明职责。
- 如果未来要加入更多模板，应先评估是否需要侧栏或启动页承载；首版不提前设计复杂容器。
