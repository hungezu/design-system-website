# 设计规范组件库 1.0.30

本分支提供 React 组件库通用源码、两个可本地安装的 npm 包，以及可以启动的示例应用。目录覆盖 157 个组件条目，其中 4 个为兼容入口。示例包括 13 种图表，以及资源列表、资源详情、编辑表单、数据看板、任务看板、树形管理、日程和 AI 对话 8 个场景。

## 运行示例

使用 Node.js 24 和 npm。在分支根目录执行以下命令，打开终端给出的本地地址，即可切换场景、组件及变体。

```sh
cd examples
npm install
npm run dev
```

组件的 1,161 份调用示例可直接查看 TSX。示例应用使用仓库内的安装包和合成数据，无需平台账号。[示例说明](examples/README.md)

## 在 React 项目中使用

将所需的归档下载到项目目录，从本地文件安装。组件和图表使用通用组件包，复用此仓库的业务场景时安装配套场景包。

```sh
npm install ./design-workspace-catalog-acceptance-1.0.30.tgz
```

完整的导入、样式和主题配置见[组件调用示例](examples/components/)与[场景入口](examples/scenes/)。

| 安装包 | SHA-256 |
| --- | --- |
| [通用组件包](packages/design-workspace-catalog-acceptance-1.0.30.tgz) | `7f1ffe090358b0bce2b6978133e9cca7a22ff1c7166e283b1075f313a06532b5` |
| [场景包](packages/design-workspace-scene-generation-sample-1.0.30.tgz) | `88e54dff74617b0b61b17ef72dc102dc8d3074e9e0ebbad6c2b749d3ebf3c7fe` |

## 构建源码

在分支根目录运行以下命令。构建入口是 [project-runtime.ts](src/delivery/project-runtime.ts)，生成的 JS/CSS 位于 `dist-project-runtime/`，类型声明位于 `dist-project-types/`。

```sh
npm ci
npm run build
```

这两份安装包使用本分支的公开组件源码重新生成。第三方授权声明随源码和归档提供。[版本变更](CHANGELOG.md) · [第三方声明](THIRD_PARTY_NOTICES.md)
