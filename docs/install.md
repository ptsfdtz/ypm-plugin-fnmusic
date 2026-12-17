# 安装与登录

## 快速安装

打开 **YesPlayMusic → 设置 → 插件 → 安装插件**，复制下面的仓库地址并粘贴，核对插件名称为 **飞牛音乐** 后安装。

```text
github.com/ptsfdtz/ypm-plugin-fnmusic
```

**首次使用还需登录一次。** 请先在 Windows 上安装 [Node.js 22 或更高版本](https://nodejs.org/zh-cn/download)，并确认浏览器能直接打开飞牛音乐。NAS 端无需安装额外服务。

<details>
<summary>无法通过仓库地址安装？改用 ZIP 本地安装</summary>

[下载完整 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) 并解压。在安装插件窗口选择「从本地文件夹安装」，选中包含 `plugin.json` 的目录。保留解压后的文件夹，首次登录和续登时都能用到。

</details>

## 首次登录

1. **保存地址。** 在「设置 → 插件 → 飞牛音乐 → 设置」填写飞牛音乐直连地址，例如 `https://nas.example.com/music/`，点击保存。目前不支持 FN Connect 中转链接。
2. **找到登录工具。** 在插件页点击「打开插件目录」，进入 `local.fnmusic`。如果找不到 `login.cmd`，请[下载完整 ZIP](https://github.com/ptsfdtz/ypm-plugin-fnmusic/archive/refs/heads/main.zip) 并解压，保留同目录的其他文件。
3. **登录飞牛。** 从 Windows 系统托盘彻底退出 YesPlayMusic。双击 `login.cmd`，核对窗口里的服务器地址，再输入账号和密码。输入密码时屏幕不会显示字符，输完按回车即可。
4. **开始听歌。** 看到「已读取飞牛曲库」和歌曲数量后，重新打开 YesPlayMusic，在「设置 → 插件 → 音乐来源」中选择 **飞牛音乐**。

> [!TIP]
> 登录过期时，重复第 3、4 步即可。重新安装插件不会替代登录。

## 隐私与连接

- 优先使用 HTTPS 和权限受限的音乐账号。HTTP 仅支持私有 IPv4 地址，传输不加密，请仅在可信局域网内使用。
- 登录工具不会把密码写入插件文件。登录令牌保存在本机插件数据目录的 `storage.json` 中，未额外加密。退出账号会清除本机会话，封面缓存可能仍保留在磁盘上。
- 反馈问题时请遮盖服务器地址、账号和私人曲库信息。请勿上传插件数据目录、密码、Cookie 或令牌。

[返回项目首页](../README.md) · [常见问题](faq.md)
