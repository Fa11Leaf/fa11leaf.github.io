---
title: 《从代码到实物》06｜C语言入门
description: 敲完代码按一下运行，这中间电脑干了些什么？
pubDate: 2026-11-04
tags: [从代码到实物, C语言入门]
---

## Hello World!

&emsp;&emsp;这门课叫《从代码到实物》，前面又是建模又是打印又是焊接的，终于轮到写代码了。

&emsp;&emsp;按照惯例，先和世界打个招呼。

```c
#include <stdio.h>

int main(void)
{
    printf("Hello World!\n");
    return 0;
}
```

&emsp;&emsp;如果只是想让电脑在屏幕上显示一句Hello World，写到这里似乎就结束了。不过把这个文件保存为main.c，双击一下……

&emsp;&emsp;大概率打开的还是我刚刚用来写代码的软件。

## 编译

&emsp;&emsp;以GCC为例，在Linux终端里可以这样运行上面这个程序。

```bash
gcc main.c -o main
./main
```

&emsp;&emsp;第一行把源文件编译、链接成了一个叫main的可执行文件，第二行才是运行它。平时在开发环境里点一下运行就能搞定的事情，拆开看还挺有意思的。

&emsp;&emsp;比如我现在把Hello World改成了Hello SWJTU，保存，然后把第二行再敲一遍。请问屏幕上会出现什么？

Hello World!

&emsp;&emsp;毕竟我刚刚改的是main.c，负责打招呼的那位main对此毫不知情。

## 让它多说几遍

```c
for (int i = 0; i < 200; ++i)
{
    printf("Hello World!\n");
}
```

&emsp;&emsp;从0开始，到199结束，正好200次。至于为什么非得和世界打200次招呼……

&emsp;&emsp;把循环里面的内容换成给步进电机驱动器发一个脉冲，过两节课就用得上了。

---

[← 电子焊接](/posts/code-to-object-05/) · [全部日志](/logs/) · [嵌入式计算 →](/posts/code-to-object-07/)
