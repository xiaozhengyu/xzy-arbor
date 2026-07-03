# Ctrl 画布平移接口契约

## UI 交互

### 画布平移

- 输入：`Ctrl` 按键处于按下状态，并按住鼠标左键拖拽。
- 可启动区域：画布背景、`.map-content` 空白区域、`.edges` SVG 空白区域。
- 不可启动区域：节点、快速创建按钮、折叠按钮、工具栏、备注面板。
- 操作结果：更新当前文档的 `viewport.x` 和 `viewport.y`。

## 状态变化

1. `pointerdown` 时，如果未按住 `Ctrl`，不创建平移会话。
2. `pointerdown` 时，如果目标不属于画布背景、`.map-content` 或 `.edges`，不创建平移会话。
3. 平移会话启动后，`pointermove` 按鼠标位移更新 `viewport`。
4. `pointerup` 后结束平移会话并释放 pointer capture。

## 光标反馈

- 未按住 `Ctrl` 时，画布使用默认光标。
- 按住 `Ctrl` 且未平移时，画布使用 `grab` 光标。
- 按住 `Ctrl` 并正在平移时，画布使用 `grabbing` 光标。

## 提示文案

画布提示需要包含 `Ctrl + 拖拽画布平移`，避免用户误以为普通左键拖拽仍会平移。

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、升级脚本或初始化脚本变更。
