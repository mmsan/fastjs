<h1 align="center"><img src="docs/assets/fastgoto-wordmark.svg" width="300" height="72" alt="FastGoTo"></h1>

<p align="center">
  <a href="https://github.com/mmsan/fast"><img src="https://img.shields.io/badge/Windows-desktop-0078D4" alt="Windows desktop"></a>
  <a href="https://github.com/mmsan/fastjs-runtime"><img src="https://img.shields.io/badge/JavaScript-scripting-F7DF1E" alt="JavaScript scripting"></a>
  <a href="https://github.com/mmsan/fastpy"><img src="https://img.shields.io/badge/Python-scripting-3776AB" alt="Python scripting"></a>
</p>

<p align="center">
  <a href="https://fastgoto.com/zh-cn/docs/">使用文档</a> | <a href="https://fastgoto.com">功能演示</a> | <a href="#安装并运行第一个命令">安装上手</a> | <a href="https://github.com/mmsan/fastjs/blob/main/docs/README.md">脚本开发与 API 参考</a>
</p>

<p align="center"><a href="README.md">English</a> | 中文</p>

**把繁琐的电脑操作，变成随手可用的命令。**

FastGoTo 把命令、快捷输入、热键、一键处理、自动化和笔记整合到 Windows 日常操作中。你可以在主程序中快速查找、定位和执行这些功能，也可以用 JavaScript 动态脚本组合 OCR、图像识别、窗口操作和输入，编写自己的命令。

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/fastgoto-capabilities-mobile-light.svg">
  <img src="docs/assets/fastgoto-capabilities-light.svg" alt="FastGoTo 能力地图：通过主窗口快速定位并执行命令，把命令、快捷输入、热键、一键处理、自动化和笔记，与 OCR、图像识别、Windows 操作、文件数据及编辑器浏览器桥接按需组合。">
</picture>

**例如，把屏幕内容变成一次输入。** 用 OCR 从截图提取文字 → 按需整理内容 → 输入到目标窗口。你也可以用图像匹配辅助定位，把反复复制和点选的步骤合成一个命令，再按自己的环境配置。

## 相关项目

