# Markdown 大纲导出实施细节

## 目标复述

为当前导图补齐最小内容输出闭环：在 `App` 工具栏新增 Markdown 导出入口，通过独立纯函数把树结构转成 Markdown 无序层级列表，再经现有 Tauri 文件 API 写入 `.md` 文件。首版仅导出节点文本，备注和导出设置延后。

## 变更范围

### 涉及文件

- `src/lib/markdownOutline.ts` — 新增 Markdown 序列化纯函数。
- `src/lib/markdownOutline.test.ts` — 覆盖层级输出、折叠忽略和文本归一化测试。
- `src/lib/fileStorage.ts` — 新增 Markdown 导出文件能力和默认导出路径推导。
- `src/App.tsx` — 新增工具栏按钮和导出事件处理。
- `docs/spec/202607111608-markdown-outline-export/*` — 本规格三件套。
- `docs/decisions/AI_CHANGELOG.md` — 记录本次行为与验证结果。

### 路由变更

- 不新增或修改路由。

## 状态设计

```text
App
├── state: status
├── ref: mindMapRef
├── ref: filePathRef
└── action: handleExportMarkdown
    └── exportMarkdownOutlineFile(document, sourcePath)
        ├── chooseMarkdownExportPath(sourcePath)
        ├── serializeMarkdownOutline(document)
        └── writeTextFile(path, markdown)
```

- 导出不引入新的 React state。
- 继续复用 `status` 作为用户反馈。
- `filePathRef` 只用于推导默认导出文件名，不会在导出成功后被覆盖。

## 核心流程（伪代码）

### 流程1：树结构转 Markdown

```text
serializeMarkdownOutline(document):
  lines = []
  walk(document.root, depth = 0)
  return lines.join("\n") + "\n"

walk(node, depth):
  indent = "  ".repeat(depth)
  text = normalizeInlineText(node.text)
  lines.push(`${indent}- ${text}`)
  for child in node.children:
    walk(child, depth + 1)
```

### 流程2：导出文件

```text
handleExportMarkdown():
  path = await exportMarkdownOutlineFile(mindMapRef.current, filePathRef.current)
  if path is null:
    return
  updateStatus("已导出 Markdown 大纲")
```

### 流程3：默认文件名

```text
if sourcePath exists:
  defaultPath = replace sourcePath extension with ".md"
else:
  defaultPath = "mindmap-outline.md"
```

## 关键校验与边界

- 节点文本中的回车、换行、制表和多余空白要压平到单行，避免生成非法或难读的 Markdown 列表。
- 空文本节点仍输出列表项，不在导出时擅自删除节点。
- 导出忽略 `collapsed`，因为它只代表当前画布视图，不代表文档内容缺失。
- 导出成功后不更新最近文件列表，避免把 `.md` 输出文件混入 JSON 最近文件入口。
- 导出失败文案与保存失败文案分开，避免误导用户认为 JSON 文件流失败。

## 分步执行计划

- Step1：新增 Markdown 序列化纯函数与单元测试。
- Step2：在 `fileStorage.ts` 增加 `.md` 保存对话框和写文件逻辑。
- Step3：在 `App.tsx` 挂接工具栏导出按钮与状态提示。
- Step4：更新 `AI_CHANGELOG.md`。
- Step5：运行 `npm.cmd test` 与 `npm.cmd run build` 验证。

## 回滚与兼容

- 回滚策略：删除导出按钮和 `markdownOutline` 模块，恢复仅 JSON 文件流。
- 兼容策略：不修改 `MindMapDocument` 结构，不影响已有 `.json` 导图读写和旧文件兼容性。
