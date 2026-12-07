# 安装与快速上手

[中文](setup.md) | [English](setup.en.md)

本指南带你启动 FastGoTo 并运行第一个 JavaScript 命令。选择其中一种安装方式即可。

## 选择安装方式

| 你手上的内容 | 使用方式 |
| --- | --- |
| 维护者提供的完整 Windows 安装包，包含配套 Node 和脚本组件 | 按下面的“完整安装包”操作 |
| 可运行的 FastGoTo，希望单独管理或开发自己的源码脚本项目 | 按“独立源码项目”操作 |
| 只有这个仓库，或只有主程序公开源码 | 先取得匹配的完整产品，源码仓库本身不是完整安装包 |

完整 Windows 安装器可从 [FastGoTo 官网](https://fastgoto.com/zh-CN/)下载。安装目录和核对方法见[主程序安装文档](https://github.com/mmsan/fast/blob/main/docs/online-installation.md)。

## 方式一：完整安装包

1. 从维护者确认的发布渠道取得 `FastGoToSetup.exe`。这是在线安装器，安装时需要网络。
2. 打开安装器，按 Windows 提示允许安装到受保护的程序目录，等待完成。
3. 从开始菜单打开 FastGoTo。
4. 完整 Node 组件首次启动时会准备你的脚本目录：`%LOCALAPPDATA%\FastGoTo\fastjs`。可以把这个路径粘贴到资源管理器地址栏打开。
5. 继续下面的“运行第一个命令”。

这种完整安装会使用自带的 Node 和公共运行库，无需另装全局 Node、运行 npm 或手工设置环境变量。你的脚本放在上述用户目录，不要修改 `Program Files` 中的公共运行库。更新会保留用户目录中已有的脚本和修改。

如果没有生成脚本目录，请确认拿到的是包含完整 Node 组件的版本。自定义项目、便携版本和旧安装的目录规则可能不同。

## 方式二：独立源码项目

这条路线用于已经能运行 FastGoTo 的用户，不能代替主程序安装。Core 是完整产品配套的计算组件，不需要另外寻找它的源码。

准备 Node.js **24.19.0 或更新版本**（含 npm），安装后重新打开 PowerShell，运行 `node --version` 和 `npm --version` 确认命令可用。如果找不到命令，先完成 Node 安装和命令路径设置，再继续。

获取源码不要求会使用 Git：

1. 打开 [fastjs 模板仓库](https://github.com/mmsan/fastjs)，选择与当前 FastGoTo 配套的模板版本。
2. 选择 **Code → Download ZIP**，然后解压到自己的项目目录，例如 `C:\FastGoToProjects\fastjs`。该目录应直接包含 `package.json` 和 `fast.js`。
3. 在 PowerShell 中进入项目目录，安装依赖。

```powershell
cd "C:\FastGoToProjects\fastjs"
npm.cmd install
```

`npm install` 首次安装时解析 npm 的 `fastjs-runtime@latest`，并生成项目自己的 `package-lock.json`。以后运行 `npm.cmd update fastjs-runtime` 获取新版，或用 `npm.cmd ci` 复现锁文件里的版本。如果 npm 镜像还没有同步运行库版本，可以为本次安装加上 `--registry=https://registry.npmjs.org/`。

首次安装还会在 `package.json` 中生成项目的 `fastgoto.libraryId`。重新安装依赖或移动同一个项目时，请保留此 ID。如果禁用了 npm 生命周期脚本，安装后运行 `node scripts/init-library.mjs`。

右键 Windows 通知区域的 FastGoTo 图标，打开 **设置 → 应用和目录 → Node.js**，选为 `C:\FastGoToProjects\fastjs`。应选择包含 `fast.js`、`package.json` 和 `utils/f.js` 的目录，不是 `cmd` 或 `fastjs-runtime` 目录。配置字段名为 `Project.Nodejs`（旧配置写作 `project.nodejs`）。

由 FastGoTo 启动和连接脚本服务，不要额外执行 `npm start` 启动第二份服务。修改目录后，先完成需要保留的运行中任务，再从托盘退出 FastGoTo 并重新打开，查看启动错误提示。

## 运行第一个命令

1. 单击 Windows 通知区域的 FastGoTo 图标，显示命令窗口（图标可能位于折叠的托盘区域）。
2. 输入 `hello`，选择主命令（不是 `upper` 子命令），按 Enter。
3. 应看到 `Hello, FastJS!`。第一次无需输入参数或修改示例。找得到命令说明索引可用；看见问候语才说明脚本执行成功。

示例位于 [`cmd/hello.js`](../../cmd/hello.js)，返回文本由 [`utils/f.js`](../../utils/f.js) 中的 `templateGreeting` 生成。`upper` 子命令演示把问候语转为大写。

有效的新脚本默认启用，不需要逐个进行信任审批或创建签名密钥。显式禁用、必填配置缺失、身份冲突或主程序服务/授权问题仍可能阻止运行。需要调整时，右键托盘图标打开“脚本配置”，或选中命令按 F1，根据具体提示处理。详见[脚本配置](../authoring/configuration.md)。

## 连接已解压的 Fast Bridge

如果你用 Chrome 的「加载已解压的扩展程序」安装了 Fast Bridge，在 FastGoTo 的「脚本配置」中找到 `host-init/fast-bridge.js`，将 **Fast Bridge extension directory** 设为 Chrome 实际加载的目录。该目录包含 `manifest.json`。保存后，已启用的初始化脚本会给当前主程序会话登记该扩展。

## 写一个自己的命令

先找到你正在使用的脚本目录：

- 完整安装包的默认目录：在资源管理器地址栏输入 `%LOCALAPPDATA%\FastGoTo\fastjs`，再打开 `cmd`。
- 独立源码项目：打开你在设置中选择的项目目录，例如 `C:\FastGoToProjects\fastjs`，再打开 `cmd`。

用文本编辑器新建 `my-hello.js`，以 UTF-8 保存以下内容。如果使用记事本，在“另存为”时选择“所有文件”，确认文件名不是 `my-hello.js.txt`。不要把文件保存到公共运行库或另一个未被选中的模板副本。

```js
/// my-hello
// @tip 我的第一个命令

/** 返回一条消息，由 FastGoTo 显示。 */
export function main({child}) {
  switch (child) {
    default:
      return '我的第一个 FastGoTo 命令运行成功!'
  }
}
```

保存后在命令窗口搜索 `my-hello`，选中并按 Enter，应显示“我的第一个 FastGoTo 命令运行成功!”。如果尚未出现，按下面的排查表检查当前项目和索引。首次练习不需要修改键盘映射或注册热键。

保留文件开头的注释、`main` 函数和 `switch (child)` / `default` 结构，主程序需要根据它们识别命令。新脚本可以不写 `@id`；首次需要持久身份时主程序会按规则补充。如果复制已有示例创建新功能，删除副本的 `@id` 行，保留原文件的 ID 不变。以后修改同一个功能时不要删除或更换它的 ID。

`utils/f.js` 必须保留，没有自定义工具时可只写 `export {}`。功能直接放进对应目录，可以使用子目录，不需要增加 `my/` 层。下一步阅读[命令说明](../authoring/commands.md)或返回[文档索引](../README.md)。

## 常见问题

| 现象 | 先检查什么 |
| --- | --- |
| npm 安装报错 | 停在失败的这一步，保留报错信息；确认 Node 版本、网络和所在目录。不要带着安装错误继续配置主程序 |
| 本地 README 的文档或 AI 指引打不开 | 安装包只包含示例和部分入口文件，完整文档请打开 [GitHub 文档索引](https://github.com/mmsan/fastjs/blob/main/docs/README.md) |
| 找不到 `fastjs-runtime` | 检查是否已在应用目录中成功运行 `npm install`，以及设置是否指向该目录 |
| 搜不到 `hello` 或新命令 | 是否编辑当前选中的项目，文件是否保存到 `cmd/`，是否保留注释和函数结构，是否显式禁用。必要时在无运行中任务时退出并重开主程序以重新加载 |
| 提示需要配置或身份冲突 | 打开脚本配置查看具体字段/冲突；不要靠更改已有 ID 绕过错误 |
| 找得到命令但执行失败 | 查看主程序和 Node 的启动/执行错误，确认使用匹配版本，不要反复启动 Node 副本 |
| 提示 `f` 不存在 | 不要直接执行 `node cmd/hello.js`；命令依赖 FastGoTo 初始化后的环境 |
| 修改后还是旧结果 | 检查实际项目路径、保存状态和热更新支持范围；重启 Host 不一定重启 Node |
| 编辑器或浏览器相关功能不可用 | 对应插件/扩展需要另外就绪；`hello` 本身不依赖这些插件 |

## 开发者补充

启动链是 FastGoTo → 应用 `fast.js` → `fastjs-runtime/fast.js`。主程序准备 Node 的启动身份和通信会话。`npm start`（`node fast.js -dev`）仅用于配套开发流程，不能替代主程序的会话准备；缺少握手会退出。不要复制、记录或自行生成会话凭据。

完整安装由主程序传入 `FASTJS_RUNTIME_ROOT` 指向受保护的公共运行库。源码方式通过 `node_modules/fastjs-runtime` 加载 npm 安装的运行库。普通用户不需要手工设置这些变量。Node.js 项目目录留空在不同安装布局下行为不同，不要把它当成通用停用开关。

热更新与进程重连的边界见[运行时](runtime.md)，检查方式见[验证说明](verification.md)。语法检查、源码核对和模拟检查都不能代替真实 Windows 安装验收。不要为了排错结束机器上的所有 `node.exe` 进程。
