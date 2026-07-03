# 批量展开/折叠实施方案

## 模块边界

本功能主要涉及树结构纯函数和工具栏交互。

- `src/lib/tree.ts`：新增批量展开/折叠纯函数。
- `src/App.tsx`：新增工具栏按钮和点击处理。
- `src/lib/tree.test.ts`：补充纯函数测试。
- `docs/decisions/AI_CHANGELOG.md`：记录实现摘要和验证结果。

## 实施步骤

1. 在 `tree.ts` 中新增递归更新节点折叠状态的纯函数。
2. 暴露 `expandAllNodes` 和 `collapseAllNodes`。
3. 在 `App.tsx` 引入两个函数。
4. 在工具栏新增 `展开全部` 和 `折叠全部` 按钮。
5. 点击按钮时通过现有 `updateDocument` 提交新文档。
6. 在 `tree.test.ts` 中补充批量展开/折叠测试。
7. 更新 `docs/decisions/AI_CHANGELOG.md`。
8. 运行 `npm test` 和 `npm run build`。

## 实施约束

- 不修改 JSON 文档版本和字段结构。
- 不新增应用状态来单独追踪批量操作。
- 不新增快捷键或命令面板。
- 不引入新依赖。
- 批量逻辑应位于纯函数中，不直接散落在 React 组件里。
- 根节点在 `collapseAllNodes` 后必须保持 `collapsed=false`。

## 验证计划

- 单元测试验证多层嵌套节点全部展开。
- 单元测试验证多层嵌套节点中所有非根节点被折叠。
- 单元测试验证根节点不会被折叠。
- 单元测试验证只有根节点时操作安全。
- 运行 `npm test`。
- 运行 `npm run build`。

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、升级脚本或初始化脚本变更。
