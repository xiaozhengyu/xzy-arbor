# 发布验证清单实施方案

## 模块边界

本轮只补发布验证文档，不改变应用运行逻辑。

涉及范围：

- `docs/spec/202607061953-release-validation-checklist/`
- `docs/release-validation-checklist.md`
- `README.md`
- `docs/decisions/AI_CHANGELOG.md`

不涉及范围：

- `src/` 前端运行代码。
- `src-tauri/` Rust 代码与 Tauri 配置。
- `package.json` 脚本。
- 数据库、SQL、升级脚本或初始化脚本。

## 文件变更

### 1. 新增规格三件套

新增：

- `01_requirement.md`
- `02_interface.md`
- `03_implementation.md`

内容分别覆盖：

- 为什么需要发布验证清单。
- 清单入口、版本号、命令、产物、冒烟和记录模板契约。
- 文档落地步骤、验证方式和后续扩展边界。

### 2. 新增固定清单入口

新增：

```text
docs/release-validation-checklist.md
```

清单结构：

- 发布前环境确认。
- 版本号确认。
- 自动检查命令。
- Cargo PATH 处理。
- Windows 安装包产物确认。
- 手动冒烟用例表。
- 发布验证记录模板。
- 失败处理原则。

### 3. 更新 README 文档入口

在 README 的文档区域补充发布验证清单链接，让后续发布前可以从项目主页直接找到清单。

### 4. 更新 AI 变更日志

在 `docs/decisions/AI_CHANGELOG.md` 中新增 2026-07-06 记录，说明已补齐发布验证规格和固定清单入口。

## 实施步骤

1. 检查现有 README、路线图、Tauri 配置和已有 spec 样式。
2. 新建 `docs/spec/202607061953-release-validation-checklist/`。
3. 编写需求规格，明确目标、范围、验收标准和不做事项。
4. 编写接口契约，固化命令、版本、产物、冒烟记录和失败处理。
5. 编写实施方案，限定文档变更范围。
6. 新增 `docs/release-validation-checklist.md`。
7. 在 README 中补充清单入口。
8. 更新 AI_CHANGELOG。
9. 自查文档链接、路径和版本号示例是否一致。

## 验证计划

### 文档自查

- 确认 spec 三件套均存在。
- 确认 `docs/release-validation-checklist.md` 存在。
- 确认清单中的命令与 `package.json` scripts 一致。
- 确认清单中的版本号来源与 `src-tauri/tauri.conf.json` 一致。
- 确认清单中的安装包目录与当前 Tauri 输出目录一致。
- 确认 README 链接路径正确。
- 确认 AI_CHANGELOG 已记录。

### 命令验证

本轮是文档变更，不要求立即执行完整发布验证。后续真正 release 前，应按清单执行：

- `npm test`
- `npm run build`
- `npm audit`
- `npm run tauri -- build`

## 风险与应对

- **清单过重导致执行成本高**：第一版只保留当前核心命令和最小手动冒烟路径，不纳入完整回归测试。
- **清单过轻导致遗漏关键风险**：将文件安全、最近文件、坏文件保护和未保存确认列入必跑冒烟项。
- **版本号规则遗忘**：在接口契约和清单中重复明确 `package.json` 与 `src-tauri/tauri.conf.json` 需要同步。
- **后续打包配置变化**：要求 bundle 目标或产物命名变化时同步更新清单。

## 不做事项

- 不新增发布脚本。
- 不新增 CI。
- 不执行正式打包发布。
- 不修改应用代码。
- 不修改 Tauri 配置。
- 不引入依赖。
