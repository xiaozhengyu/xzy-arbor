# 快速创建节点按钮实施方案

## 模块边界

本功能只调整前端导图编辑交互，不新增持久化字段，不修改 Tauri 文件读写能力。

相关文件：

- `src/App.tsx`：新增鼠标创建处理函数，并在选中节点上渲染快捷按钮。
- `src/styles/app.css`：新增快捷按钮的定位和视觉样式。
- `src/lib/tree.ts`：复用现有 `createNode()`、`addChild()`、`addSiblingAfter()`，如无必要不修改。
- `src/lib/tree.test.ts`：现有树操作测试已覆盖基础创建逻辑；若实现未改纯函数，可不新增纯逻辑测试。
- `docs/decisions/AI_CHANGELOG.md`：实现代码后记录实施摘要和验证结果。

## 实施步骤

1. 在 `App.tsx` 中新增 `handleAddChildFromButton(nodeId: string)`，创建默认节点、追加为子节点、选中新节点，并更新状态栏。
2. 在 `tree.ts` 中新增前置同级插入纯函数，复用现有 `insertSibling(..., 'before')` 能力。
3. 在 `App.tsx` 中新增 `handleAddSiblingBeforeFromButton(nodeId: string)` 和 `handleAddSiblingFromButton(nodeId: string)`，创建默认节点、插入为同级节点、选中新节点，并更新状态栏。
4. 确保三个处理函数不会调用 `startEditing()`，创建后保持非编辑状态。
5. 在未折叠节点的 JSX 中渲染右侧子节点按钮，非根节点额外渲染上部和底部同级按钮。
5. 通过 CSS 将按钮作为右侧/底部热区，仅在鼠标悬停或聚焦时显示。
6. 为按钮点击事件调用 `stopPropagation()`，避免干扰节点选择、拖拽和双击编辑。
7. 在 `app.css` 中为按钮添加绝对定位、圆形尺寸、hover 状态和根节点适配样式。
7. 更新 `docs/decisions/AI_CHANGELOG.md`。

## 样式约束

- 快捷按钮默认隐藏，仅在对应热区悬停或按钮聚焦时显示。
- 子节点按钮位于节点右侧中线附近。
- 前置同级按钮位于节点上部中线附近。
- 后置同级按钮位于节点底部中线附近。
- 按钮尺寸应小于节点本体，使用 `+` 表达创建动作。
- 按钮层级应高于节点，避免被边线或隐藏计数遮挡。

## 验证计划

- 运行 `npm test`，确认树操作和文档校验测试仍通过。
- 运行 `npm run build`，确认 TypeScript 和前端构建通过。
- 手动验证：根节点只有右侧热区可显示子节点按钮；非根节点右侧、上部和底部热区分别显示对应按钮。
- 手动验证：点击右侧按钮创建子节点，点击上部按钮在当前节点前创建同级节点，点击底部按钮在当前节点后创建同级节点，创建后新节点被选中且不进入文本编辑。
- 手动验证：连续点击按钮可以快速创建多个节点，撤销/重做可恢复预期结构。
