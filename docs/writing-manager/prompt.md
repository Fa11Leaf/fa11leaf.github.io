# 本地写作管理工具：执行策划

版本 1.0；日期 2026-10-29；状态：策划，尚未开发。

## 1. 目标、基线与范围

你是执行开发者。实现“Astro 博客前台 + Vue 3 写作管理界面 + 本地发布服务 + GitHub Actions”，交付可运行代码、使用说明、测试证据及双进度。本文可独立交接，不依赖聊天或技能文件。只有收到开发指令后实施；本策划不授权向真实仓库发布测试内容。

现有博客：D:/Fa11Leaf/Work/fa11leaf.github.io。Astro 静态输出；文章位于 src/content/posts；目前一篇文章；配置声明 astro ^7.3.5。2026-10-27 曾在 Node v24.21.0/npm 11.19.0 下构建成功，执行时重新核实锁文件和环境。当前存在尚未提交的规范化配置与文档，不能覆盖或混入发布提交。

已确认：保留 Astro；新增 Vue 3 管理界面、本地服务、Git 发布与 Actions 部署。规划默认：Windows 单用户、浏览器界面、Node.js 服务、Markdown 编辑、无数据库。独立工具目录建议 D:/Fa11Leaf/Work/weblog-manager，最终路径在开发时核实写入权限；不因目录不可写将工具静默塞入博客或移动博客根目录。

首版：文章列表与编辑、私密草稿、图片插入、预览、发布校验、明确文件提交、推送、部署追踪。暂不包含桌面安装包、公网后台、多用户、多设备同步、富文本往返转换、自动解决合并冲突、视频上传或转码。已有文章 HTML 和外部视频链接需保留，不擅自删除。

## 2. 结构与内容协议

工具作为独立项目：apps/web（Vue 3 + Vite + TypeScript）、apps/server（Node.js + TypeScript）、packages/shared（接口与数据校验）、tests、docs。使用 npm workspace 与单一锁文件；具体版本开发时核实兼容性并锁定，不默认全部升级到最新。

本地数据根默认 %LOCALAPPDATA%/Fa11Leaf/WeblogManager，可配置：drafts 保存草稿；assets 保存未发布附件；jobs 保存发布状态；publish-repo 为专用完整 clone；preview 保存隔离预览副本。数据目录必须在所有公开 Git 仓库之外。不复用用户开发目录作为发布副本；不复用共享索引的工作区操作。

单一事实来源：已发布版本来自 Git；未发布编辑来自本地草稿。每份草稿记录 id、slug、baseCommit、baseContentHash、revision、title、description、pubDate、tags、body、attachments、updatedAt。现有文章导入时保存原始 Markdown，未知元数据保留；未修改正文不得格式化。保存采用临时文件与原子替换，保留上一版本，服务重启后可恢复；并发编辑用 revision 检查，拒绝覆盖较新版本。

新文章 slug 为稳定小写 ASCII kebab-case，创建时检查重复、Windows 保留名和路径穿越；发布后标题变化不修改 slug。输出 src/content/posts/<slug>.md；元数据兼容现有 title/description/pubDate/tags/draft，日期按 YYYY-MM-DD 校验，不因时区偏移一天。私密草稿绝不写进发布仓库，draft 字段不代表仓库内容私密。

新图片发布到 public/media/posts/<slug>/<唯一文件名>，正文使用 /media/posts/... 引用；保留旧文章现有资源路径。首版允许 JPEG/PNG/WebP/GIF，单文件默认上限 10 MiB（产品默认值，可配置，并非平台限制），核实文件内容而非只看扩展名。附件清单随文章同次提交，不自动删除共享旧资源。临时预览文件、日志、凭据不进入 Git。

本地服务同时提供构建后的界面与 API，只监听 127.0.0.1；开发时由 Vite 代理 API。配置页展示博客仓库、分支、工作流、站点地址和环境诊断。使用 Git credential helper/SSH 的现有登录能力；界面不接收或显示 Git 私钥。GitHub 状态查询优先使用已有 gh 登录，由服务调用；未登录时可查询公共接口，限流则显示未知和工作流链接。

## 3. 发布事务与接口

界面流程：文章列表 → 编辑/保存 → 预览 → 发布检查 → 展示目标仓库、分支、文件差异 → 用户点击发布 → 跟踪结果。普通写作界面使用中文，不要求用户理解 Git 命令。首版采用显式保存并提示未保存内容，不能显示虚假的“已保存”。

