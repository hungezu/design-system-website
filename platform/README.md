# 本地运行设计规范管理平台

需要 Node.js 24 和 npm。请克隆整个仓库并保留 `platform/`、`examples/` 和 `packages/` 的相对位置。平台构建会使用同仓库的场景源码和随附的安装包准备下载页、八个场景入口与配套清单。

```sh
cd platform
npm ci
npm run build
npm start
```

**首次登录**　打开终端给出的地址，默认是 `http://127.0.0.1:5174`。按终端给出的文件路径读取本机一次性初始化码，输入码、自选邮箱和密码，创建此工作区的第一位管理员。数据库和会话归这份本地实例所有。后续可从“项目”创建工作区、邀请成员，并按角色管理草稿与正式版本。

**开发模式**　在本目录运行 `npm run dev`。浏览器访问 Vite 的本机地址，默认 `http://127.0.0.1:5173`，开发服务将 API 转发到本机 5174 端口。开发和生产默认占用同一后端端口，运行其中一种即可。

**管理和交付**　项目内可查阅基础规范，编辑主题和布局，配置成员，在“版本”中冻结草稿并生成组件包。安装包从该项目的已发布版本产生。首次运行需要从源码构建对应的运行时归档，请等待终端显示服务地址。

| 本地设置 | 用途 |
| --- | --- |
| `WORKSPACE_DB` | SQLite 数据库文件，默认 `.workspace/workspace.sqlite` |
| `WORKSPACE_PORT` | 生产工作区服务端口，默认 5174 |
| `APP_ORIGIN` | 用户实际打开的工作区来源。自定义主机或代理时应与协议、主机和端口一致 |
| `WORKSPACE_RUNTIME_ARCHIVES` | 与源码对应的项目运行时归档目录，默认 `artifacts/runtime-builds` |
| `VITE_STORYBOOK_URL` | 可选的外部 Storybook 地址，构建时设置 |

## 使用入口

| 路径 | 用途 |
| --- | --- |
| `/`、`/search` | 工作台和全站搜索 |
| `/assets`、`/components`、`/patterns` | 设计资产、组件和场景方案 |
| `/templates/system-examples` | 提交结果、错误恢复、权限提示及空状态演示 |
| `/projects`、`/users` | 授权项目和账号管理 |
| `/downloads/index.html` | 公开组件包、场景包和通用 Skill |
| `/generated-scenes-current/index.html#dashboard` | 使用合成数据的可运行场景，示例链接可直接分享给同一服务的使用者 |

AI 连接、工具和交付命令见[工作区集成目录](integrations/workspace-design/)。涉及项目草稿的调用仍需按工作区授权；从网站用户界面创建的本地连接按项目限定范围。
