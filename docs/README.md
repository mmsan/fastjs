# FastJS 文档

[中文](README.md) | [English](README.en.md)

第一次使用请先阅读[安装与快速上手](foundation/setup.md)：选择安装方式、运行 `hello`，然后创建自己的命令。回到项目介绍请看[首页](../README.zh-CN.md)。

下面是开发者和 AI 编程助手的按需导航。入门说明提供中文和英文版本，深入的接口参考主要使用英文；按当前任务选择文档即可，不需要通读全部源码。

## 按任务查找

智能体按“本页 → 一个相关主题 → 必要的小节或方法源码”逐层读取。下面的链接是分支选项，不是必读清单。想先了解框架能做什么，只读[能力导航](reference/api-members.md)；已知方法名则直接定位源码。信息足够完成当前任务时停止展开，不读取无关节点。

| 你想做什么 | 从这里开始 |
| --- | --- |
| 安装、连接模板或排查启动 | [安装与快速上手](foundation/setup.md) |
| 了解主程序、运行库、项目、导入与全局状态 | [运行时基础](foundation/runtime.md) |
| 读取当前窗口、剪贴板、浏览器 URL，区分实时上下文与调用快照 | [环境上下文](reference/core-ui.md#current-state-is-observational) |
| 选择一种脚本类型 | [脚本编写索引](authoring/README.md) |
| 编写搜索命令或子命令 | [命令](authoring/commands.md) |
| 快捷插入文字或代码 | [输入](authoring/input.md) |
| 不会写代码，想让智能体做一个一键处理命令 | [用自然语言定制润色文字](examples/polish/README.md) · [仅预览复制，还是允许填写？](authoring/processing.md#selected-text-actions) |
| 展示智能体结果、复制正文、添加按钮、绘制对照表 | [快速看板排版示例](authoring/agent-results.md) |
| 用本机 Antigravity 润色，避免闪出命令窗口 | [后台调用和标准输入示例](authoring/antigravity.md) |
| 处理选区、剪贴板或代码 | [内容处理](authoring/processing.md) |
| 响应热键、窗口、定时、文件或服务事件 | [触发器](authoring/triggers.md) |
| 为脚本添加配置或整理为通用功能 | [脚本配置](authoring/configuration.md) |
| 使用脚本独立数据库、每日/每周数据与保存操作 | [数据与文件](reference/data-files.md) |
| 查询配置绑定、兼容与发布工具细节 | [配置参考](reference/script-configuration.md) |
| 使用可选适配器、JSON/YAML、MySQL 或 MQTT | [可选集成](reference/optional-integrations.md) |
| 查找一个 `f` 方法 | [API 索引](reference/catalog.md) |
| 快速了解框架能力，再定位具体方法 | [能力与源码导航](reference/api-members.md) |
| 发送按键、粘贴、识图或使用坐标 | [输入自动化](reference/input-automation.md)，按需阅读[按键脚本语法](reference/key-script.md) |
| 查找界面、浏览器、编辑器或主程序调用 | [参考索引](reference/README.md) |
| 检查文件、网络、桌面操作和后台任务的影响 | [安全边界](foundation/safety.md) |
| 检查修改，不实际执行自动化 | [验证说明](foundation/verification.md) |
| 核对未记录的接口或版本差异 | [来源与覆盖范围](reference/sources.md) |

## 少量阅读就能开始

- 普通命令：命令说明 → 所需 API，参考 `cmd/hello.js`。创建新功能时不要复制示例的 ID。
- 快捷输入：输入说明 → 对应的输出或选区 API；只有发送按键脚本时才需要读按键语法。
- 后台自动化：触发器 → 安全边界 → 所需 API。先确认该目录的导出和调用约定。
- 可配置功能：脚本配置 → 按需查询配置参考。个人值与凭据不要写进公共源码。
- 不熟悉的方法：API 索引 → 所属模块 → 具体实现；跨 Node / Windows 的调用还需核对主程序处理端。

模板不依赖作者的个人脚本库、笔记库或机器配置。文档与源码覆盖范围记录在[来源说明](reference/sources.md)。源码中存在某个接口，不代表你的电脑已经装好它依赖的插件、Core 版本或外部服务。

