# Ctrl 画布平移实施方案

## 模块边界

本功能只调整前端画布事件和提示文案，不修改树数据、文件格式或 Tauri 能力。

相关文件：

- `src/App.tsx`：调整 `handleCanvasPointerDown()` 启动条件，并更新画布帮助文案。
- `docs/decisions/AI_CHANGELOG.md`：记录实施摘要和验证结果。

## 实施步骤

1. 在 `handleCanvasPointerDown()` 中优先判断 `event.ctrlKey`，未按住 `Ctrl` 时直接返回。
2. 保留现有目标判断：画布本身、`.map-content`、`.edges` 可以启动平移；节点和按钮通过事件冒泡阻止保持不变。
3. 监听 `Ctrl` 按键状态，并用 CSS class 控制画布默认、可拖拽和抓取中的光标。
4. 更新 `.canvas-help` 文案，明确 `Ctrl + 拖拽` 用于平移画布。
5. 更新 `docs/decisions/AI_CHANGELOG.md`。

## 验证计划

- 运行 `npm test`，确认树操作和文档校验测试仍通过。
- 运行 `npm run build`，确认 TypeScript 和前端构建通过。
- 手动验证：不按 `Ctrl` 时空白画布左键拖拽不平移。
- 手动验证：按住 `Ctrl` 时画布背景、导图内容层空白处和 SVG 空白处均可平移。
- 手动验证：节点拖拽、快速创建按钮和折叠按钮仍正常工作。

## SQL 影响

本功能不涉及 SQL、数据库表结构、升级脚本或初始化脚本。