API 至少包含：GET /api/health、GET /api/articles、GET/PUT /api/drafts/:id、POST /api/assets、POST /api/previews、POST /api/publish-checks、POST /api/publish-jobs、GET /api/publish-jobs/:id。写操作检查会话与 Origin；输入统一校验；错误返回 code/message/retryable/jobId。发布请求携带 draftRevision 和幂等键，检查结果绑定内容摘要及远端基准；内容或远端变化后旧检查失效。

发布顺序：

1. 获取跨进程仓库锁，检查既有未完成任务、目标远端与 main 分支；不能通过界面任意执行命令或修改任意文件。
2. fetch 后要求专用副本无未知修改、无未知未推送提交；仅 fast-forward 同步。脏工作区或分叉时停止，保留草稿，说明恢复方式；不自动 stash、reset、clean 或 force push。
3. 对比草稿的 baseContentHash 与远端文章，远端改了同一文章则提示冲突，不静默覆盖；无关远端改动允许同步后重新校验。
4. 将本次文章及明确附件写入专用副本，生成精确 manifest。运行字段校验、资源存在性检查和 npm run build。构建失败不得提交或推送，保留诊断和草稿。
5. 用显式文件列表暂存，核对暂存差异严格等于 manifest，再提交。不得 git add -A，不提交工具配置或其他开发内容。提交前再次验证文件摘要，避免校验后被更改。
6. 保存提交 SHA 和任务日志后，非强制推送明确分支。push 超时可能实际已成功，应查询远端 SHA 判断，不能直接重复创建提交。远端推进导致拒绝时停止并重新检查，不自动改写历史。
7. 按目标仓库、分支、工作流文件和精确 head_sha 查找 Actions 运行，记录 runId/runAttempt。不能把其他提交的成功当成本次成功。排队、失败、取消、超时和查询限流分别展示。
8. 部署成功显示“部署完成”及文章链接；HTTP 可访问性另外标记，不能仅凭网页返回 200 断言最新内容已上线。任务结束释放锁；进程重启先恢复任务日志，校验进程存活后才能回收遗留锁。

任务状态：checking → building → committed → pushing → pushed → deploying → deployed；异常为 failed/conflict/unknown，可从已知安全检查点恢复。已提交后的重试复用原 SHA；已推送只重查部署；构建失败后的回退仅处理本任务创建且内容摘要未变化的文件，不覆盖外部修改。同一仓库一次只运行一个发布任务；不同幂等键的重复点击也不得并发写库。

预览分两层：编辑器安全 Markdown 预览用于快速检查；发布前以隔离副本运行 Astro 构建，查看真实页面。预览不写发布分支，不误把其他私密草稿一起带入。现有 Markdown 的 HTML 需安全展示，预览 iframe 隔离，脚本不得访问管理 API。

本地 API 需防跨站请求、路径穿越及 symlink/junction 越界；校验 Host/Origin、会话令牌和解析后路径。Git 调用使用参数数组、禁用 shell 拼接；Windows npm 启动按实际环境验证，禁止将标题或文件名拼成 shell 命令。凭据不进 VITE_*、响应、日志或仓库。日志只记录必要元数据，避免复制私密正文。

## 4. 任务、阶段与验收合同

所有条目为首版必需；以下为策划拟定的验收基线。调整须升级策划版本并说明理由，不得事后降低条件掩盖失败。没有设备/网络/权限时标记 blocked 或 not_verified。

| 需求 | 任务 | 交付内容 | 验收 |
| --- | --- | --- | --- |
| REQ-001 | TASK-001 | 环境诊断、独立工具骨架、本地启动说明 | ACC-001 |
| REQ-002 | TASK-002 | 列表、编辑、草稿存储、并发保护 | ACC-002 |
| REQ-003 | TASK-003 | 图片导入和两层预览 | ACC-003 |
| REQ-004 | TASK-004 | Astro 草稿规则与兼容性修复 | ACC-004 |
| REQ-005 | TASK-005 | 可恢复的 Git 发布事务 | ACC-005、ACC-006 |
| REQ-006 | TASK-006 | Actions 状态匹配和界面 | ACC-007 |
| REQ-007 | TASK-007 | 本地权限边界与故障测试 | ACC-008 |
| REQ-008 | TASK-008 | 集成验收、使用说明和交接 | ACC-009、ACC-010 |

