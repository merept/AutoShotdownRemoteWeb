# AutoShotdownRemoteWeb

AutoShutdown 远程控制的网页端，提供 PIN 配对、设备列表、任务状态，以及立即关机、倒计时、指定时间和取消操作。

## 本机启动

建议使用 Node.js 22.12 或更新的 LTS 版本。

```sh
npm ci
npm run dev
```

执行 `npm run build` 可检查类型并生成静态产物。

作为 AutoShutdown 子模块开发时，可在父仓库执行 `docker compose -f remote-control/compose.yaml up web`。

本机联调可在父仓库执行 `docker compose -f remote-control/compose.yaml up`，然后用 `npm run dev:tauri` 启动桌面模拟预览。点击主窗口标题栏的账号图标，打开「远程控制」窗口，开启远控并生成 PIN。在浏览器打开 `http://127.0.0.1:5173`，输入 PIN 后在桌面端确认授权。

`src/app` 负责应用组装，`src/pages` 放页面，`src/features` 放独立功能，`src/shared` 放共享代码。

## 许可证

[MIT](LICENSE)
