---
title: 《从代码到实物》02｜Git项目管理
description: 我那写了大半天又不用了的网站，后来去哪了？
pubDate: 2026-12-20
tags: [从代码到实物, Git项目管理]
---

## 关于我的个人网站

&emsp;&emsp;之前写[我的个人网站](/posts/my-first-web/)的时候提到过，我让AI用Vue3和Spring Boot又给我写了一版网站，结果忙活了大半天，突然想起来要交的是HTML，于是又换回了Astro。

&emsp;&emsp;那么问题来了，那我之前写的那版怎么办？

&emsp;&emsp;当然是留着啊，API都花了🥵

## 存个档

&emsp;&emsp;这次课讲的是Git。拿我现在正在敲的这篇日志举个例子，按下Ctrl+S，文件就保存在了我的电脑上，不过如果我明天突然觉得今天写的这段话不太行，删掉重写，后天又觉得还是今天写得好呢？

~~（要不今天就先写到这里）~~

&emsp;&emsp;用Git的话，我可以在今天写完之后提交一次，明天改完再提交一次，到时候就可以把两个版本调出来对比一下。平时更新日志大致就是这么几步。

```bash
git status
git add src/content/posts/
git commit -m "更新课程日志"
git push
```

&emsp;&emsp;先看看改了些什么，再把准备提交的文件放进暂存区，commit一下，这时候即使我没联网，本地也已经有这次提交了。等连上网再push到远程仓库就可以了。

## 那两个网站呢

&emsp;&emsp;如果我还想接着折腾Vue那一版，总不能每次都跑回去翻提交记录吧。于是就有了分支。

&emsp;&emsp;现在各位点开我的Github仓库，切换到[Vue3+Vite分支](https://github.com/Fa11Leaf/fa11leaf.github.io/tree/Vue3%2BVite)，还能看到当时废掉的那版前端，[后端](https://github.com/Fa11Leaf/Fa1sWeblogFullstack)则单独放在了另一个仓库里。

&emsp;&emsp;顺便一提，push之前最好看一眼自己在哪个分支。毕竟把文章传到Github上和让各位在这个网站上看到它，中间还隔着一个负责部署的工作流。

---

[全部日志](/logs/) · [3D设计 →](/posts/code-to-object-03/)
