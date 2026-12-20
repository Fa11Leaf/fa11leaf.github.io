# Fa11Leaf 的 Weblog

使用 Astro 构建的静态个人博客，记录黄睿竣在西南交通大学的学习、实践与设备折腾。

- [访问网站](https://fa11leaf.github.io/)
- [源码仓库](https://github.com/Fa11Leaf/fa11leaf.github.io)
- 许可：[MIT](LICENSE)

## 美化实验分支

`codex/storm-ui` 正在尝试蓝灰色阴雨主题：浅色内容岛为淡蓝灰，深色为蓝灰；背景图片保留原饱和度与亮度，仅沿用3px模糊和10%主题色遮罩。全站增加位于背景与内容岛之间的细雨，鼠标周围直径24px的圆圈遮掉圈内雨滴，雨滴轨迹继续运动，离开圆圈后恢复显示，撞击迎雨侧时产生短暂雨花。圆心相对指针热点向右6px、向下9px，对齐常规箭头主体。触屏不显示鼠标圈；后台暂停，减少动态效果时关闭降雨。

雨幕采用单Canvas，绘制上限30帧/秒、最多560条雨滴，像素比不超过1.5且画布约不超过300万像素。以上为实现上限，尚未量化实际CPU/GPU占用。

两种对比预览（沿圆弧滑落、远近雨层与飞溅）只在本地开发模式提供，文件位于Git忽略的`.local/`，不进入正式构建。

首页已将照片岛换为完整展示的长征主题照片，与左侧名片等高；原关键词岛显示最近五篇公开文章（不足五篇按实际数量）。全部文章移至`/logs/`，可从顶栏“日志”进入。雨圈按Canvas实际显示尺寸换算坐标，避免滚动条造成屏幕两侧漂移。

## 原有布局与轮播

- 首页由个人名片、介绍、关键词和文章卡片组成；标语岛已移除。
- 浅色主题以白色为底，深色主题以藏青色 `#14243c` 为底，粉色作为强调色。初始跟随系统，手动切换后保存选择。
- 顶部导航固定在窗口顶部，背景不透明度仅比普通内容岛高 2 个百分点；底栏是页面末尾独立的圆角岛，随页面滚动。
- 全站采用类似 Steam 个人资料页的背景：双图独立贴住窗口两侧，中间留白随窗口宽度变化。宽高比不大于 `6/5` 时切换到独立的竖版轮播列表（默认单图）；横竖切换采用 1 秒交叉淡化，各自记住播放位置。
- 单图背景与双图背景共同参与轮播，静态展示 12 秒，随后用 1 秒淡入淡出切换。照片轻度模糊 `3px`，覆盖 10% 主题色遮罩。
- 背景照片无鼠标跟随或逐帧动画；页面进入后台、系统开启“减少动态效果”时暂停轮播。没有手动暂停按钮。雨幕及鼠标圆圈仅为本分支新增效果。
- 关于页和文章页使用相同的新素材库及背景播放器；文章内容在构建时生成 HTML，无需运行浏览器脚本才能阅读。

当前仅开发博客前台。Vue 3 写作管理界面、本地发布服务属于[后续策划](docs/writing-manager/prompt.md)，尚未实现。

## 本地运行

本次验证环境：Node.js `v24.21.0`、npm `11.19.0`。本地已安装的 Astro `7.3.5` 声明要求 Node.js ≥ `22.12.0`、npm ≥ `9.6.5`；项目依赖范围为 `^7.3.5`，具体版本以 `package-lock.json` 为准。

```bash
npm ci
npm run dev
npm run build
npm run preview
```

默认开发地址为 `http://localhost:4321/`。若端口不可用，可指定其他本地端口：

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

`npm run build` 输出至 `dist/`。当前没有独立的类型检查命令；构建通过不等于完成 TypeScript 类型检查或浏览器视觉验收。

## 项目结构

```text
.github/workflows/deploy.yml      main 推送后的构建与 Pages 部署
public/
  favicon.svg
  images/library/                16张独立WebP背景，唯一背景素材目录
src/
  assets/images/                 Astro处理的头像与文章资源
  components/
    PostCard.astro               文章卡片
    EdgeBackgroundSlideshow.astro 自适应背景
  content/posts/                 Markdown文章
  data/
    background-library.json      素材路径及尺寸
    edge-backgrounds.json        默认方案分组与旧配置迁移依据
  lib/background-preferences.ts  配置校验、迁移、裁剪与配色
  scripts/background-player.ts   双方向轮播与交叉淡化
  layouts/BaseLayout.astro       布局、主题切换、导航和页脚
  pages/
    index.astro                  首页
    about.astro                  关于页
    posts/[id].astro             文章详情模板
  styles/                        全站布局、主题与背景样式
  content.config.ts              文章元数据校验
docs/
  normalization/                 规范化报告、路径映射及主进度
  writing-manager/prompt.md       后续写作工具执行策划
```

`.astro` 组件中包含 TypeScript 类型声明与客户端脚本；`tsconfig.json` 为编辑器和构建工具提供配置。源码、文章、静态背景和锁文件纳入 Git；`node_modules/`、`dist/`、`.astro/`、本地环境文件与临时日志由 `.gitignore` 排除。编辑规范见 `.editorconfig`。

## 写文章

在 `src/content/posts/` 新建 `.md` 文件：

```markdown
---
title: 文章标题
description: 一句话摘要
pubDate: 2026-12-10
tags:
  - 学习记录
draft: false
---

## 正文

从这里开始写作。
```

| 字段 | 规则 |
| --- | --- |
| `title` | 必填，文本 |
| `description` | 必填，文本，用于卡片和页面描述 |
| `pubDate` | 必填，可转换为日期，建议 `YYYY-MM-DD` |
| `tags` | 可选，文本数组，默认 `[]` |
| `draft` | 可选，布尔值，默认 `false` |

`my-post.md` 生成 `/posts/my-post/`。首页过滤草稿，按日期倒序排列，同日按中文标题排序。

**草稿限制：目前详情页生成器没有过滤 `draft: true`。** 此标记只会从首页隐藏文章，不能阻止文章页面生成，也不能隐藏公开仓库中的原文。私密草稿应保存在仓库外。

内容加载规则包含 `.mdx`，但目前没有安装 MDX 集成；新增文章请使用普通 Markdown。首版路由为 `[id].astro`，新增文章暂时使用平铺目录，不依赖带斜杠的嵌套 ID。

### 插入图片与视频

- 文章配图可放到 `src/assets/images/`，从文章目录引用：`../../assets/images/example.jpg`。
- `public/` 文件原样复制到站点，通过 `/images/...` 等绝对站内路径引用。
- 本地视频可放入 `public/videos/`，使用 `<video controls playsinline>` 引用；也可嵌入外部平台播放器。

## 背景资源与调整

构建直接使用已提交的 WebP 和 JSON 清单，不需要访问原始照片目录。

| 配置 | 位置 |
| --- | --- |
| 初始方案分组（及旧版配置迁移依据） | `src/data/edge-backgrounds.json` |
| 16张独立素材及尺寸 | `src/data/background-library.json` |
| 全站轮播、横竖版切换 | `src/scripts/background-player.ts` |
| 配置校验、迁移、裁剪、构图与配色 | `src/lib/background-preferences.ts` |
| 背景呈现 | `src/components/EdgeBackgroundSlideshow.astro`、`src/styles/background-stage.css` |
| 明暗底色、粉色强调、卡片与导航透明度 | `src/styles/global.css` |

横版与竖版各有12个默认方案，采用两套独立列表。双图使用独立图片元素贴住窗口两侧，中间留白随视口宽度变化；单图覆盖显示。每套静态展示12秒，随后1秒淡入淡出。宽高比不大于6/5时使用竖版列表。

仓库仅保留新的16张独立WebP背景。旧的预拼接、手机裁切版与样板副本已删除；头像及文章资源继续保留。清单和已提交图片足以构建站点，无需原始照片或本地工具。

调整页入口已移除。背景调整工具、布局样板、素材生成脚本和调试验证记录移至`.local/`，由Git忽略；本地文件存在时仅开发模式注册工具路由，正式构建不生成调整页或样板页。Astro开发工具栏关闭。

## 发布

仓库 Pages 来源应设为 **GitHub Actions**。现有 `.github/workflows/deploy.yml` 配置：

1. 向 `main` 推送或手动触发工作流。
2. `actions/checkout@v7` 拉取源码，`withastro/action@v6` 安装依赖、构建并上传工件。
3. 构建成功后，`actions/deploy-pages@v5` 发布至 GitHub Pages。

站点部署在 `https://fa11leaf.github.io/` 根路径；`astro.config.mjs` 设置 `site` 和静态输出，没有配置子路径 `base`。无需提交 `dist/`。

提交前检查具体文件，运行构建，再提交与推送。推送成功仅表示源码已上传；是否上线以对应提交的 [Actions 工作流](https://github.com/Fa11Leaf/fa11leaf.github.io/actions) 结果为准。

## 验证与后续工作

已完成本地构建、主要明暗主题/横竖屏布局检查，以及轮播状态的模拟回归。本地验证记录保存在Git忽略目录中。实际 CPU/GPU、内存占用尚未量化。

待完善：草稿路由过滤、合并前自动检查、标签聚合、RSS、搜索和分页。写作管理软件的开发任务仍为计划状态，不能将前台更新视为该软件已完成。

相关记录：

- [目录规范化记录](docs/normalization/normalization.md)
- [人读主进度](docs/normalization/progress-human.md)
- [AI 主进度](docs/normalization/progress-ai.json)
- [写作管理工具策划](docs/writing-manager/prompt.md)
