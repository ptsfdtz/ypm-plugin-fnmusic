<p align="center">
  <img src="./icon.png" width="92" height="92" alt="fn">
</p>
<h1 align="center">fn · YesPlayMusic 飞牛音乐插件</h1>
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
  <a href="#快速安装">快速安装</a> · <a href="#首次登录">首次登录</a> · <a href="#使用指南">使用指南</a> · <a href="#常见问题">常见问题</a> · <a href="https://github.com/ptsfdtz/ypm-plugin-fnmusic/issues">反馈问题</a>
</p>

## 快速安装

打开 **YesPlayMusic → 设置 → 插件 → 安装插件**，复制下面的仓库地址并粘贴，核对插件名称为 **fn** 后安装。

```text
github.com/ptsfdtz/ypm-plugin-fnmusic
```

**首次使用还需登录一次。** 请先在 Windows 上安装 [Node.js 22 或更高版本](https://nodejs.org/zh-cn/download)，并确认浏览器能直接打开飞牛音乐。NAS 端无需安装额外服务。

<details>
<summary>无法通过仓库地址安装？改用 ZIP 本地安装</summary>

[下载完整 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) 并解压。在安装插件窗口选择「从本地文件夹安装」，选中包含 `plugin.json` 的目录。保留解压后的文件夹，首次登录和续登时都能用到。

</details>

## 首次登录

1. **保存地址。** 在「设置 → 插件 → fn → 设置」填写飞牛音乐直连地址，例如 `https://nas.example.com/music/`，点击保存。目前不支持 FN Connect 中转链接。
2. **找到登录工具。** 在插件页点击「打开插件目录」，进入 `local.fnmusic`。如果找不到 `login.cmd`，请[下载完整 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) 并解压，保留同目录的其他文件。
3. **登录飞牛。** 从 Windows 系统托盘彻底退出 YesPlayMusic。双击 `login.cmd`，核对窗口里的服务器地址，再输入账号和密码。输入密码时屏幕不会显示字符，输完按回车即可。
4. **开始听歌。** 看到「已读取飞牛曲库」和歌曲数量后，重新打开 YesPlayMusic，在「设置 → 插件 → 音乐来源」中选择 **fn**。

> [!TIP]
> 登录过期时，重复第 3、4 步即可。重新安装插件不会替代登录。

## 使用指南

| 想做什么 | 在哪里操作 |
| --- | --- |
| 听最近入库的歌 | 首页 → 最近入库，也可以直接播放「我喜欢的音乐」 |
| 浏览唱片和歌手 | 发现 → 我的歌单、专辑、艺人或最近入库 |
| 搜索 NAS 曲库 | 搜索 → 歌曲、专辑、艺人或歌单 |
| 边听边看歌词 | 打开正在播放页面，显示飞牛曲库已有的封面和时间轴歌词 |
| 新建歌单 | 右键歌曲 → 添加到歌单 → 新建歌单 |
| 管理收藏和歌单 | 点击歌曲旁的爱心，或在歌单内添加、移除歌曲及修改歌单名称 |

fn 直接读取飞牛音乐的原始音频流。**修改收藏、编辑或删除歌单会同步到 NAS**，请在删除前核对歌单名称。

## 常见问题

**测试连接提示需要认证，地址填错了吗？**

服务器可能已经可以访问，只是还没有登录。先保存地址，再按[首次登录](#首次登录)完成授权。若网页也打不开，请检查协议、端口和 `/music/` 路径。

**双击登录工具后提示找不到 node，怎么办？**

在命令提示符运行 `node -v`，确认版本为 22 或更高。刚安装完 Node.js 时，请关闭旧终端，再重新运行登录工具。

**为什么部分歌曲没有歌词或封面？**

插件使用飞牛音乐已有的元数据。先在飞牛音乐网页上查看同一首歌是否有封面和歌词。纯文本歌词没有时间戳，无法逐行跟随播放进度。

**如何更新？**

使用仓库地址安装的用户可在插件设置里检查更新。本地安装的用户可重新下载 ZIP 并从解压目录安装。插件 ID 保持为 `local.fnmusic`，便于沿用原有配置。

## 隐私与连接

- 优先使用 HTTPS 和权限受限的音乐账号。HTTP 仅支持私有 IPv4 地址，传输不加密，请仅在可信局域网内使用。
- 登录工具不会把密码写入插件文件。登录令牌保存在本机插件数据目录的 `storage.json` 中，未额外加密。退出账号会清除本机会话，封面缓存可能仍保留在磁盘上。
- 反馈问题时请遮盖服务器地址、账号和私人曲库信息。请勿上传插件数据目录、密码、Cookie 或令牌。

## 反馈与贡献

欢迎在 [Issues](https://github.com/ptsfdtz/ypm-plugin-fnmusic/issues) 提交兼容性反馈或功能建议。报告问题时，请附上 YesPlayMusic、飞牛音乐和插件版本，以及复现步骤、预期结果和实际表现。

提交 Pull Request 前，在项目根目录运行离线测试。无需连接 NAS 或安装第三方依赖。

```sh
node --test test.mjs
```

本项目是社区维护的第三方插件，依赖飞牛音乐非官方 Web 接口。感谢 [YesPlayMusic](https://github.com/qier222/YesPlayMusic)、[插件开发文档](https://github.com/qier222/YesPlayMusic/blob/v3.1.1/docs/plugins.md) 和 [FnMusic 接口调研](https://github.com/seasonyuu/FnMusic/blob/main/api.md)。
