---
title: 《从代码到实物》中期项目
description: 在 SolidWorks 里装配的时候怎么没发现有这么多线……
pubDate: 2026-12-18
tags:
  - 从代码到实物
  - 3D打印
---

## 建模与打印

&emsp;&emsp;这次《从代码到实物》的中期项目我做了个小台灯，于是又请出了我们工科生的老朋友——SolidWorks。

&emsp;&emsp;上面一个灯头，下面一个盒子，中间拿根杆子一连，再给灯头画个U形的支架。不过我这台灯还有个功能，它会自己摇头。

![SolidWorks 里的台灯装配图，灯头通过 U 形支架连在灯杆上](../../assets/images/midterm/model.png)

&emsp;&emsp;把各个零件装配好，大致就是这么个样子。至于为什么下面要放这么大一个盒子，稍后各位就知道了。

&emsp;&emsp;接下来切片，打印。

![拓竹 A1 mini 正在打印一个橙黄色的圆形零件，表面还能看到格子状的填充](../../assets/images/midterm/printing.jpg)

&emsp;&emsp;话说我现在翻相册才发现，这玩意儿打到一半怎么这么像华夫饼。~~（有点想吃了）~~

## 接线

&emsp;&emsp;零件都打完了，接下来只需要像刚刚在SolidWorks里那样把它们装起来就大功告成了……？

![橙黄色底座旁的电机、开关和两块电路板之间连着一大把导线](../../assets/images/midterm/wiring.jpg)

**&emsp;&emsp;？我在SolidWorks里装的时候哪来这么多线**

&emsp;&emsp;哦，我没画。

&emsp;&emsp;光看这些杜邦线还好，毕竟两头一插就完事了，不过还有些线得自己剥，几根线接到一起后还得拿电工胶带一圈一圈地缠，缠完一根，旁边还有一根，关键是我还得把这一大把东西连同板子和电机一起塞进刚刚那个盒子里。

&emsp;&emsp;现在各位知道我为什么画这么大个盒子了吧。~~（我怎么没再画大点）~~

![底座里的电机和 S2 Mini 背面的焊点，旁边放着灯头、灯杆和电工胶带](../../assets/images/midterm/board.jpg)

&emsp;&emsp;接线好烦啊啊啊啊啊！

&emsp;&emsp;而且学院发的工具包里竟然既没有铜管也没有热缩管，要是有的话，把线接到一起用铜管一压，再把提前套好的热缩管往接头上一挪，加个热就完事了，多方便。

**&emsp;&emsp;在此强烈建议学院往工具包里多放几个铜管和热缩管！！！**

## 大功告成

&emsp;&emsp;终于把线接完，装好灯杆和灯头，盖上盖子。

&emsp;&emsp;接通电源，给各位看看我的摇头灯。

<video controls playsinline preload="metadata" aria-label="点亮的橙黄色台灯左右转动，灯头后面的线也跟着晃动" width="1080" height="1920" style="display:block;width:min(100%, 24rem, 40vh);height:auto;margin:1.5rem auto" src="/videos/midterm-lamp.mp4"></video>

&emsp;&emsp;写这篇日志的时候我又看了一遍视频，发现我接了半天的线，灯头每摇一次就跟着荡一次……

&emsp;&emsp;~~（早知道在SolidWorks里也画几根了，这样就和实物一模一样了）~~

**&emsp;&emsp;大功告成！😋**
