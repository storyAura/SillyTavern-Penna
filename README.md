<hr>

<div align="center">

<img src="https://raw.githubusercontent.com/storyAura/Penna/main/assets/avatar.png" width="96" alt="Penna">

<h1 align="center">SillyTavern-Penna</h1>

</div>

<pre align="center">把 SillyTavern 里的剧情交给 Penna 写提示词、出图,图片回到聊天里</pre>

简体中文 | [English](README.en.md)

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![SillyTavern](https://img.shields.io/badge/SillyTavern-1.18.0-7C3AED)](https://github.com/SillyTavern/SillyTavern) [![Penna](https://img.shields.io/badge/Penna-1.0.5--261206--10--dev-F26D7D)](https://github.com/storyAura/Penna) [![SLIM](https://img.shields.io/badge/Best%20Practices%20from-SLIM-blue)](https://nasa-ammos.github.io/slim/)

为 [Penna 羽毛笔](https://github.com/storyAura/Penna) 适配的 SillyTavern 扩展。Penna 是文生图提示词工作台,平时以 ComfyUI 为出图后端,装了出图插件(如 [Penna-NovelAI](https://github.com/storyAura/Penna-NovelAI))也可以用 NovelAI 出图。这个扩展把一条角色回复连同角色设定交给 Penna:剧情作为一条消息进入 Penna 工作台的对话,Agent 按当前的 Preset 读懂剧情,挑出最有画面感的一刻写成提示词,用 Penna 当前的出图后端(ComfyUI 的工作流,或选用中的出图插件)出图,图片作为一条消息回到 SillyTavern 的聊天里。剧情、成稿和图片同时保存在 Penna 中,可以继续修改、重新出图。

[Penna](https://github.com/storyAura/Penna) | [Penna 插件规范](https://github.com/storyAura/Penna/blob/dev/docs/plugin-spec.md) | [问题反馈](https://github.com/storyAura/SillyTavern-Penna/issues)

## 交流群

Penna 反馈交流群(QQ 群):**1136061419**

## Features

* **一键配图**:魔杖菜单「Penna 出图」画最新一条角色回复;每条消息「…」里的羽毛笔画那一条;`/penna` 命令画最新回复或命令后的文字,并返回提示词。
* **先看你说了什么**:连同这条回复前你自己发的那句话一起交给 Penna,Agent 先弄清你想看到什么,再从剧情里挑画面。
* **按 Penna 的设置写提示词**:沿用 Penna 当前的 Preset、穿甲弹、Skill 和角色库,读取角色卡描述和回复里状态栏的外貌、服装。
* **按 Penna 的设置出图**:使用 Penna 当前的出图后端(ComfyUI 和工作流,或选用中的出图插件,如 NovelAI),每次张数照 Penna 的设置。
* **在 Penna 留档**:每次配图在 Penna 的「SillyTavern」系列里新开一页,对话中以来源卡片显示剧情。
* **自动出图**:角色每回复 N 条自动出一张(N 可设,1 为每条);新聊天的开场白也可以出图。
* **贴在原回复下面**:图片可以挂在那条回复上,也可以单独成一条消息。
* **带上人设**:可以把 SillyTavern 里的用户设定一起交给 Penna,画到自己时外貌更准。
* **一键连接**:点「连接 Penna」并在 Penna 窗口点「允许」,地址和令牌自动填好并保存。
* **不打扰对话**:Penna 的图不进入发给模型的上下文,贴在回复上的也一样。

## Contents

* [Quick Start](#quick-start)
* [Changelog](#changelog)
* [FAQ](#frequently-asked-questions-faq)
* [Contributing Guide](#contributing)
* [License](#license)
* [Support](#support)

## Quick Start

### Requirements

* [SillyTavern](https://github.com/SillyTavern/SillyTavern)(在 1.18.0 上测试通过)
* [Penna](https://github.com/storyAura/Penna) 1.0.5-261206-10-dev 或更新版本,已接入 ComfyUI(或装好出图插件)并能出图
* SillyTavern 和 Penna 在同一台电脑上,SillyTavern 用 `http://127.0.0.1` 或 `http://localhost` 打开

### Setup Instructions

1. 在 Penna「设置 → MCP」打开「对外接口」。
2. 在 SillyTavern 打开「扩展」面板 →「安装扩展」,填入:
   ```
   https://github.com/storyAura/SillyTavern-Penna
   ```
   也可以下载本仓库,把整个文件夹放进 SillyTavern 的 `data/default-user/extensions/`,再刷新页面。
3. 在「扩展」面板的 Penna 一栏点「连接 Penna」,到 Penna 窗口点「允许」。状态显示「已连接,令牌已保存」即完成。

### Run Instructions

1. 在 SillyTavern 里和角色聊天。
2. 点魔杖菜单的「Penna 出图」,或点某条消息「…」里的羽毛笔。
3. 等待 Penna 写提示词、出图(时间取决于模型和出图后端)。不想等了就点一下那条「正在写提示词并出图」的提示;不点就一直等到 Penna 交回来(出视频会比较久)。图片作为一条新消息出现在聊天里,Penna 工作台里同时多出一页成稿。

### Usage Examples

* 画最新一条角色回复:魔杖菜单 →「Penna 出图」,或输入 `/penna`
* 画指定的一条消息:点那条消息「…」里的羽毛笔
* 画一段自己写的场景:`/penna 她撑着伞站在雨夜的车站`
* 在 STscript 里取回提示词:`/penna | /echo`
* 边聊边配图:在扩展设置打开「角色回复后自动出图」,「每几条回复出一张」填 3,每三条回复出一张

## Changelog

版本记录见 [Releases](https://github.com/storyAura/SillyTavern-Penna/releases)。

## Frequently Asked Questions (FAQ)

1. 点了按钮提示「连不上 Penna」
   - 确认 Penna 正在运行,并已打开「对外接口」;默认地址是 `http://127.0.0.1:47860/mcp`,在 Penna 里改过端口时扩展设置里的地址要一起改。
2. 魔杖菜单里的「生成图片」(画笔)报「Image generation is not available」
   - 那是 SillyTavern 自带的生图扩展。Penna 的入口是「Penna 出图」和消息上的羽毛笔。
3. 提示「Agent 没写成稿」
   - Agent 这次只回复了文字。提示里附着它的原话,可以到 Penna 工作台的对话里接着说,或再点一次。
4. 继续对话时接口报「Image in assistant message is not supported」
   - 升级到 v1.2.1 或更新版本。扩展在发给模型之前去掉 Penna 贴的图,聊天里照常显示。
5. 提示「Penna 的对话正在回复」
   - Penna 工作台的对话正在生成,等它说完再点。
6. 一直显示「Penna 还在出上一张」
   - 点一下屏幕上那条「Penna 正在写提示词并出图…」的提示就不再等这一张(Penna 那边在出的会照常出完,图留在 Penna 里)。
7. 开着自动出图,黄色提示「自动出图这次没成」
   - 自动出的图没成时只提醒一次原因(Penna 没开、正在回复别的对话等),之后同样的原因不再提醒,出成一张后才会再提醒。

## Contributing

1. 提一个 [Issue](https://github.com/storyAura/SillyTavern-Penna/issues) 说明要改什么
2. [Fork](https://github.com/storyAura/SillyTavern-Penna/fork) 本仓库并在自己的分支上修改
3. 提交 Pull Request

扩展调用的是 Penna 的对外接口,接口说明见 [Penna 插件规范](https://github.com/storyAura/Penna/blob/dev/docs/plugin-spec.md) 第 5、9 节。

## License

[MIT](LICENSE)

## Support

在 [Issues](https://github.com/storyAura/SillyTavern-Penna/issues) 反馈问题,或加入 Penna 反馈交流群 · QQ 群 1136061419。维护者:[storyAura](https://github.com/storyAura)
