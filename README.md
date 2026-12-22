# AutoShotdownRemoteWeb

AutoShutdown 远程控制的网页端，提供 PIN 配对、设备列表、任务状态，以及立即关机、倒计时、指定时间和取消操作。

## 自部署

部署时选择与正式安装版对应的 AutoShutdown 父仓库版本，按它锁定的提交克隆 Server 和 Web 子模块，再生成部署文件。无需查找发布包。具体命令见 [DEPLOY.md](https://github.com/merept/AutoShutdown/blob/master/DEPLOY.md)，可交给 agent 执行。

1. 发布控制网页到公网 HTTPS 站点的首页，例如 `https://remote.example.com/`。
2. 在同一域名下接入 [远控服务端](https://github.com/merept/AutoShotdownRemoteServer)。`/api/*` 提供浏览器接口，`/device` 用于桌面端连接。
3. 在 Windows 正式安装版的「设置 → 远程控制」填写实际部署的 HTTPS 站点地址。移开焦点，等待验证和保存。

## 使用

1. 在桌面标题栏打开「远程控制」，打开开关并生成 PIN。
2. 用日常浏览器打开控制网页，输入 PIN 并提交，在桌面确认授权。
3. 看到设备在线后，从网页顶栏选择立即、倒计时或定时，设置所需电源动作并确认。
4. 同一站点下保留浏览器 Cookie 即可重开页面继续控制。Cookie 过期、被清除或授权被撤销后，需要重新配对。

## 许可证

[MIT](LICENSE)
