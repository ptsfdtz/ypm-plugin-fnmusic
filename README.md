<p align="center">
  <img src="https://raw.githubusercontent.com/ptsfdtz/ypm-plugin-fnmusic/2a665cc67d4e4e9a480f86c34a3b5e714b571a26/icon.png" width="92" height="92" alt="飞牛音乐">
</p>
<h1 align="center">YesPlayMusic 飞牛音乐插件</h1>
<p align="center">
  用 YesPlayMusic 听飞牛 NAS 里的音乐，直接管理 fnOS 上的收藏和歌单。<br>
  <sub>Play your fnOS Music library in YesPlayMusic. No bridge or Docker service required.</sub>
</p>
<p align="center">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-0078D4?style=flat-square">
  <img alt="YesPlayMusic 3.1.1+" src="https://img.shields.io/badge/YesPlayMusic-3.1.1%2B-2463EB?style=flat-square">
  <img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-387A3B?style=flat-square">
</p>
<p align="center">
  <a href="docs/install.md">安装与登录</a> · <a href="docs/guide.md">使用指南</a> · <a href="docs/faq.md">常见问题</a> · <a href="docs/contributing.md">参与贡献</a>
</p>

## 快速开始

在 **YesPlayMusic → 设置 → 插件 → 安装插件** 中粘贴仓库地址。

```text
github.com/ptsfdtz/ypm-plugin-fnmusic
```

1. 打开「飞牛音乐」插件设置，保存 NAS 上的飞牛音乐直连地址。
2. 从系统托盘退出播放器，运行插件目录中的 `login.cmd` 登录。首次使用需安装 [Node.js 22+](https://nodejs.org/zh-cn/download)。
3. 重新打开播放器，在「音乐来源」选择 **飞牛音乐**。

[查看完整安装步骤](docs/install.md) · [下载 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) · [提交问题](https://github.com/ptsfdtz/ypm-plugin-fnmusic/issues)

## 用自己的曲库发现音乐

| 入口 | 可以做什么 |
| --- | --- |
| 首页 | 每天早上 6 点更新最多 24 首推荐，或打开私人 FM 连续听歌 |
| 发现 | 按曲库里的风格标签浏览专辑，打开自动生成的精选歌单 |
| 音乐库 | 用 Cover Flow 翻阅封面，搜索歌曲、专辑、艺人和歌单 |
| 播放页 | 播放原音质音频，查看封面和同步歌词，收藏歌曲 |

右键歌曲即可新建歌单。个人歌单和收藏会同步到飞牛 NAS，自动推荐的歌单只在插件内展示。

本项目是第三方插件，使用飞牛音乐 Web 接口。需要能直接访问飞牛音乐，暂不支持 FN Connect 中转。请优先使用 HTTPS，妥善保管[本地登录令牌](docs/install.md#隐私与连接)。
