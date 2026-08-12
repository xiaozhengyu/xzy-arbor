# XZY Arbor 发布验证清单

本文是每次手动发布 Windows 桌面安装包前的固定检查入口。目标是确认当前代码、版本号、安装包产物和核心用户路径都处于可发布状态。

## 1. 发布前环境确认

- 当前工作区没有无关未提交改动，或已经明确哪些改动属于本次发布。
- Node.js 版本满足 README 要求：Node.js 22+。
- npm 版本满足 README 要求：npm 10+。
- Rust / Cargo 可用。
- Windows WebView2 Runtime 可用。
- 依赖已安装；如果不确定，先执行 `npm install`。

建议记录当前分支和 commit：

```bash
git branch --show-current
git rev-parse --short HEAD
git status --short
```

## 2. 版本号确认

确认以下两个版本号完全一致：

```text
package.json -> version
src-tauri/tauri.conf.json -> version
```

当前版本示例：

```text
0.1.0
```

如果任一版本号需要调整，先同步修改两处，再重新执行后续验证。

## 3. 自动检查命令

按顺序执行：

```bash
npm run check
npm audit
npm run tauri -- build
```

通过口径：

- `npm run check`：所有单元测试、TypeScript 检查与 Vite 生产构建通过。
- `npm audit`：无未处理的阻断级安全问题；如有告警，在发布记录中写明处理结论。
- `npm run tauri -- build`：Tauri 打包成功，生成 Windows 安装包。

如果 PowerShell 找不到 `cargo`，可临时补充 Rust 默认路径后重试：

```powershell
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
npm run tauri -- build
```

如果使用 Git Bash，可使用：

```bash
PATH="$HOME/.cargo/bin:$PATH" npm run tauri -- build
```

## 4. Windows 安装包产物确认

确认以下目录存在本次构建产物：

```text
src-tauri/target/release/bundle/msi/
src-tauri/target/release/bundle/nsis/
```

当前版本 `0.1.0` 的预期文件名示例：

```text
src-tauri/target/release/bundle/msi/XZY Arbor_0.1.0_x64_en-US.msi
src-tauri/target/release/bundle/nsis/XZY Arbor_0.1.0_x64-setup.exe
```

检查项：

- MSI 文件存在且大小非 0。
- NSIS 安装程序存在且大小非 0。
- 文件名中的版本号与 `src-tauri/tauri.conf.json` 一致。
- 文件时间符合本次构建时间。

可用命令：

```powershell
Get-ChildItem src-tauri\target\release\bundle -Recurse | Select-Object FullName,Length,LastWriteTime
```

## 5. 手动冒烟用例

优先安装本次 release 产物后验证。每条记录结果为 `通过`、`失败` 或 `跳过`；跳过必须写原因。

| 编号 | 场景 | 期望结果 | 结果 | 备注 |
| --- | --- | --- | --- | --- |
| S01 | 启动应用 | 应用正常打开，默认导图可见，无错误弹窗 |  |  |
| S02 | 新建导图 | 可创建空白导图，根节点可见，状态清晰 |  |  |
| S03 | 鼠标快速创建节点 | 悬停节点后可用按钮创建子节点；非根节点可创建前置 / 后置同级 |  |  |
| S04 | 编辑节点文本 | 节点文本可进入编辑并保存显示 |  |  |
| S05 | 编辑备注 | 选中节点后可编辑纯文本备注，切换节点后备注状态正确 |  |  |
| S06 | 单分支折叠 / 展开 | 连线附近折叠按钮可折叠和展开分支，隐藏数量显示合理 |  |  |
| S07 | 全局展开 / 折叠 | 工具栏展开全部、折叠全部可用，根节点保持展开 |  |  |
| S08 | 拖拽调整结构 | 可调整同级顺序，也可移动到其他父节点下；非法移动被阻止 |  |  |
| S09 | 撤销 / 重做 | 创建、编辑、拖拽、折叠等操作可撤销和重做 |  |  |
| S10 | 画布缩放和平移 | 滚轮缩放以鼠标位置为锚点；按住 Ctrl 拖拽可平移画布 |  |  |
| S11 | 保存和另存为 | 可保存为 JSON 文件；另存为后窗口标题和未保存状态正确 |  |  |
| S12 | 打开文件 | 可打开刚保存的 JSON 导图，结构、备注、折叠和视口状态正确 |  |  |
| S13 | 最近文件 | 成功打开或保存后出现在最近文件中，点击可重新打开 |  |  |
| S14 | 最近文件失效清理 | 删除或移动最近文件后再点击该项，当前导图不被替换，失效项被移除 |  |  |
| S15 | 未保存更改确认 | 有未保存更改时执行新建 / 打开 / 关闭，保存、放弃、取消路径符合预期 |  |  |
| S16 | 坏文件保护 | 打开非法 JSON 或非法导图结构时提示失败，当前导图不被替换 |  |  |
| S17 | 节点复制 / 剪切 / 粘贴 | 复制或剪切节点子树后可粘贴为当前选中节点的子节点；剪切不能粘贴到原后代节点下 |  |  |
| S18 | 备注侧栏效率 | 侧栏可收起、可拖拽调宽；无选中节点时备注入口禁用 |  |  |
| S19 | Markdown 导出 | 可将完整树导出为 `.md` 层级列表；折叠分支仍完整导出，备注不写入文件 |  |  |
| S20 | 模板与示例导图 | 可创建 4 个内置模板和 1 个示例导图；有未保存更改时复用确认流程 |  |  |
| S21 | 截图友好模式 | 进入后隐藏编辑界面和选中态，可临时缩放 / 平移；退出提示自动淡出并可由鼠标唤回，`Esc` 退出后原视口、未保存状态和历史不变 |  |  |
| S22 | 重复 ID 文件保护 | 打开包含任意层级重复节点 ID 的导图时提示文件非法，当前导图不被替换 |  |  |
| S23 | 桌面菜单栏 | 文件 / 编辑 / 视图菜单可打开且互斥；最近文件和模板从文件菜单进入；高频图标带 tooltip 和禁用态；文件菜单退出复用未保存确认 |  |  |
| S24 | 帮助菜单与画布提示 | 帮助菜单显示使用提示；画布左上角不再显示常驻快捷键文字 |  |  |

## 6. 发布验证记录模板

每次正式发布建议复制以下模板保存到发布记录或发布说明中。

```text
日期：
执行人：
分支：
commit：
版本号：

自动检查：
- npm run check：
- npm audit：
- npm run tauri -- build：

产物：
- MSI：
- NSIS：

手动冒烟：
- 通过：
- 失败：
- 跳过：

遗留问题：

结论：可发布 / 暂缓发布
```

## 7. 失败处理原则

- 任一自动检查命令失败，默认暂缓发布。
- 安装包缺失、大小为 0、版本号不一致或产物时间异常，默认暂缓发布。
- S01、S11、S12、S15、S16、S17、S18、S19、S20、S22 任一失败，默认暂缓发布。
- 其他冒烟失败可按影响范围决定是否暂缓，但必须记录原因和后续处理计划。
- 如果发布配置、bundle target 或产物命名发生变化，同步更新本文和对应 spec。
