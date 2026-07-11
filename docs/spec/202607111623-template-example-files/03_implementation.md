# 模板与示例文件实施细节

## 目标复述

为 XZY Arbor 增加一组内置模板和一个示例导图，让用户无需从空白导图开始即可进入项目计划、会议记录、读书笔记和问题拆解等高频场景。实现方式保持轻量：模板是符合当前 `MindMapDocument` 结构的内置文档，选择模板等同于创建一份新导图。首版不引入模板引擎、不新增文档格式、不做启动页。

## 变更范围

### 涉及文件

- `src/lib/templateDocuments.ts` — 新增内置模板元信息、模板源数据和文档创建纯函数。
- `src/lib/templateDocuments.test.ts` — 覆盖模板清单、文档校验、ID 重生和示例内容边界。
- `src/App.tsx` — 新增模板菜单状态、模板选择入口和 `PendingDocumentAction` 的模板动作分支。
- `src/styles/app.css` — 复用最近文件下拉样式或新增少量模板菜单样式。
- `docs/spec/202607111623-template-example-files/*` — 本规格三件套。
- `docs/decisions/AI_CHANGELOG.md` — 实现完成后记录行为、取舍和验证结果。

### 路由变更

- 不新增或修改路由。

## 状态设计

```text
App
├── state: templatesOpen
├── state: pendingAction
├── state: history
├── state: selectedId
├── state: editingNodeId / editingText
├── state: clipboard
├── state: filePath / dirty / status
└── action: handleCreateFromTemplate(templateId)
    └── requestDocumentAction({ type: 'template', templateId })
        ├── if dirty: show existing unsaved dialog
        └── else: runDocumentAction({ type: 'template', templateId })
            ├── createDocumentFromTemplate(templateId)
            ├── resetHistory(nextDocument)
            ├── select ROOT_ID
            ├── clear edit / clipboard / filePath
            ├── setDirty(false)
            └── update status
```

- `templatesOpen` 只控制 UI 面板，不写入导图 JSON，不进入撤销 / 重做。
- 模板创建后 `dirty=false`，与现有“新建”行为一致；用户修改模板导图后才进入未保存状态。
- 模板创建是文档替换动作，不记录为当前导图的一步历史。
- 未保存确认继续使用现有 `pendingAction` 流程，新增 `type: 'template'` 分支即可。

## 核心流程（伪代码）

### 流程1：定义模板清单

```text
builtInTemplates = [
  { id: 'project-plan', kind: 'template', title: '项目计划', description: '目标、里程碑、任务、风险' },
  { id: 'meeting-notes', kind: 'template', title: '会议记录', description: '议题、结论、行动项、跟进' },
  { id: 'reading-notes', kind: 'template', title: '读书笔记', description: '核心观点、摘录、联想、行动' },
  { id: 'problem-breakdown', kind: 'template', title: '问题拆解', description: '现象、原因、方案、验证' },
  { id: 'xzy-arbor-example', kind: 'example', title: 'XZY Arbor 功能示例', description: '节点、备注、折叠和导出示例' },
]
```

### 流程2：从模板创建文档

```text
createDocumentFromTemplate(templateId):
  source = find template source by id
  if not found:
    throw MindMapDocumentError('INVALID_DOCUMENT', '模板不存在')

  document = {
    version: 1,
    root: cloneTemplateNode(source.root, isRoot = true),
    viewport: default template viewport
  }

  validateMindMapDocument(document)
  return document

cloneTemplateNode(node, isRoot):
  return {
    id: isRoot ? ROOT_ID : createNodeId(),
    text: node.text,
    note: node.note ?? '',
    collapsed: Boolean(node.collapsed),
    children: node.children.map(child => cloneTemplateNode(child, false))
  }
```

### 流程3：选择模板

```text
handleCreateFromTemplate(templateId):
  setTemplatesOpen(false)
  setRecentFilesOpen(false)
  requestDocumentAction({ type: 'template', templateId })
```