| 验收 | 条件、阈值和测试方法 | 证据文件（相对策划目录） |
| --- | --- | --- |
| ACC-001 | Windows 环境安装、构建、启动退出码正常；仅回环监听；重启后配置可用；记录实际 Node/npm/Git 版本 | evidence/ACC-001.md |
| ACC-002 | 导入现有文章，未改正文保存后正文哈希一致；含中文/代码/表格/HTML文章保存重开一致；日期不偏移；重启恢复成功；两标签页旧 revision 被拒绝；草稿不在 Git 中 | evidence/ACC-002.md |
| ACC-003 | 四种图片格式各1个成功；同名图片不覆盖；超限及伪扩展名拒绝；预览和 Astro 产物引用可访问；预览不产生提交 | evidence/ACC-003.md |
| ACC-004 | 首页和文章路由都过滤 draft:true；既有首页、关于页、文章 URL 和正文保留；正式构建无私密草稿；测试文章放隔离副本 | evidence/ACC-004.md |
| ACC-005 | 本地 bare remote 模拟发布；提交文件集合严格等于 manifest；预置无关修改/未知提交时拒绝；构建失败时新增提交为0；远端同文改动冲突时正文不丢失 | evidence/ACC-005.md |
| ACC-006 | 重复点击、双进程发布、提交后崩溃、推送应答丢失、远端抢先提交分别测试；无重复提交、无强推、无覆盖；重启可恢复原 jobId/SHA | evidence/ACC-006.md |
| ACC-007 | 模拟另一 SHA 成功、本 SHA 排队/成功/失败/取消/限流，结果无串线；支持同 SHA 重跑；无运行记录时不能显示成功 | evidence/ACC-007.md |
| ACC-008 | 外部 Origin、无令牌、../、绝对路径、junction 越界、命令字符文件名被拒绝或安全处理；产物和日志中测试假凭据泄露数为0 | evidence/ACC-008.md |
| ACC-009 | 经授权的测试仓库完成新文章+图片发布及更新各一次；留提交 SHA、工作流 URL、部署结果和页面检查；本地模拟不能替代此项 | evidence/ACC-009.md |
| ACC-010 | 使用说明可指导安装/启动/保存/发布/冲突恢复/备份；测试命令与退出码齐全；双进度一致；既有规范化历史保留 | evidence/ACC-010.md |

阶段顺序：TASK-001/002 → TASK-003/004 → TASK-005 → TASK-006/007 → TASK-008。先在本地裸仓库验证高风险发布逻辑，再接真实 GitHub。当前博客详情路由未过滤草稿，这是实现时需修复的已知缺陷；不顺带改版页面或迁移路由。正式发布前确保这些必要前台修复已进入目标分支。

不承诺缺乏测量依据的启动秒数、发布时长或吞吐量；GitHub 排队和网络时间分别记录，不算本地程序固定性能指标。

## 5. 来源与待确认项

以下官方页面已于本次策划前序调研（2026-10-28）打开核对；在线文档可能更新，实施时结合安装版本重新验证。只借鉴接口与原理，未复制第三方实现。

| 来源 | 引用及用途 | 采用结论 |
| --- | --- | --- |
| SRC-001 | Astro，Content collections：https://docs.astro.build/en/guides/content-collections/ | 采用内容集合与元数据校验；保持现有 Markdown 协议 |
| SRC-002 | Vue，Quick Start：https://vuejs.org/guide/quick-start.html | 采用 Vue 管理界面；版本待开发锁定 |
| SRC-003 | Vite，Env Variables：https://vite.dev/guide/env-and-mode | 客户端环境变量不可保存凭据 |
| SRC-004 | Git，git-push：https://git-scm.com/docs/git-push | 采用非强制推送和远端状态核查 |
| SRC-005 | GitHub，Workflow runs：https://docs.github.com/en/rest/actions/workflow-runs | 按 head_sha 查询并核实 workflow/branch，区分状态和结论 |
| SRC-006 | Node.js，Child process：https://nodejs.org/api/child_process.html | 采用进程 API；在线页面版本不同于本机，Windows 行为需针对目标 Node 实测 |
| SRC-007 | GitHub Pages：https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages | 前台静态托管，本地服务不部署到 Pages |

