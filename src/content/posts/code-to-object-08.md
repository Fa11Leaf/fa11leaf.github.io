---
title: 《从代码到实物》08｜电机项目
description: 同样是200个脉冲，电机一定会转一圈吗？
pubDate: 2026-12-20
tags: [从代码到实物, 电机项目]
---

## 步进电机

&emsp;&emsp;前面写C语言的时候，说过要给步进电机驱动器发200个脉冲。现在终于轮到这台电机出场了。

&emsp;&emsp;这次课用的是步进电机。拿步距角为1.8°的电机举个例子，360÷1.8=200，也就是说在整步模式下，走200步理论上正好转一圈。

&emsp;&emsp;那我想让它转90°就只需要走50步，转45°就走25步。

&emsp;&emsp;转22.5°呢？

**12.5步？**

## 半步怎么走

&emsp;&emsp;这时候就可以用到驱动器的细分功能了。以[工作坊手册](https://dihuolab.github.io/weblog/workshops/drv8825-stepmotor.html)里的DRV8825为例，除了用DIR确定方向、用STEP接收脉冲之外，还可以通过M0、M1、M2这三个引脚设置细分。

&emsp;&emsp;假如设成16细分，原来的一整步就分成了16份，一圈对应3200个脉冲。再算一下刚刚的22.5°，3200÷16，正好200个脉冲。

&emsp;&emsp;所以同样一段循环200次的代码，换个细分设置，原来能转一圈的电机现在只转了十六分之一圈。

&emsp;&emsp;至于转得快慢，还可以通过改变相邻两个脉冲之间的时间间隔来调整。当然，发了多少个脉冲和电机实际走了多少步还得分开看，负载太大或起步太快都有可能丢步。

## 给它加盏灯

&emsp;&emsp;如果让电机往一个方向转一段，再把方向反过来，重复刚刚的操作，就可以让它来回转了。

&emsp;&emsp;后来我在上面加了根杆子，杆子上又装了个灯头。于是就有了[中期项目里那盏会摇头的台灯](/posts/code-to-object-midterm/)。

<video controls playsinline preload="metadata" style="display:block;width:min(100%,24rem,40vh);margin:auto" aria-label="中期项目台灯亮着灯左右转动" src="/videos/midterm-lamp.mp4"></video>

&emsp;&emsp;顺便还带动了后面那几根线。

---

[← 嵌入式计算](/posts/code-to-object-07/) · [全部日志](/logs/) · [PCB设计 →](/posts/code-to-object-10/)
