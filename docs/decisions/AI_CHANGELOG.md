# AI 变更日志

## 2026-09-02

- 刷新 `package-lock.json`，将构建期 `browserslist` 从 `4.28.4` 更新到 `4.28.8`，同步更新其浏览器数据依赖；未修改 `package.json`。
- 已验证 `npm run check`（9 个测试文件、90 个测试通过，TypeScript / Vite 生产构建通过）和 `npm audit`（0 个漏洞）。
- 已重新执行 `npm run tauri -- build`，release 应用本体、Windows MSI 和 NSIS 安装包均构建成功。
- 使用当前 `src-tauri/target/release` 构建产物完成关键桌面冒烟：启动/重启、新建、文件/编辑/视图/帮助菜单、模板列表、保存/打开、最近文件跨重启与失效清理、未保存取消/放弃、非法版本文件保护和截图模式进入/退出均通过。
- 已将关键冒烟结果写入 `docs/release-validation-checklist.md`；完整 S01–S24 尚未全部执行，空白项目仍需正式发布前补齐。冒烟产生的临时导图文件已清理。

## 2026-08-12

- 新增桌面菜单栏工具栏设计文档与 `docs/spec/202608121023-desktop-menu-toolbar` 规格三件套，将低频操作从顶部平铺按钮迁入 `文件`、`编辑`、`视图` 菜单。
- 新增 `src/components/MenuBar.tsx`：负责菜单互斥、文件菜单根页面、最近文件子列表和模板子列表；`Toolbar` 改为“菜单 + 文档标题 + 高频图标”结构。
- 顶栏高频按钮改为 `lucide-react` 开源图标：撤销、重做、展开全部、折叠全部、保存；图标按钮保留 `title`、`aria-label` 和禁用态。
- 文件菜单新增“退出”入口，通过既有未保存确认流程执行关闭；最近文件和模板入口迁移到文件菜单，数据流不变。
- 删除不再使用的 `RecentFilesMenu.tsx` 与 `TemplateMenu.tsx`，将最近文件和模板列表展示逻辑收敛到 `MenuBar`。
- 引入 `lucide-react@1.31.0`（ISC License）；同时通过 `npm audit fix` 更新 Vite 传递依赖 `postcss` / `nanoid` 到安全版本。
- 已验证 `npm run check`（9 个测试文件、90 个测试通过，TypeScript / Vite 生产构建通过）、`npm audit`（0 个漏洞），并通过 Chrome headless DOM 冒烟确认菜单栏、高频图标和 Lucide SVG 正常渲染。
- 修复菜单遮罩继承全局 `button:hover` 蓝色背景的问题：`.menu-backdrop` 现在在 hover / focus-visible 下保持透明，不再出现覆盖操作区上部的蓝条。
- 在菜单栏新增 `帮助` 菜单，提供节点编辑、画布操作、快速创建、拖拽整理、复制 / 剪切 / 粘贴、保存和撤销 / 重做的使用提示；同时移除画布左上角常驻快捷键提示。
- 已验证 `npm run check` 通过，并确认 `canvas-help` 相关 JSX 与样式已移除。

## 2026-07-12

- 新增 P3 工程质量补强设计与规格三件套，采用“测试基线 → 文件边界 → 组件拆分 → 工程门禁与审计”的风险优先顺序。
- 新增 `layout.test.ts`，覆盖单根、多层布局、父节点居中、连线端点、折叠隐藏数量及可见尺寸；扩充文档校验测试，覆盖非法 viewport、节点字段、children 和跨层级重复 ID。
- 文档校验现在以 O(n) 遍历拒绝重复节点 ID，避免查找、编辑、移动和连线目标出现歧义；文档版本和字段结构保持不变。
- 新增 `filePaths.ts`、`fileErrorMessages.ts` 及专项测试，将默认文件名、Markdown 路径推导和文件操作提示从 Tauri/UI 边界移出。
- 从 `App.tsx` 拆出工具栏、最近文件菜单、模板菜单、未保存确认框、备注面板、状态栏、节点视图和画布视图；文档、历史和跨区域状态仍由 `App` 单点编排。
- 新增 `npm run check`，统一执行 Vitest 与 TypeScript/Vite 生产构建；最终自动验证为 9 个测试文件、90 个测试全部通过，`npm audit` 为 0 个漏洞。
- Tauri capability 从默认权限集合收紧为事件监听、窗口标题/销毁、打开/保存对话框和文件读写命令；`tauri build --no-bundle` 成功编译 release 应用本体，进程级启动冒烟通过。完整安装器阶段因外部 WiX 下载 300 秒超时未完成，需在正式发布环境重试安装包构建。

