# 拖拽整理体验细化接口契约

## 运行期状态契约

`App` 继续使用现有拖拽会话和落点预览状态，并新增一个轻量拖拽显示态：

```ts
type DropPreview = {
  targetId: string;
  position: DropPosition;
};

type DragSession = {
  sourceId: string;
  pointerId: number;
  startX: number;
  startY: number;
  started: boolean;
};

const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
```

约束：

- `draggingNodeId` 仅用于渲染拖拽中的视觉提示，不写入历史、不持久化。
- 拖拽尚未超过阈值时，`draggingNodeId` 仍保持 `null`。
- 结束拖拽、取消拖拽或目标无效时，`draggingNodeId` 和 `dropPreview` 均应被清空。

## 命中辅助纯函数契约

建议新增 `src/lib/dragDrop.ts`：

```ts
type DropTargetRect = {
  nodeId: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

function resolveDropPosition(
  clientY: number,
  rect: Pick<DropTargetRect, 'top' | 'height'>,
): DropPosition;

function findClosestDropTarget(
  point: { x: number; y: number },
  targets: DropTargetRect[],
): DropTargetRect | null;
```

行为要求：

- `resolveDropPosition`
  - 根据目标节点矩形的垂直分区返回 `before`、`inside` 或 `after`。
  - 顶部和底部命中带应比简单三等分更稳定，允许设置最小 / 最大边缘带宽。
- `findClosestDropTarget`
  - 输入当前指针位置和候选节点矩形列表。
  - 支持在节点矩形外围增加有限吸附缓冲区。
  - 若存在多个候选，优先返回距离更近的目标；同距离时优先垂直中心更接近的目标。
  - 超出最大吸附距离时返回 `null`。

## App 内部协作契约

### 候选目标收集

`App` 在拖拽过程中应：

1. 读取当前源节点。
2. 收集源节点自身及全部后代 ID，作为禁用目标集合。
3. 从页面上的 `.mindmap-node[data-node-id]` 收集可见节点矩形。
4. 过滤掉禁用目标。
5. 调用 `findClosestDropTarget(...)` 选出当前候选。
6. 再调用 `resolveDropPosition(...)` 计算 `before / inside / after`。

### 视觉反馈

拖拽开始后：

- 当前被拖拽源节点应显示为 `dragging-source`。
- 命中的目标节点应额外带上 `drop-target` 和 `drop-${position}` class。
- `before` 和 `after` 继续使用节点上边 / 下边的蓝色局部高亮。
- `inside` 需要提供同等级别的明确蓝色提示，可采用整体描边、内侧描边或背景染色，不依赖额外文字说明。
- 不额外显示顶部过程提示条或节点内文字角标。

### 控件可见性

- 拖拽正式开始后，节点上的快速创建按钮应隐藏。
- 折叠按钮可以保持现状，但不得影响拖拽命中判断。

## 结构变更契约

- 松手时若 `dropPreview` 为空，不调用 `moveNode(...)`。
- 松手时若 `dropPreview` 存在，则继续调用：

```ts
moveNode(document, sourceId, dropPreview.targetId, dropPreview.position)
```

- 成功后状态栏提示保持当前策略：
  - `inside`：`已移动为子节点`
  - `before / after`：`已调整节点顺序`

## 测试契约

建议新增 `src/lib/dragDrop.test.ts`，至少覆盖：

1. `resolveDropPosition` 能返回三种落点。
2. 指针轻微偏离节点时仍能命中最近目标。
3. 多个候选目标接近时，优先选择更近节点。
4. 距离全部候选过远时返回 `null`。
