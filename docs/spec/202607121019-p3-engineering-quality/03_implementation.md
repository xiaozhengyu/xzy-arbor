# P3 工程质量补强实施细节

## 目标复述

本阶段先建立核心测试安全网，再拆出文件纯逻辑，随后按低风险到高风险顺序拆分 `App.tsx`，最后增加统一工程检查并完成审计与文档收口。所有结构调整保持产品行为、DOM 类名、JSON 格式和运行时依赖不变。只有 P3 全部关闭条件满足后才进入产品功能开发。

## 变更范围

### 新增文件

- `src/lib/layout.test.ts` — 布局算法专项测试。
- `src/lib/filePaths.ts` — 默认文件名和 Markdown 路径推导。
- `src/lib/filePaths.test.ts` — 文件路径边界测试。
- `src/lib/fileErrorMessages.ts` — 文件操作用户提示映射。
- `src/lib/fileErrorMessages.test.ts` — 错误映射测试。
- `src/components/RecentFilesMenu.tsx` — 最近文件菜单。
- `src/components/TemplateMenu.tsx` — 模板与示例菜单。
- `src/components/UnsavedChangesDialog.tsx` — 未保存确认对话框。
- `src/components/Toolbar.tsx` — 工具栏与菜单互斥协调。
- `src/components/NotesPanel.tsx` — 备注侧栏。
- `src/components/StatusBar.tsx` — 状态栏。
- `src/components/MindMapNodeView.tsx` — 单节点视图。
- `src/components/MindMapCanvas.tsx` — 画布、连线和可见节点组合。

### 修改文件

- `src/lib/tree.ts` — 增加全局重复 ID 校验。
- `src/lib/tree.test.ts` — 补齐文档校验边界测试。
- `src/lib/fileStorage.ts` — 使用纯路径模块并保持 Tauri 包装层轻薄。
- `src/App.tsx` — 使用错误提示纯函数和新组件，保留应用编排职责。
- `package.json` — 增加 `check` 脚本。
- `src-tauri/capabilities/default.json` — 仅在审计证明可安全收紧时调整。
- `docs/decisions/AI_CHANGELOG.md` — 记录实现、审计结论和验证结果。
- `docs/release-validation-checklist.md` — 增加统一检查与相关冒烟项。
- `docs/next-work-roadmap.md` — 全部验收后将 P3 标记完成。
- `CLAUDE.md` — 如统一检查命令落地，补充命令说明。

### 路由与数据格式

- 不新增或修改路由。
- 不修改 `MindMapDocument` 版本和持久化字段。
- 重复 ID 属于既有结构的完整性校验收紧，不执行自动迁移。

## 状态设计

```text
App（权威应用状态）
├── document/history/dirty/filePath/status
├── selectedId/editingNodeId/editingText/clipboard
├── viewport interaction/drag session/screenshot state
├── pending document action
├── Toolbar
│   └── local UI state: recentFilesOpen, templatesOpen
├── MindMapCanvas + MindMapNodeView
│   └── props: layout、视口、选择/编辑/拖拽显示态
├── NotesPanel
│   └── props: selectedNode、width
├── StatusBar
└── UnsavedChangesDialog
```

文档和跨区域状态继续只存在于 `App`。`Toolbar` 可以持有菜单开关这种不进入文档、不影响其他区域的本地展示状态。组件不直接调用 Tauri 文件服务，不维护文档副本。

## 核心流程

### 文档校验与重复 ID

```text
validateMindMapDocument(value)
1. 检查顶层对象和 version。
2. 检查 viewport 与完整节点递归结构。
3. 深度遍历 root：
   - seenIds 已包含 node.id -> 抛出 INVALID_DOCUMENT
   - 否则加入 seenIds 并继续 children
4. 返回已收窄为 MindMapDocument 的 value。
```

### Markdown 默认路径

```text
toMarkdownExportPath(sourcePath)
1. sourcePath 为空 -> defaultMarkdownOutlineFileName。
2. 找到最后一个路径分隔符和最后一个点。
3. 点位于文件名区域且不是目录的一部分 -> 替换扩展名为 .md。
4. 否则在完整路径后追加 .md。
```