## 2026-07-11

- 新增 `docs/spec/202607112307-screenshot-friendly-mode` 规格三件套和截图模式设计记录，明确只读展示、临时构图视口、自动淡出退出提示及不做图片导出的范围。
- 新增 `ScreenshotModeExit` 组件，并在主应用工具栏接入“截图模式”：模式内隐藏工具栏、状态栏、画布提示、缩放控件、节点编辑控件、选中态、备注提示和备注侧栏，保留节点、连线与折叠结果。
- 截图模式从文档视口复制临时视口，允许滚轮缩放和 `Ctrl + 拖拽` 平移；退出时丢弃临时构图，因此文件路径、文档视口、未保存状态、撤销 / 重做历史和最近文件均不受影响。
- 右上角“退出截图模式 · Esc”胶囊进入后自动淡出，鼠标活动时重新显示，悬停或聚焦时保持可见；`Esc` 在截图模式下优先退出并阻止编辑快捷键。
- README、后续路线图和发布验证清单已同步截图友好模式；路线图将 P2 标记为完成，并把工程质量补强调整为下一阶段重点。
- 已验证 `npm test`（6 个测试文件、50 个测试通过）、`npm run build` 和 `npm audit`（0 个漏洞）；Edge 自动化视觉冒烟确认编辑 UI 隐藏、退出提示淡出、临时缩放生效，并在 `Esc` 退出后恢复原视口和状态栏内容。
- 完成文档基线治理：更新 `README.md`、`docs/release-validation-checklist.md` 和 `docs/next-work-roadmap.md`，同步 Markdown 导出、模板 / 示例导图、最近文件、节点复制 / 剪切 / 粘贴、批量展开 / 折叠和备注侧栏效率等已实现能力；路线图将 P1 标记为完成，并将截图友好模式明确为下一项功能。
- README 与发布清单的 Cargo 路径说明统一为 PowerShell 的 `$env:USERPROFILE\.cargo\bin` 和 Git Bash 的 `$HOME/.cargo/bin`，移除包含个人用户名的硬编码路径。
- 为 MVP 需求规格和初始设计文档追加状态注记：保留其原始范围语境，并指出 Markdown 大纲导出已由后续规格实现；未修改其余历史非目标。
- 新增 `docs/superpowers/specs/2026-07-11-documentation-baseline-governance-design.md`，记录当前事实来源、历史文档注记边界和本轮验证标准。
- 已验证 Markdown 链接、过期 Markdown 非目标表述和硬编码 Rust 用户路径的文档搜索结果，以及 `git diff --check`。
- 新增 `docs/spec/202607111623-template-example-files` 规格三件套，明确内置模板 / 示例导图的范围、工具栏入口、未保存确认复用边界，以及首版不做模板引擎、启动页和用户自定义模板。
- 新增 `src/lib/templateDocuments.ts` 与 `src/lib/templateDocuments.test.ts`，提供 4 个高频模板和 1 个功能示例导图；模板源数据复用现有 `MindMapDocument` 结构，每次创建都会为非根节点重新生成 ID，并校验示例包含备注和折叠分支。
- 调整 `src/App.tsx` 和 `src/styles/app.css`：工具栏新增“模板”下拉入口，模板选择会复用现有未保存确认流程，并在创建后重置历史记录、选中根节点、清空文件路径与应用内剪贴板；生成的模板导图不会写入最近文件列表，只有实际保存为 JSON 后才进入最近文件。
- 新增 `docs/spec/202607111608-markdown-outline-export` 规格三件套，明确 Markdown 大纲导出的范围、默认不导出备注、忽略折叠态和文件流边界。
- 新增 `src/lib/markdownOutline.ts` 与 `src/lib/markdownOutline.test.ts`，把导图树序列化为 Markdown 无序层级列表；节点文本中的换行和多余空白会被压平成单行，导出始终覆盖完整树结构。
- 调整 `src/lib/fileStorage.ts` 和 `src/App.tsx`：工具栏新增“导出 Markdown”入口，导出时通过 Tauri 保存对话框写入 `.md` 文件，默认沿用当前 JSON 文件名的基名；导出成功或失败只更新状态提示，不修改未保存状态、当前 JSON 文件路径或最近文件列表。
- 新增 `docs/spec/202607111529-note-sidebar-efficiency` 规格三件套，明确备注侧栏折叠、拖拽调宽、运行期 UI 状态边界和验证要求。
- 调整 `src/App.tsx` 和 `src/styles/app.css` 的备注侧栏：侧栏展开时支持从标题区收起，左侧手柄支持无预设上限地拖拽调宽；隐藏备注时画布会占满工作区，不再保留固定右侧空列。
- 备注侧栏交互补充无选中态：点击画布空白处会取消当前节点选中并自动隐藏备注侧栏；无选中时工具栏“显示备注”入口禁用，节点级键盘操作和复制 / 剪切 / 粘贴目标也不会再隐式退回根节点。
- 保持备注侧栏开关和宽度为运行期 UI 状态，不写入导图 JSON，不进入撤销 / 重做历史，也不标记未保存。
- 已验证 `npm.cmd test` 和 `npm.cmd run build`。
- 新增 `docs/spec/202607111255-node-copy-cut-paste` 规格三件套，明确节点复制 / 剪切 / 粘贴的范围、快捷键入口、应用内剪贴板模型、非法目标约束、历史协同行为与验证要求。
- 新增 `docs/superpowers/specs/2026-07-11-node-copy-cut-paste-design.md` 设计文档，沉淀首版仅支持应用内剪贴板、`Ctrl+C` / `Ctrl+X` / `Ctrl+V`、粘贴为当前选中节点子节点的交互决策。
- 在 `src/lib/tree.ts` 新增子树克隆、复制粘贴和剪切粘贴纯函数：粘贴时会为整棵新子树重新生成全部节点 ID，`cut` 会阻止粘贴到原后代节点下，并在源节点已不存在时降级为复制粘贴。
- 在 `src/App.tsx` 接入应用内剪贴板状态和节点级快捷键：非输入态下支持 `Ctrl+C`、`Ctrl+X`、`Ctrl+V`，输入框和备注文本域中继续保留原生复制 / 剪切 / 粘贴行为；新建或打开导图时会清空应用内剪贴板，避免跨文档残留。
- 在 `src/lib/tree.test.ts` 补充复制 / 剪切 / 粘贴相关纯逻辑测试，覆盖 ID 重生、结构保留、追加顺序、折叠目标自动展开、根节点剪切限制、非法目标拒绝和剪切降级路径。
- 已验证 `npx vitest run src/lib/tree.test.ts`、`npm test` 和 `npm run build`。
- 新增 `docs/spec/202607111600-drag-reorder-refinement` 规格三件套，明确拖拽整理体验细化的范围、目标命中策略、过程提示、误触控制和验证要求。
- 新增 `src/lib/dragDrop.ts` 与 `src/lib/dragDrop.test.ts`，把拖拽落点判断与最近目标吸附逻辑抽为纯函数，覆盖三段落点、邻近命中、近目标优先和远距离拒绝场景。
- 调整 `src/App.tsx` 的拖拽目标识别方式：不再只依赖 `elementFromPoint` 精确命中，而是基于页面可见节点矩形计算最近合法目标，并排除拖拽源节点及其全部后代。
- 调整 `src/App.tsx` 和 `src/styles/app.css` 的拖拽反馈：新增拖拽过程提示条、目标节点落点角标、源节点拖拽态和整体弱化效果；拖拽正式开始后临时隐藏快速创建按钮，减少视觉干扰和误触顾虑。
- 已验证 `npx vitest run src/lib/dragDrop.test.ts`、`npm test` 和 `npm run build`。

