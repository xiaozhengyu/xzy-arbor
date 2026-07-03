# 直角连线实施方案

## 模块边界

本功能只调整前端 SVG 连线渲染，不修改树数据、布局计算、文件格式或 Tauri 能力。

相关文件：

- `src/App.tsx`：将连线 `path` 的 `d` 从三次贝塞尔曲线改为中点直角折线。
- `docs/decisions/AI_CHANGELOG.md`：记录实施摘要和验证结果。

## 实施步骤

1. 在 `App.tsx` 中为每条 `layout.edges` 计算 `midX = (edge.fromX + edge.toX) / 2`。
2. 将 SVG `path` 的 `d` 属性改为 `M fromX fromY L midX fromY L midX toY L toX toY`。
3. 保留现有 `.edges path` 样式，不改变颜色、宽度或指针事件。
4. 更新 `docs/decisions/AI_CHANGELOG.md`。

## 验证计划

- 运行 `npm test`，确认树操作和文档校验测试仍通过。
- 运行 `npm run build`，确认 TypeScript 和前端构建通过。
- 手动验证：导图父子连线呈现横平竖直的 `横 → 竖 → 横` 折线。
- 手动验证：折叠/展开、拖拽、快速创建和连线折叠按钮仍可正常使用。

## SQL 影响

本功能不涉及 SQL、数据库表结构、升级脚本或初始化脚本。