### 流程4：执行模板文档动作

```text
runDocumentAction(action):
  if action.type === 'template':
    try:
      nextDocument = createDocumentFromTemplate(action.templateId)
      setHistory(resetHistory(nextDocument))
      setSelectedId(ROOT_ID)
      setEditingNodeId(null)
      setEditingText('')
      setClipboard(null)
      setFilePath(null)
      setDirty(false)
      updateStatus(action is example ? '已打开示例导图' : '已从模板创建导图')
    catch:
      updateStatus('模板创建失败，当前导图未受影响。')
    return
```

## 模板内容边界

### 项目计划

- 根节点：项目计划
- 一级建议：目标与范围、里程碑、任务拆解、风险与依赖、验收标准
- 适合从计划到 Markdown 大纲导出。

### 会议记录

- 根节点：会议记录
- 一级建议：会议信息、议题、讨论结论、行动项、待跟进问题
- 行动项可用子节点表达负责人和截止时间，但不新增任务字段。

### 读书笔记

- 根节点：读书笔记
- 一级建议：书籍信息、核心观点、重要摘录、个人联想、可执行行动
- 摘录仍是普通节点或备注，不引入富文本。

### 问题拆解

- 根节点：问题拆解
- 一级建议：问题现象、影响范围、可能原因、解决方案、验证计划
- 适合结构化分析，不引入看板或状态字段。

### XZY Arbor 功能示例

- 根节点：XZY Arbor 功能示例
- 应展示：节点层级、备注、折叠分支、Markdown 导出适配。
- 至少一个节点包含备注，至少一个非根节点 `collapsed=true` 且有子节点。
- 示例规模控制在 15 到 30 个节点，避免首次打开显得复杂。

## 关键校验与边界

- 模板清单中的 ID 必须唯一。
- `createDocumentFromTemplate` 对未知 ID 抛出明确错误，调用方捕获后不替换当前导图。
- 每个模板源文档至少有根节点和一个一级分支。
- 普通模板不应默认折叠大量内容；示例导图可以用折叠展示能力。
- 模板创建后不调用 `rememberRecentFile`，因为此时没有真实文件路径。
- 模板创建后不复用当前 `viewport`，避免用户从大缩放或偏移状态进入新模板时看不到内容。
- 模板创建不自动打开备注侧栏，避免打断主流程；用户选中带备注节点后仍可手动查看备注。

## 分步执行计划

- Step1：新增 `src/lib/templateDocuments.ts`，定义模板 ID、元信息、源节点结构和 `createDocumentFromTemplate`。
- Step2：新增 `src/lib/templateDocuments.test.ts`，验证模板数量、ID 唯一、文档结构合法、重复创建时子节点 ID 不复用、示例包含备注和折叠分支。
- Step3：扩展 `PendingDocumentAction`，新增 `{ type: 'template'; templateId: BuiltInTemplateId }`。
- Step4：在 `App.tsx` 新增 `templatesOpen`、模板菜单按钮和模板项点击处理。
- Step5：在 `runDocumentAction` 中接入模板动作，复用现有新建文档重置逻辑。
- Step6：补充或复用下拉面板样式，确保模板菜单与最近文件菜单不互相遮挡。
- Step7：更新 `docs/decisions/AI_CHANGELOG.md`。
- Step8：运行 `npm.cmd test` 与 `npm.cmd run build` 验证。

## 回滚与兼容

- 回滚策略：删除模板菜单入口和 `PendingDocumentAction` 的模板分支；如需完全清理，再删除模板模块和测试。
- 兼容策略：不修改 `MindMapDocument` 结构，不影响已有 `.json` 导图读写、最近文件、Markdown 导出或撤销 / 重做逻辑。
- 数据兼容：模板生成出的导图保存后就是普通版本 1 JSON 文件，旧逻辑可正常打开。