## 2026-07-06

- 新增 `docs/spec/202607061953-release-validation-checklist` 规格三件套，明确发布验证清单的目标、命令、版本号同步、安装包产物确认、手动冒烟用例、验证记录和不做事项。
- 新增 `docs/release-validation-checklist.md` 作为每次手动发布 Windows 安装包前的固定执行入口，覆盖环境确认、`npm test`、`npm run build`、`npm audit`、`npm run tauri -- build`、Cargo PATH 处理、MSI / NSIS 产物检查、核心冒烟用例和发布记录模板。
- 在 README 文档区域补充发布验证清单入口，并修正 MVP spec 三件套的旧路径链接；本轮仅文档变更，未修改应用运行代码。

## 2026-07-03

- 修复鼠标滚轮缩放锚点：滚轮缩放现在会以鼠标所在画布位置为中心，同步调整视口偏移，避免导图内容在缩放时从鼠标下方漂移；已验证 `npm run build` 和 `npm test`。
- 调整画布平移交互：必须按住 `Ctrl` 再用鼠标左键拖拽，且支持从画布背景、导图内容层或 SVG 空白处启动平移；未按住 `Ctrl` 时画布保持默认光标，按住后才显示可拖拽光标；修复平移时画布提示和缩放文字可能被选中的问题。
- 新增 `docs/spec/202607031807-orthogonal-edge-lines` 规格三件套，明确父子节点连线从曲线改为 `横 → 竖 → 横` 的中点直角折线。
- 实现直角连线渲染：SVG path 改为基于父子节点中点 x 坐标的横平竖直折线，不改变布局算法或文档格式。
- 新增 `docs/spec/202607031758-connector-collapse-button` 规格三件套，明确折叠按钮移出节点内部、显示在节点右侧出口连线附近，并与快速创建按钮避让。
- 实现连线折叠按钮：有子节点的节点在右侧外部显示折叠控件，展开态显示 `-`，折叠态显示隐藏后代数量；节点折叠时隐藏右侧快速创建子节点按钮，避免与隐藏数量混淆；已验证 `npm test` 和 `npm run build`。
- 新增 `docs/spec/202607031727-quick-node-create-buttons` 规格三件套，明确节点右侧/上部/底部悬停快速创建按钮、根节点无同级按钮、创建后不自动进入文本编辑和验证计划。
- 实现快速创建节点按钮：悬停节点右侧热区显示 `+` 添加子节点，悬停非根节点上部热区显示 `+` 前置添加同级节点，悬停非根节点底部热区显示 `+` 后置添加同级节点，新节点会被选中并保持非编辑状态。
- 补充前置同级插入纯逻辑测试；已验证 `npm test` 和 `npm run build`。
- 修复快速创建按钮透明热区可能拦截非根节点折叠按钮的问题，折叠按钮现在会阻止指针事件冒泡并保持更高层级。
- 新增 `docs/spec/202607031634-bulk-expand-collapse` 规格三件套，明确批量展开/折叠的全局范围、工具栏入口、根节点保持展开规则和验证计划。
- 实现批量展开/折叠：工具栏新增“展开全部”和“折叠全部”按钮，操作会进入现有撤销/重做、未保存状态和保存流程。
- 补充批量展开/折叠纯逻辑测试，覆盖全部展开、非根节点折叠和只有根节点时的安全行为；已验证 `npm test` 和 `npm run build`。
- 新增 `docs/spec/202607031520-recent-files-list` 规格三件套，明确最近文件列表的范围、交互、失效项清理策略和本地持久化方案。
- 实现最近文件列表：成功打开、保存和另存为后会记录文件路径，工具栏新增“最近文件”入口，可直接重新打开近期导图。
- 最近文件列表改为本地持久化并自动去重、按最近使用排序、最多保留 8 项；读取失败的失效路径会在再次打开时自动移除。
- 补充最近文件面板的空白区域关闭交互，点击工具栏外部或画布空白处会自动收起下拉列表。
- 新增最近文件纯逻辑测试；已验证 `npm test` 和 `npm run build`。

