# 在 AI 客户端使用工作区资料

在平台首页选择“下载通用 AI Skill”可取得 `project-resource-list-0.5.2.zip`。解压后将整个 `project-resource-list/` 交给客户端的技能安装入口。包内的规划说明适用于网站的八类场景，也可通过项目的离线交付资料阅读。

## 通过本地 MCP 工具读取资料

先进入 `platform/`，完成 `npm ci`。为支持 stdio 的客户端配置以下启动参数。

| 字段 | 值 |
| --- | --- |
| 工作目录 | 当前仓库的 `platform/` |
| 程序 | `node` |
| 参数 | `--import tsx integrations/workspace-design/server.ts` |
| `BDS_WORKSPACE_ORIGIN` | 自己启动或已获准访问的工作区源 |
| `BDS_DRAFT_ACCESS_TOKEN` | 在该工作区的项目概览中生成的临时连接凭证 |

读取当前草稿时，先在目标项目中选择“连接 AI”及所需的资源列表或场景范围。使用客户端的环境变量或凭证管理功能传入凭证。完成后可在平台撤销连接。读取仓库附带的冻结资料时提供该项目及版本，由工具核验所选条目。

公开仓库未部署共享 HTTP MCP 端点。自托管网关的配置见[远程部署说明](REMOTE.md)。通用 Skill 的六个成员文件、版本和 SHA-256 可由项目维护者从 `platform/` 执行 `node --import tsx scripts/verify-team-skill.ts` 核对。
