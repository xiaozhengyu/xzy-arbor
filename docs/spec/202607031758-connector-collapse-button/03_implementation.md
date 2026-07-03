# 连线折叠按钮实施方案

## 模块边界

本功能只调整前端渲染和样式，不新增持久化字段，不修改 Tauri 文件读写能力，不修改导图文档格式。

相关文件：

- `src/App.tsx`：移除节点内部折叠按钮渲染，新增基于布局节点的独立折叠按钮渲染。
- `src/styles/app.css`：调整折叠按钮样式，使其适合作为连线附近的悬浮控件。
- `docs/decisions/AI_CHANGELOG.md`：实现代码后记录实施摘要和验证结果。

## 实施步骤

1. 从 `.mindmap-node` 内部 JSX 移除现有 `collapse-button` 渲染。
2. 在节点列表渲染之后，基于 `layout.nodes` 为有子节点的节点渲染独立按钮。
3. 独立按钮使用 `layoutNode.x + layoutNode.width` 和 `layoutNode.y + layoutNode.height / 2` 计算位置。
4. 保留按钮点击对 `handleToggleCollapse(node.id)` 的调用。
5. 为按钮 pointer/click 事件调用 `stopPropagation()`，避免干扰节点拖拽、选择、画布平移和快速创建。
6. 调整 `.collapse-button` 样式，使其脱离节点内部布局并位于快速创建子节点按钮左侧或右侧错开位置。
7. 更新 `docs/decisions/AI_CHANGELOG.md`。

## 样式约束

- 折叠按钮尺寸保持小型圆形，视觉上弱于节点主体。
- 折叠按钮应在连线附近保持可见，不需要 hover 才出现。
- 折叠按钮应与快速创建子节点按钮错开，避免重叠。
- 折叠按钮层级应高于 SVG 连线和节点，但不遮挡节点文本。

## 验证计划

- 运行 `npm test`，确认树操作和文档校验测试仍通过。
- 运行 `npm run build`，确认 TypeScript 和前端构建通过。
- 手动验证：有子节点的根节点和普通节点在右侧连线附近显示折叠按钮。
- 手动验证：没有子节点的节点不显示折叠按钮。
- 手动验证：点击折叠按钮可以折叠/展开，且不会触发拖拽、选择、快速创建或编辑。
- 手动验证：右侧快速创建子节点按钮仍可使用，且与折叠按钮不重叠。