## 2026-06-30

- 新增 `docs/spec/202606301019-data-safety-baseline` 规格三件套，明确 P0-A 数据安全最小闭环的撤销/重做、按钮式保存确认、坏文件保护和窗口标题状态方案。
- 实现 P0-A 数据安全最小闭环：新增 50 步撤销/重做历史、工具栏撤销/重做按钮、按钮式未保存确认弹窗、打开/保存错误保护提示，以及系统窗口标题的文件名和未保存状态同步。
- 修复 Tauri 窗口关闭事件在无未保存更改时可能被拦截后无响应的问题；关闭监听现在只在存在未保存更改时注册，确认关闭前会先卸载监听器再销毁窗口。
- 新增历史管理纯函数测试；已验证 `npx vitest run src/lib/history.test.ts`、`npm run build` 和 `npm test`。

## 2026-06-29

- 新增轻量导图产品设计，以及 `docs/spec/lightweight-mindmap` 需求、接口、实施三件套。
- 实现 Tauri + React + TypeScript 的 Windows 桌面 MVP 骨架。
- 新增固定右向树编辑、键盘创建节点、删除、拖拽移动、折叠/展开、备注、视图状态，以及 JSON 文件打开/保存接入。
- 新增树操作和文档校验的聚焦单元测试。
- 已验证 `npm test`、`npm run build`、`npm audit` 和 `npm run tauri -- build`；Windows MSI 与 NSIS 安装包生成成功。
- 修复 release 版保存/打开 JSON 文件所需的 Tauri fs 读写权限，确保文件对话框授权路径可被 `readTextFile` 和 `writeTextFile` 使用。
- 将节点拖拽从原生 HTML5 drag/drop 改为指针驱动交互，补充目标高亮，提升 Tauri/WebView 中调整层级和顺序的稳定性。