以上来源权重为4（官方文档），许可证/使用限制：仅引用说明；代码复制前另查对应许可证。发布事务、目录隔离及恢复策略为本项目设计，需要用验收测试验证，不能当作官方保证。

执行方允许检索 GitHub、官方文档、原始论文、专业博客/CSDN、知乎。默认来源偏好：官方或原作者维护且可复现、有测试、有适用许可证的 GitHub 实现5；官方文档/标准/原始论文4；具名且有复现证据的专业博客/CSDN 3；有原始出处的知乎2；匿名聚合转载1。权重不表示正确概率；平台和 star 数不能代替验证，fork 与转载不得算作独立证据。

新候选依赖和算法需记录：来源 ID、作者/标题/直接链接、版本或 commit、文件位置、访问日期、权重理由、许可证、适用性、资源成本、复现结果、采用/修改/仅参考/不采用/待验证结论。代码引用标“引用”或“改编自”，自主方案标“本项目设计”；许可证不明不复制实现。无法访问来源明确记录未核实。

待确认仅影响后续实机开发和联网验收，不阻止完成本策划：工具最终目录及权限、专用 clone 位置、Git 登录方式、真实远端与分支保护规则、可用测试仓库。默认目标分支 main，工作流 .github/workflows/deploy.yml，站点 https://fa11leaf.github.io；执行时从实际配置核对。若必须走 PR，不绕过保护规则，应记录偏差并补充发布流程和验收版本。首版真实发布前需要用户指定可发布内容或测试仓库；当前只有策划授权。

## 6. 进度、证据与交接

当前唯一主进度沿用博客 docs/normalization/progress-ai.json 与 progress-human.md，路径虽然包含 normalization，仍保留并追加本项目规划，不另建竞争进度。所有 NORM-* 任务、验收、未知字段与历史必须保留。规划采用 REQ/TASK/ACC 编号，与规范化空间隔离。

若执行者仅拿到本 prompt.md：先定位上述既有记录；确实不存在时，在本 prompt.md 所在目录创建 progress-ai.json 和 progress-human.md，并记录实际位置，不编造规范化历史。若工具另建仓库，主进度仍在当前指定位置；需要转移时经明确交接、保留历史并在旧位置留下重定向，避免两边独立更新。

AI 进度至少包含 schema_version、mode/modes、progress_files、project、plan_version、revision、updated_at（带时区）、overall_status、environment、requirements、tasks、sources、decisions、artifacts、acceptance、blockers、next_actions、change_log。本策划开发任务初始全部 planned。

字段要求：requirements 含 id/description/required/acceptance_ids；tasks 含 id/requirement_ids/status/summary/changed_files/evidence/next_action；acceptance 含 id/criterion/executor_status/reviewer_status/actual_result/evidence/limitations；evidence 记录实际操作、环境、时间、退出码、结果及证据文件路径。未知信息明确 null，不推断成功。任务状态为 planned/in_progress/blocked/implemented/self_tested/accepted；验收为 pass/fail/blocked/not_verified。执行者自测通过不能替独立审查填写 reviewer_status=pass。

人读进度使用相同 revision、更新时间和任务编号，说明完成内容、实际验证、阻塞、下一步与历史。长文每章立即保存并同步双进度；中断续作先检查文件，只补缺失内容。开发完成一个阶段或出现阻塞同样同步。不得将策划完成写成软件完成。

每项验收证据存 docs/writing-manager/evidence/ACC-xxx.md（相对当前博客根），包括复现条件、命令、退出码、实际结果、截图或脱敏日志链接。不用无意义截图替代 Git 提交清单与状态证据；禁止真实凭据进入证据文件。证据尚未运行时不创建伪造成功日志。

最终交付：独立工具源码与锁文件、启动和使用说明、必要 Astro 修复、自动化测试、逐项证据、双进度、acceptance.md。acceptance.md 列策划版本、指标与实测、缺陷、风险、复现方式；必需项失败总体“不通过”，有 blocked/not_verified 总体“未完成验收”，全部得到独立验证才可“通过”。

恢复与撤销：停止服务不影响已上线博客；草稿和附件先备份再迁移。代码修改逐文件回退，不清空用户工作区。已发布内容的撤回另做明确内容提交，不强制改写 Git 历史；首版不提供一键删除历史。任何预算、时限或路径限制发生变化时保留原合同并记录偏差，不降低验收指标。

版本历史：1.0（2026-10-29），首次策划；仅生成文档，开发及真实发布未执行。
