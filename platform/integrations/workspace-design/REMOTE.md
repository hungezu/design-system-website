# 自托管 MCP 网关

此仓库提供 MCP 的 stdio 入口和可选的 HTTP 网关程序。公开分支未部署网关。通用 Skill 0.5.2 携带八类场景的选择流程。真实项目资料由实际绑定的工作区提供。

在工作区确认读取范围后，将下列参数作为服务环境变量提供给网关进程。证书和私钥由部署者管理。

| 环境变量 | 用途 |
| --- | --- |
| `BDS_WORKSPACE_ORIGIN` | 工作区服务的源 |
| `BDS_MCP_ORIGIN` | 对外提供 MCP 的 HTTPS 源 |
| `BDS_MCP_PORT` | 本机监听端口，默认 5543 |
| `BDS_MCP_TLS_KEY`、`BDS_MCP_TLS_CERT` | 网关进程直接提供 TLS 时使用的本机文件路径 |

从 `platform/` 运行 `node --import tsx integrations/workspace-design/remote.ts`。服务监听回环地址；由部署者设置反向代理或本地 TLS。客户端连接到网关的 `/mcp` 路径，在请求头传入工作区签发的短期 Bearer 凭证。网关验证请求目标、Origin、凭证、项目及读取范围。凭证过期或离开项目后，需要重新从工作区取得授权。

客户端可以先列出可访问项目的来源，再选草稿或已冻结版本。只有快照捕获且项目已批准的场景、导出和依赖才会返回；缺失的历史资料会显示其状态。安装与 stdio 入口见[客户端说明](CLIENTS.md)。
