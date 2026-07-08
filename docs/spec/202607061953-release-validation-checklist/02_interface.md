# 发布验证清单接口契约

## 文档入口契约

发布验证固定入口：

```text
docs/release-validation-checklist.md
```

该文档面向人工执行，必须包含以下一级或二级区域：

- 发布前环境确认。
- 版本号确认。
- 自动检查命令。
- Windows 安装包产物确认。
- 手动冒烟用例。
- 发布验证记录模板。
- 失败处理原则。

## 版本号契约

当前项目有两个需要同步的版本号来源：

```text
package.json -> version
src-tauri/tauri.conf.json -> version
```

约束：

- 两处版本号必须完全一致。
- 发布产物文件名中的版本号必须与 `src-tauri/tauri.conf.json` 的版本一致。
- 如果后续增加其他版本来源，应先更新本清单和本接口契约。

## 命令契约

发布前自动检查按以下顺序执行：

```bash
npm test
npm run build
npm audit
npm run tauri -- build
```

通过标准：

- `npm test`：所有单元测试通过。
- `npm run build`：TypeScript 与 Vite 构建通过。
- `npm audit`：无未处理的阻断级安全问题；若存在告警，需要在验证记录中写明处理结论。
- `npm run tauri -- build`：Tauri Windows 打包成功，生成预期安装包产物。

Cargo PATH 边界：

- 如果当前 shell 可以找到 `cargo`，直接运行 `npm run tauri -- build`。
- 如果当前 shell 找不到 `cargo`，清单需要提供 Windows 默认 Rust 安装路径的临时 PATH 示例。

## 产物契约

当前 `src-tauri/tauri.conf.json` 中 `bundle.targets` 为 `all`。Windows release 验证至少确认以下目录：

```text
src-tauri/target/release/bundle/msi/
src-tauri/target/release/bundle/nsis/
```

当前版本 `0.1.0` 的预期命名示例：

```text
src-tauri/target/release/bundle/msi/XZY Arbor_0.1.0_x64_en-US.msi
src-tauri/target/release/bundle/nsis/XZY Arbor_0.1.0_x64-setup.exe
```

约束：

- 产物文件必须存在且文件大小非 0。
- 文件名中的版本号必须与待发布版本一致。
- 如果 Tauri 输出了额外产物，可以记录但不作为第一版阻断项。
- 如果 bundle 目标或命名规则变化，应同步更新清单。

## 手动冒烟契约

手动冒烟以安装后的 release 应用为主。如果尚未安装，可直接启动本次构建生成的安装包完成安装后验证。

每条冒烟用例至少记录：

```text
编号 | 场景 | 期望结果 | 结果 | 备注
```

结果取值：

- `通过`
- `失败`
- `跳过`

`跳过` 必须在备注中说明原因。

## 发布验证记录契约

每次 release 建议按清单模板记录：

```text
日期：
执行人：
分支 / commit：
版本号：
命令结果：
产物路径：
手动冒烟结果：
遗留问题：
结论：
```

结论取值：

- `可发布`
- `暂缓发布`

第一版不强制固定记录目录。若后续发布频率提高，可新增 `docs/release-records/` 或自动化脚本。

## 失败处理契约

- 任一自动检查命令失败，默认暂缓发布。
- 安装包产物缺失、大小为 0 或版本号不一致，默认暂缓发布。
- 核心手动冒烟失败，默认暂缓发布。
- 非核心问题可以继续发布，但必须在验证记录中写明影响范围和后续处理计划。

## SQL 影响

本功能不涉及 SQL、数据库表结构、索引、迁移脚本或初始化脚本变更。
