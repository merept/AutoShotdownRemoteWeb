# AutoShotdownRemoteWeb

AutoShutdown 远程控制的网页端。当前提供 React、TypeScript、Vite 和 Ant Design 的项目入口。

## 本机启动

建议使用 Node.js 22.12 或更新的 LTS 版本。

```sh
npm ci
npm run dev
```

执行 `npm run build` 可检查类型并生成静态产物。

作为 AutoShutdown 子模块开发时，可在父仓库执行 `docker compose -f remote-control/compose.yaml up web`。

`src/app` 负责应用组装，`src/pages` 放页面，`src/features` 放独立功能，`src/shared` 放共享代码。

## 许可证

[MIT](LICENSE)
