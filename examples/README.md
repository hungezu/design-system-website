# 组件与场景示例

此目录包含 1,161 个可独立导入的组件调用和 8 个可操作的合成业务场景。组件按 `组件名--变体.tsx` 命名，场景入口位于 `scenes/`。两类示例分别使用随仓库交付的 1.0.30 组件包与场景包。

从本目录运行以下命令。请使用 Node.js 22.12 或更高版本。首次安装会从 npm 获取锁定版本的开源依赖。

```sh
npm install
npm run dev
```

打开 Vite 输出的本地地址，选择场景或组件及变体，然后点“打开示例”。打开后的地址可以直接分享给使用同一示例服务的人。例如查询参数 `?example=scenes/dashboard` 打开数据看板，`?example=components/accordion--multiple` 打开多展开项折叠面板。

```sh
npm run typecheck
npm run build
```

`scenes/src/` 保存八个场景共用的业务组件和本地示例数据。比如资源列表、详情和编辑页复用同一个资源流程，各入口传入自己的起始视图。切换示例或刷新页面会重新创建当前示例。每个组件文件默认导出一个 React 组件，包含所需的主题和样式导入。

两份本地 npm 归档按此相对位置读取：

```text
packages/design-workspace-catalog-acceptance-1.0.30.tgz
packages/design-workspace-scene-generation-sample-1.0.30.tgz
examples/package.json
```
