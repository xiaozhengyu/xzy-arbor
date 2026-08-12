# XZY Arbor

XZY Arbor 是一个轻量级右侧导图桌面应用，用于替代较重的 MindManager 基础导图场景。第一版专注固定右向树结构：中心主题在左侧，所有分支向右展开。

## 功能

- 固定右向树导图布局
- 节点创建、重命名、删除
- 键盘操作：`Enter` 新建同级节点，`Tab` 新建子节点，`Delete` 删除节点
- 鼠标悬停快速创建子节点或同级节点，拖拽可调整同级顺序或父子关系
- 分支折叠与展开、批量展开与折叠，以及折叠后代数量提示
- 节点子树的应用内复制、剪切和粘贴
- 纯文本备注侧栏，支持收起和拖拽调宽
- 桌面式菜单栏收纳文件、编辑、视图和帮助内容，顶栏保留撤销、重做、展开全部、折叠全部和保存图标
- 以鼠标位置为锚点的画布缩放，以及 `Ctrl + 鼠标拖拽` 平移
- 截图友好模式：隐藏编辑界面后可临时缩放和平移构图，并通过浮动按钮或 `Esc` 退出
- JSON 导图的新建、保存、另存为和打开，以及最近文件列表
- 将完整导图导出为 Markdown 层级列表（首版不导出备注）
- 4 个内置模板（项目计划、会议记录、读书笔记、问题拆解）和 1 个示例导图
- 撤销 / 重做、未保存更改提示、坏文件打开保护和保存失败保护

## 技术栈

- Tauri 2
- React 19
- TypeScript
- Vite
- Vitest

## 环境要求

- Node.js 22+
- npm 10+
- Rust/Cargo
- Windows WebView2 Runtime

如果 PowerShell 找不到 `cargo`，可临时补充 Rust 默认路径：

```powershell
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
```

## 安装依赖

```bash
npm install
```

## 本地开发

运行前端开发服务器：

```bash
npm run dev
```

运行 Tauri 桌面开发模式：

```bash
npm run tauri -- dev
```

如果 PowerShell 找不到 `cargo`，可先临时补充 Rust 默认路径：

```powershell
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
npm run tauri -- dev
```

Git Bash 可使用：

```bash
PATH="$HOME/.cargo/bin:$PATH" npm run tauri -- dev
```

## 构建

构建前端：

```bash
npm run build
```

构建 Windows 桌面安装包：

```bash
npm run tauri -- build
```

如果 PowerShell 找不到 `cargo`，可临时补充 Rust 默认路径：

```powershell
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
npm run tauri -- build
```

Git Bash 可使用：

```bash
PATH="$HOME/.cargo/bin:$PATH" npm run tauri -- build
```

构建成功后，安装包会生成在：

```text
src-tauri/target/release/bundle/
```

## 测试

运行单元测试：

```bash
npm test
```

检查依赖漏洞：

```bash
npm audit
```

## 文档

- 产品设计：`docs/superpowers/specs/2026-06-29-lightweight-mindmap-design.md`
- 需求规格：`docs/spec/202606291633-mvp-version/01_requirement.md`
- 接口契约：`docs/spec/202606291633-mvp-version/02_interface.md`
- 实施方案：`docs/spec/202606291633-mvp-version/03_implementation.md`
- 发布验证清单：`docs/release-validation-checklist.md`
- 后续工作路线图：`docs/next-work-roadmap.md`
- 变更审计：`docs/decisions/AI_CHANGELOG.md`

## 文件格式

导图保存为 JSON 文件，结构示例：

```json
{
  "version": 1,
  "root": {
    "id": "root",
    "text": "中心主题",
    "note": "",
    "collapsed": false,
    "children": []
  },
  "viewport": {
    "x": 0,
    "y": 0,
    "zoom": 1
  }
}
```

第一版不保存节点坐标，导图布局由树结构和折叠状态实时计算。

## 非目标

当前暂不支持：

- 自由画布
- 图片或 SVG 导出
- 云同步或多人协作
- 多标签页
- 主题样式编辑、图标、附件和富文本备注
- 插件系统
- macOS 或 Linux 打包
