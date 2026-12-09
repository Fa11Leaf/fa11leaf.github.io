# 项目规范化记录

日期：2026-10-27。范围：项目目录与版本控制约定；不包含业务重构或部署。

## 基线与采用规则

项目根目录：`D:/Fa11Leaf/Work/fa11leaf.github.io`。
开始时 `git status --short` 为空，20 个已跟踪文件；依赖、缓存、构建产物未被跟踪。
依据本地 `astro.config.mjs`、`package.json`、现有导入和路由保持有效结构；未声称核实外部最新规范。
自有目录采用英文 ASCII、小写命名；保留框架路径与组件文件名。
排除 `.git/`、`node_modules/`、`.astro/`、`dist/` 的内部结构，不遍历外部链接。

## 现状与目标

现有 `src/{assets,components,content,layouts,pages,styles}`、`public/`、`.github/workflows/` 原位保留。
根目录保留包清单、锁文件、构建配置、README 和 LICENSE。
新增 `.editorconfig`；新增 `docs/normalization/` 保存报告、空迁移映射和双进度。
无目录移动、无文件重命名、无导入或页面内容修改。

## Git 与编辑约定

- 忽略依赖、构建产物、Astro 缓存、覆盖率、日志、系统和编辑器临时文件。
- 忽略 `.env` 及其变体；允许脱敏的 `.env.example`、`.env.sample` 及带环境名称的模板。
- 允许共享 VS Code 的 settings/extensions/tasks/launch 配置，其余本地配置忽略。
- 保留 `package-lock.json`、源码、图片、文章和项目文档的版本控制。
- UTF-8、LF、两空格缩进、文件末尾换行；Markdown 保留有意的行尾空格。
- `.gitignore` 不会使已跟踪文件停止跟踪；本次检查没有发现已跟踪且被新规则忽略的文件。

## 需求、任务与验收

| 需求 | 任务 | 验收 | 判定条件 |
| --- | --- | --- | --- |
| NORM-REQ-001 目录规范 | NORM-TASK-001 检查并保留有效布局 | NORM-ACC-001 | 自有目录中文名称及命名违规为 0 |
| NORM-REQ-001 目录规范 | NORM-TASK-001 | NORM-ACC-002 | 无文件丢失或非授权覆盖，映射明确 |
| NORM-REQ-001 目录规范 | NORM-TASK-001 | NORM-ACC-003 | 无迁移导致的失效引用 |
| NORM-REQ-002 Git 与编辑规范 | NORM-TASK-002 配置与验证 | NORM-ACC-004 | 构建成功，忽略与保留路径检查通过 |
| NORM-REQ-003 可交接记录 | NORM-TASK-003 报告与双进度 | NORM-ACC-005 | JSON 可解析，双进度 revision 和时间一致 |

## 验证与限制

使用 `git check-ignore -q --no-index` 验证 16 个应忽略路径和 12 个应保留路径，全部通过。
`git ls-files -ci --exclude-standard` 无输出；`git diff --check` 通过。
构建结果和环境见 progress-ai.json 与 progress-human.md。
本次是规范化自测，不代表独立业务验收或线上发布验证。

## 回退

对照 `git diff` 逐项恢复 `.gitignore` 与 README 的本次修改；仅移除本次新增的 `.editorconfig` 和规范化记录。
若文件已被用户或其他进程再次修改，先核对差异。无路径需要逆向迁移；不使用全库 reset/clean。
