# 节点复制 / 剪切 / 粘贴接口契约

## 运行期数据模型

```ts
type NodeClipboard = {
  type: 'copy' | 'cut';
  node: MindMapNode;
  sourceId: string;
};
```

- `type` 用于区分复制与剪切语义。
- `node` 保存被复制或剪切的整棵子树快照。
- `sourceId` 用于在 `cut` 场景中判断原节点是否仍存在，以及粘贴目标是否落在原子树后代中。
- 应用内剪贴板仅存在于前端运行期，不写入导图 JSON，不进入撤销历史，不持久化到磁盘。

## 树纯函数契约

建议在 `src/lib/tree.ts` 中新增：

```ts
type PastedSubtreeResult = {
  document: MindMapDocument;
  pastedRootId: string;
};

function cloneNodeTree(node: MindMapNode): MindMapNode;
function pasteCopiedSubtree(
  document: MindMapDocument,
  parentId: string,
  node: MindMapNode,
): PastedSubtreeResult;
function pasteCutSubtree(
  document: MindMapDocument,
  sourceId: string,
  parentId: string,
  node: MindMapNode,
): PastedSubtreeResult;
```

行为要求：

- `cloneNodeTree`
  - 深拷贝整棵子树。
  - 为根节点及全部后代生成新 ID。
  - 保留 `text`、`note`、`collapsed` 和 children 结构。
- `pasteCopiedSubtree`
  - 将克隆后的新子树追加到 `parentId` 对应节点的 `children` 末尾。
  - 自动展开目标父节点。
  - 返回更新后的文档和新子树根节点 ID。
- `pasteCutSubtree`
  - 若 `sourceId` 为根节点，抛出 `MindMapDocumentError('INVALID_MOVE', '根节点不能剪切')`。
  - 若当前目标位于 `sourceId` 原子树内部，抛出 `MindMapDocumentError('INVALID_MOVE', '不能粘贴到原节点的子节点下')`。
  - 若当前文档已找不到 `sourceId`，按普通复制粘贴处理。
  - 成功时返回更新后的文档和新子树根节点 ID。

## 快捷键契约

在 `App` 的全局键盘监听中新增：

- `Ctrl+C`
- `Ctrl+X`
- `Ctrl+V`

接管条件：

- 当前不在输入态。
- 允许继续保留现有 `Ctrl+S` 和 `Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z` 逻辑。

输入态判断要求：

- 至少覆盖 `input`、`textarea` 和 `contenteditable` 元素。
- 当处于输入态时，不接管复制 / 剪切 / 粘贴快捷键。

## App 状态变更契约

`App` 新增运行期状态：

```ts
const [clipboard, setClipboard] = useState<NodeClipboard | null>(null);
```

行为要求：

- `copy`
  - 读取当前选中节点。
  - 更新 `clipboard`。
  - 不调用 `updateDocument`。
- `cut`
  - 根节点时仅提示失败，不更新 `clipboard`。
  - 非根节点时更新 `clipboard`。
  - 不调用 `updateDocument`。
- `paste`
  - 根据 `clipboard.type` 调用树纯函数。
  - 成功后只调用一次 `updateDocument(nextDocument)`。
  - 将 `selectedId` 设为 `pastedRootId`。
  - 清理编辑态。
  - `cut` 成功后清空 `clipboard`。

## 状态栏提示契约

建议提示文案：

- 复制成功：`已复制节点及其子树`
- 剪切成功：`已剪切节点及其子树`
- 复制粘贴成功：`已粘贴复制的节点`
- 剪切粘贴成功：`已移动节点到当前分支`
- 根节点剪切失败：`根节点不能剪切`
- 空剪贴板粘贴：`当前没有可粘贴的节点`
- 非法粘贴：`不能粘贴到原节点的子节点下`

## 文档格式与持久化契约

- 导图 JSON 文件格式保持不变。
- 应用内剪贴板不保存到 JSON、最近文件、本地存储或其他持久化介质。
- 本功能不引入新的文件、数据库或 SQL 结构。

## 测试契约

建议在 `src/lib/tree.test.ts` 中至少覆盖：

1. 复制粘贴生成全新 ID。
2. 复制粘贴保留文本、备注、折叠状态和层级结构。
3. 粘贴结果追加到目标节点 `children` 末尾。
4. 粘贴到折叠节点时自动展开目标节点。
5. 剪切粘贴成功后，原位置节点消失，目标位置出现新子树。
6. 根节点剪切被拒绝。
7. 剪切后粘贴到原后代节点下被拒绝。
8. 剪切源节点不存在时降级为复制粘贴。
9. 连续多次复制粘贴生成的子树 ID 彼此不同。