### 文件错误提示

```text
App catch(error)
1. 根据当前操作选择 toOpen/toSave/toExport/toTemplateUserMessage。
2. 纯函数检查 error 是否为 MindMapDocumentError 及其 code。
3. 返回稳定用户文案；未知错误返回该场景安全兜底。
4. App 只更新 status，不改变失败保护语义。
```

### 组件拆分

```text
每个组件批次：
1. 提取现有 JSX 和对应展示 helper。
2. 定义语义化 props 与 callbacks。
3. App 传入原状态和原处理函数。
4. 保持 DOM 层级、className、aria、事件绑定和条件渲染。
5. 运行 npm run check，并执行该组件相关冒烟。
6. 通过后进入下一个组件批次。
```

## 关键校验与边界

- 布局测试比较公开结果，不在测试中重新实现布局算法。
- `NaN` 和正负无限值必须被 viewport 校验拒绝。
- 重复 ID 检测覆盖根与后代、兄弟之间及跨分支重复。
- Markdown 路径同时覆盖 `\` 和 `/`，目录名中的点不作为文件扩展名。
- 错误提示测试覆盖所有现有 `MindMapDocumentError` code 和未知异常。
- 组件提取不得丢失 `type="button"`、dialog role、aria 标签或 separator 属性。
- 节点指针事件、画布指针事件和输入框失焦/键盘处理顺序保持不变。
- 截图模式继续使用临时视口，组件拆分不改变其自动隐藏定时器清理。
- 权限配置只有在 Windows 桌面冒烟验证通过后才保留修改。

## 分步执行计划

### Step 0：记录基线

- 运行 `npm test`、`npm run build` 和 `npm audit`。
- 记录当前 `App.tsx` 行数、测试数量、依赖审计和权限配置。
- 若基线已有与 P3 无关的失败，先记录并停止扩大变更范围。

独立验收：基线结果可复现，工作区无意外生成物。

### Step 1：布局专项测试

- 新增 `src/lib/layout.test.ts`。
- 覆盖单根、多层、兄弟排列、父节点居中、边端点、折叠、`hiddenCount` 和尺寸变化。
- 不修改布局实现，除非测试证明设计与现有实现存在明确缺陷；此时先更新规格再处理。

独立验收：`npx vitest run src/lib/layout.test.ts` 与全量测试通过。

### Step 2：文档校验边界与 ID 唯一性

- 在 `tree.test.ts` 先补非法 viewport、节点字段、children 和重复 ID 用例。
- 在 `tree.ts` 增加 O(n) 全局 ID 唯一校验。
- 保持错误码为 `INVALID_DOCUMENT`。

独立验收：`npx vitest run src/lib/tree.test.ts` 与生产构建通过。

### Step 3：文件路径纯逻辑

- 新增 `filePaths.ts` 与测试。
- 将 `fileStorage.ts` 内默认 JSON 名和 Markdown 路径推导迁移到纯模块。
- 文件对话框调用方式和筛选器保持不变。

独立验收：路径专项测试、全量测试和生产构建通过；保存/导出对话框默认路径手动验证通过。

### Step 4：文件错误提示纯逻辑

- 新增 `fileErrorMessages.ts` 与测试。
- 从 `App.tsx` 移出 `toOpenUserMessage`、`toSaveUserMessage`、`toExportUserMessage`、`toTemplateUserMessage` 和通用映射。
- 保持既有中文提示和失败状态保护。

独立验收：错误提示专项测试、全量测试和打开/保存/导出失败冒烟通过。

### Step 5：提取低风险菜单与对话框

- 提取 `RecentFilesMenu`、`TemplateMenu` 和 `UnsavedChangesDialog`。
- 提取 `Toolbar`，由其管理两个菜单的互斥本地状态。
- 保持工具栏按钮顺序、禁用条件、菜单遮罩和模板/最近文件行为。

独立验收：`npm run check` 通过；工具栏、空最近文件、模板选择和未保存三决策冒烟通过。

### Step 6：提取备注与状态区域

- 提取 `NotesPanel` 和 `StatusBar`。
- 保留侧栏宽度样式、拖拽手柄、收起按钮、无选中隐藏和 dirty 文案。

独立验收：`npm run check` 通过；备注编辑、调宽、收起、取消选中和状态栏冒烟通过。

### Step 7：提取节点视图

- 提取 `MindMapNodeView`。
- 通过 props 传递布局、选择、编辑、拖拽和截图状态。
- 保持快速创建、备注点、节点输入框和指针事件原顺序。

独立验收：`npm run check` 通过；节点编辑、创建、拖拽、折叠和截图只读冒烟通过。

### Step 8：提取画布视图

- 提取 `MindMapCanvas`，组合连线、节点、折叠按钮、缩放控件和截图退出入口。
- `App` 继续提供画布与节点业务处理函数，不在本步重写交互状态。
- 检查 `App.tsx` 仅保留应用编排和页面组合职责。

独立验收：`npm run check` 通过；平移、缩放、拖拽、折叠、截图模式和事件冒泡冒烟通过。

### Step 9：统一检查与审计

- 在 `package.json` 增加 `check` 脚本：测试成功后执行生产构建。
- 执行 `npm audit`，分类记录发现项和处置原因。
- 审查 Tauri 权限；可安全收紧时单独调整并完成文件冒烟，否则记录保留原因。

独立验收：`npm run check` 通过；无未解释高风险审计项；文件读写冒烟通过。

### Step 10：完整验证与文档收口

- 执行完整自动检查和设计中列出的手动冒烟清单。
- 更新 `AI_CHANGELOG.md`、发布验证清单、路线图和必要的 `CLAUDE.md` 命令说明。
- 对照三份规格逐项确认 AC1–AC10。
- 全部满足后将 P3 标记完成；任何一项未满足则保持进行中。

独立验收：规格、实现和路线图一致，P3 关闭条件全部有证据。

## 建议变更批次

为保持可审查与可回滚，实施时建议按以下逻辑批次组织，不把新功能混入：

1. `test: cover layout and document validation boundaries`
2. `refactor: extract testable file support logic`
3. `refactor: extract toolbar menus and dialog components`
4. `refactor: extract notes and status components`
5. `refactor: extract mind map node and canvas views`
6. `chore: add engineering check and audit permissions`
7. `docs: close P3 engineering quality milestone`

是否实际创建提交由用户明确授权；计划中的批次仅定义审查边界。

## 回滚与兼容

- 每个步骤只改变一个测试或结构边界，可单独撤回。
- 文档格式保持版本 1；合法历史文件无需迁移。
- 含重复 ID 的文件将被明确拒绝，这是有意的安全收紧，不提供自动修复。
- 若组件拆分导致交互回归，恢复对应组件批次，不回退已经稳定通过的测试与纯逻辑提取。
- 若权限收紧导致文件流程失败，仅恢复 capability 配置，不撤回其他 P3 工作。

## 实施结果

- Step 0–10 已按顺序执行，基线为 6 个测试文件、50 个测试，`App.tsx` 1510 行，`npm audit` 0 个漏洞。
- 最终为 9 个测试文件、90 个测试；`npm run check` 与 `npm audit` 通过。
- `App.tsx` 已移除菜单、工具栏、节点、画布、备注、状态栏和确认框的大段 JSX，最终 1198 行。保留的主要内容是规格约定的文档状态、快捷键、文件流程和画布交互编排；没有为追逐行数目标引入额外状态抽象。
- Tauri capability 已从 `core:default`、`dialog:default`、`fs:default` 收紧为实际使用的事件监听、窗口标题/销毁、打开/保存对话框和文件读写命令。
- `npm run tauri -- build --no-bundle` 已成功完成前端构建、权限解析和 release 应用本体编译，生成的 `xzy-arbor.exe` 进程级启动冒烟通过；完整安装器阶段因外部 WiX 下载 300 秒超时未完成，正式发布前仍需按发布清单重试。
