# 直角连线接口契约

## UI 输出

### SVG 连线路径

- 输入：现有 `LayoutEdge` 坐标。
- 输出：SVG `path` 的 `d` 属性。
- 形态：`M fromX fromY L midX fromY L midX toY L toX toY`。

## 坐标规则

```ts
const midX = (edge.fromX + edge.toX) / 2;
const d = `M ${edge.fromX} ${edge.fromY} L ${midX} ${edge.fromY} L ${midX} ${edge.toY} L ${edge.toX} ${edge.toY}`;
```

- `fromX/fromY`：父节点右侧中心。
- `toX/toY`：子节点左侧中心。
- `midX`：父节点出口和子节点入口之间的水平中点。

## 状态变化

本功能只改变渲染路径，不改变任何应用状态。

## 错误处理

- 连线坐标来自现有布局计算，正常情况下不需要额外校验。
- SVG 连线继续设置为不参与指针事件，避免干扰拖拽、点击和快速创建。

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、升级脚本或初始化脚本变更。
