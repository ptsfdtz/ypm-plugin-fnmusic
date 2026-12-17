<p align="center"><img src="icon.png" width="88" alt="fn"></p>

# fn · YesPlayMusic 飞牛音乐插件

在 Windows 版 YesPlayMusic 中直连 fnOS 飞牛音乐。无需额外部署桥接服务。此插件由社区开发，依赖非官方 Web 接口。

## 功能

- 首页展示最近入库、喜欢的音乐和个人歌单。发现页可按歌单、专辑、艺人和入库时间浏览。
- 搜索与原音质播放，读取 NAS 已有的歌词和封面。图片缓存到本机。
- 右键歌曲，选择「添加到歌单 → 新建歌单」。歌单和收藏的修改会同步到 NAS。删除歌单前请确认。

## 安装与登录

需要 Windows、YesPlayMusic 3.1.1 或以上版本和 Node.js 22 或以上版本。

1. [下载项目 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) 并解压。在 YesPlayMusic 的「设置 → 插件 → 安装插件」中选择含有 plugin.json 的文件夹。
2. 在 fn 插件设置中保存飞牛音乐直连地址，例如 https://nas.example.com/music/。暂不支持 FN Connect 中转。
3. 从系统托盘彻底退出播放器。双击解压目录里的 login.cmd，核对目标服务器后输入账号和密码。密码不回显。
4. 看到曲库数量后重新启动播放器，在音乐来源中选择 fn。令牌到期时重复第 3 步。

## 隐私和连接

首页问候语与账号名只显示 fn。登录工具会显示目标地址以便核对。请优先使用 HTTPS 和权限受限的音乐账号。局域网 HTTP 不加密，仅支持私有 IPv4 地址。

密码不会写入插件文件。登录令牌由插件保存在本地 storage.json 中，未额外加密。请勿分享插件数据目录。退出账号会清除本机会话，已缓存封面仍可能留在磁盘。

## 开发

运行 node --test test.mjs 执行离线测试，无需 NAS 或额外依赖。插件 ID 沿用 local.fnmusic，以便升级时保留配置。

参考 [YesPlayMusic 插件文档](https://github.com/qier222/YesPlayMusic/blob/v3.1.1/docs/plugins.md) 和 [飞牛音乐 Web 接口调研](https://github.com/seasonyuu/FnMusic/blob/main/api.md)。