| 项目 | 作用 |
| --- | --- |
| 本仓库 `fastjs` | 保存你的脚本、应用依赖和自定义工具，提供用户入门说明 |
| [fastjs-runtime](https://github.com/mmsan/fastjs-runtime) | 提供公共功能、工具方法、脚本加载、通信和热更新 |
| [Python 脚本项目](https://github.com/mmsan/fastpy) | 提供配合主应用调用的 Python 命令脚本 |
| [FastGoTo 主程序源码](https://github.com/mmsan/fast) | 介绍程序、公开隐私相关实现，提供审计和源码构建比对方法 |

使用 JavaScript 时，主程序负责启动你选择的脚本项目，项目再加载公共运行库。不需要取得作者的个人脚本库，也不需要单独启动 runtime。完整产品还需要匹配的 Core 组件，相关边界见[隐私说明](https://github.com/mmsan/fast/blob/main/PRIVACY.md)。

## 这个仓库是什么？

本仓库 `fastjs` 是用户入门入口，也是创建自己 JavaScript 脚本库的模板。你可以从 `hello` 示例开始修改，也可以让 AI 按文档协助编写。

**脚本需要配套的 FastGoTo Windows 主应用。** 只下载模板或安装同名 Node 包，不能代替完整产品；项目分工见[相关项目](#相关项目)。

## 安装并运行第一个命令

1. 阅读[安装与快速上手](https://github.com/mmsan/fastjs/blob/main/docs/foundation/setup.md)，根据手上的版本选择完整安装包或源码项目方式。
2. 启动 FastGoTo，单击 Windows 通知区域的 FastGoTo 图标打开命令窗口。
3. 搜索 `hello`，选中主命令并按 Enter。看到 `Hello, FastJS!` 就说明示例已经运行成功。
4. 按快速上手中的示例创建自己的命令，或使用下面的 AI 提示词。

**获取完整程序：** 请从 [FastGoTo 官网](https://fastgoto.com/zh-CN/)下载安装。只下载本模板或主程序源码，不能组成可独立运行的完整产品。

完整安装包包含配套 Node.js 和公共运行库时，普通用户无需另装 Node 或执行 npm。独立源码项目需要 Node.js **>= 24.19.0**。选择所固定的 `fastjs-runtime` 版本已在 npm 发布的模板，在项目目录运行 `npm ci`。

## 把自己的功能放在哪里？

| 想做什么 | 放在哪里 / 继续阅读 |
| --- | --- |
| 搜索并运行一个命令 | `cmd/` · [命令与子命令](https://github.com/mmsan/fastjs/blob/main/docs/authoring/commands.md) |
| 插入文字或代码片段 | `input/` · [快捷输入](https://github.com/mmsan/fastjs/blob/main/docs/authoring/input.md) |
| 处理选区、剪贴板或代码 | `copy/`、`clipboard-cmd/`、`code/` · [内容处理](https://github.com/mmsan/fastjs/blob/main/docs/authoring/processing.md) |
| 绑定热键，或响应窗口、定时、文件事件 | [命令与热键](https://github.com/mmsan/fastjs/blob/main/docs/authoring/commands.md) · [触发器说明](https://github.com/mmsan/fastjs/blob/main/docs/authoring/triggers.md) |
| 为脚本添加可填写的选项 | [脚本配置](https://github.com/mmsan/fastjs/blob/main/docs/authoring/configuration.md) |
| 将自己的 Markdown 笔记纳入搜索 | [内容源配置示例](https://github.com/mmsan/fastjs-runtime/blob/main/examples/content-sources/README.md) |
| 查找公共工具方法 | [API 索引](https://github.com/mmsan/fastjs/blob/main/docs/reference/catalog.md) |

入门说明提供中文和英文两个版本，深入开发和 AI 编程参考主要使用英文。完整导航见[文档索引](https://github.com/mmsan/fastjs/blob/main/docs/README.md)。不同功能目录的脚本格式不同，请从对应示例开始。

## 让 AI 帮你写脚本

让能读取项目文件的编程助手打开你实际使用的脚本目录，再复制下面的提示词。完整安装包中的脚本目录不包含全部开发文档，提示词同时提供了在线入口：

```text
请在当前 FastJS 应用中实现我在下方描述的需求。
请先阅读当前项目的 AGENTS.md 和 docs/README.md。如果本地没有这些文件，请阅读：
https://github.com/mmsan/fastjs/blob/main/AGENTS.md
https://github.com/mmsan/fastjs/blob/main/docs/README.md
按需求读取相关主题和 API 文档，遵循项目规范，使用已有接口和目录约定。无法访问文档时，请说明缺项，不要猜测接口。
完成后说明文件位置、使用方法和实际完成的检查；不要为了验证而直接执行桌面自动化。

我的需求：
```

## 隐私与安全

**主程序源码已公开，可供审查，Core 闭源并在沙箱中受限运行。** 主程序获取必要输入、发起请求并检查结果；Core 的直接联网、桌面访问和子进程创建受到 Windows 权限隔离的限制。

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/fastgoto-privacy-mobile.svg">
  <img src="docs/assets/fastgoto-privacy.svg" alt="FastGoTo 隐私架构示意：源码已公开的主程序取得必要输入，向受 Windows 权限隔离的闭源 Core 发起计算请求，再核验返回结果。">
</picture>

保护机制主要位于 Windows 主程序及其 Broker。本仓库 `fastjs` 是脚本模板与用户入口，`fastjs-runtime` 提供公共脚本能力、加载与通信。公开的脚本与运行库代码便于检查和审计；Core 的实现不公开，因此单独放在 Windows 沙箱中限制权限。使用脚本前请阅读[脚本安全边界](docs/foundation/safety.md)。

了解图中机制：[Microsoft AppContainer 权限隔离说明](https://learn.microsoft.com/zh-cn/windows/win32/secauthz/implementing-an-appcontainer) · [Windows Job 桌面与剪贴板限制](https://learn.microsoft.com/zh-cn/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions)。这些是 Windows 机制资料，不是 FastGoTo 的实测报告。

此图是独立技术示意，不属于政策原文或安全审计，也不保证不存在漏洞或间接泄露。这里的沙箱是 Windows 权限隔离，不是虚拟机；Core 仍可接收主程序为获准功能提供的数据。

## 继续使用

- 公共工具通过全局 `f` 使用。自定义工具放在 `utils/f.js`，不能覆盖已有公共工具；没有扩展时保留 `export {}`。
- 项目内导入使用 `#/...`，公共模块使用 `fastjs-runtime/...`。独立源码项目的第三方依赖安装在自己的项目目录。
- 修改脚本后先做[语法与相关检查](https://github.com/mmsan/fastjs/blob/main/docs/foundation/verification.md)。热更新的适用范围见[运行时说明](https://github.com/mmsan/fastjs/blob/main/docs/foundation/runtime.md)。
- 桌面自动化可能改变输入、焦点、剪贴板或文件。使用前核对脚本和目标，按[安全边界](https://github.com/mmsan/fastjs/blob/main/docs/foundation/safety.md)控制范围；不要直接执行来源不明的脚本。
- 自己的脚本仓库可能包含个人信息。`package.json` 的 `private: true` 只防止误发到 npm，不会把 Git 仓库自动设为私有。

