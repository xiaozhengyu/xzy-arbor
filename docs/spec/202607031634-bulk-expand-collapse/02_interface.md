# 批量展开/折叠接口契约

## TypeScript 契约

在 `src/lib/tree.ts` 暴露两个纯函数：

```ts
function expandAllNodes(document: MindMapDocument): MindMapDocument;
function collapseAllNodes(document: MindMapDocument): MindMapDocument;
```

## 行为契约

### `expandAllNodes`

输入：当前 `MindMapDocument`。

输出：新的 `MindMapDocument`，其中根节点和所有后代节点的 `collapsed` 均为 `false`。

### `collapseAllNodes`

输入：当前 `MindMapDocument`。

输出：新的 `MindMapDocument`，其中根节点的 `collapsed` 为 `false`，所有非根节点的 `collapsed` 均为 `true`。

## UI 契约

工具栏新增两个按钮：

- `展开全部`：调用 `expandAllNodes`。
- `折叠全部`：调用 `collapseAllNodes`。

按钮使用现有文档更新流程，因此应继承以下行为：

- 写入撤销/重做历史。
- 标记文档为未保存。
- 触发现有布局重新计算。
- 后续保存时将最新折叠状态写入 JSON。

## 文件格式影响

本功能不新增字段，不改变 `version: 1` 文档格式。仍使用节点已有的 `collapsed` 字段。

## 错误码

本功能不新增错误码。批量展开/折叠不涉及文件读写、权限、解析或非法树移动。

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、升级脚本或初始化脚本变更。
