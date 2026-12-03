import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { createServer as createHttpsServer } from 'node:https'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolveResourceList, ResolutionError, type Include } from './catalog'
import { readWorkspaceConnection, readWorkspaceDirectory, resolveDraftResourceList, resolveSceneHandoff, workspaceOrigin } from './draft'
import { draftTool, frozenTool, sceneTool } from './tools'

const protocols = ['2025-11-25', '2025-06-18', '2025-03-26']
const directoryTool = {
  name: 'list_authorized_design_sources',
  description: 'List the authorized project, captured published scenes, and draft.planningGuidance/availableScenes before choosing a scene. No Skill installation is required. Draft data is explicitly separate from published versions; a version without captured guidance stays not-captured. If multiple versions match, ask the user to choose before reading.',
  annotations: { readOnlyHint: true, openWorldHint: true },
  inputSchema: { type: 'object', properties: {}, required: [] as string[], additionalProperties: false },
}
const remoteFrozenTool = { ...frozenTool, inputSchema: { ...frozenTool.inputSchema, required: ['project', 'version'] } }
const tokenPattern = /^Bearer ([A-Za-z0-9_-]{43})$/i
const maxRequest = 16_384
type RecordValue = Record<string, unknown>
const asObject = (value: unknown): RecordValue | undefined =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : undefined

async function parseBody(req: IncomingMessage) {
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    size += chunk.length
    if (size <= maxRequest) chunks.push(chunk)
  }
  if (size > maxRequest) return { status: 413 }
  try { return { value: asObject(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } }
  catch { return { status: 400 } }
}

export function createRemoteMcp(options: {
  origin: string; workspace: string; tls?: { key: Buffer; cert: Buffer }
}) {
  const origin = new URL(workspaceOrigin(options.origin))
  const workspace = workspaceOrigin(options.workspace)
  if (origin.protocol !== 'https:') throw new Error('Remote MCP requires an HTTPS origin.')
  const listener = async (req: IncomingMessage, res: ServerResponse) => {
    const send = (status: number, payload?: unknown, headers?: Record<string, string>) => {
      res.writeHead(status, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
        ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers })
      res.end(payload === undefined ? undefined : JSON.stringify(payload))
    }
    try {
      if (req.headers.host !== origin.host || (req.headers.origin && req.headers.origin !== origin.origin)) return send(403)
      if (req.url !== '/mcp') return send(404)
      if (req.method !== 'POST') return send(405, undefined, { Allow: 'POST' })
      if (req.headers['mcp-protocol-version'] && !protocols.includes(String(req.headers['mcp-protocol-version']))) return send(400)
      const authFailure = () => send(401, undefined, { 'WWW-Authenticate': 'Bearer realm="design-workspace", error="invalid_token"' })
      const token = tokenPattern.exec(req.headers.authorization ?? '')?.[1]
      if (!token) return authFailure()
      if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) return send(415)
      const accepted = req.headers.accept ?? ''
      if (!accepted.includes('application/json') || !accepted.includes('text/event-stream')) return send(406)
      if (Number(req.headers['content-length']) > maxRequest) return send(413)
      const body = await parseBody(req)
      if (body.status) return send(body.status)
      const message = body.value
      if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return send(400)
      const { method, id } = message
      if (id !== undefined && typeof id !== 'string' && (typeof id !== 'number' || !Number.isSafeInteger(id))) return send(400)
      const params = asObject(message.params)
      const success = (result: unknown) => send(200, { jsonrpc: '2.0', id, result })
      const error = (code: number, message: string) => send(200, { jsonrpc: '2.0', id, error: { code, message } })

      const connection = { token, origin: workspace }
      let grant
      try { grant = await readWorkspaceConnection(connection) }
      catch (cause) {
        if (cause instanceof ResolutionError && cause.code === 'DRAFT_ACCESS_INVALID') return authFailure()
        if (cause instanceof ResolutionError && cause.code === 'DRAFT_PROJECT_FORBIDDEN') return send(403)
        return send(502)
      }
      const project = asObject(grant?.project)
      if (!project || typeof project.id !== 'string' || (grant?.scope !== 'resource-list' && grant?.scope !== 'scene-handoff')) return send(502)
      const tools = grant.scope === 'scene-handoff' ? [directoryTool, sceneTool, remoteFrozenTool] : [directoryTool, draftTool]
      if (id === undefined) return send(202)
      if (method === 'initialize') {
        if (typeof params?.protocolVersion !== 'string' || !asObject(params.clientInfo) || !asObject(params.capabilities)) return error(-32602, 'Invalid initialization')
        return success({ protocolVersion: protocols.includes(params.protocolVersion) ? params.protocolVersion : protocols[0],
          capabilities: { tools: {} }, serverInfo: { name: 'design-workspace-remote', version: '0.1.0' } })
      }
      if (method === 'ping') return success({})
      if (method === 'tools/list') return success({ tools })
      if (method !== 'tools/call') return error(-32601, 'Method not found')

      const tool = tools.find(item => item.name === params?.name)
      const input = asObject(params?.arguments ?? {})
      if (!tool || !input || Object.keys(input).some(key => !Object.hasOwn(tool.inputSchema.properties, key)) ||
          tool.inputSchema.required?.some(key => typeof input[key] !== 'string' || !(input[key] as string).trim()) ||
          Object.entries(input).some(([key, value]) => key === 'include'
            ? !Array.isArray(value) || value.length > 3 || value.some(section => !['rules', 'components', 'tokens'].includes(section))
            : typeof value !== 'string' || !value.trim() || value.length > 120)) return error(-32602, 'Invalid tool arguments')

      if (tool === sceneTool && input.layoutSource !== undefined && !['manifest','full'].includes(input.layoutSource as string)) return error(-32602, 'Invalid layoutSource')
      if (tool === sceneTool && input.structure !== undefined && !sceneTool.inputSchema.properties.structure.enum.includes(input.structure as never)) return error(-32602,'Invalid structure')
      const normalize = (value: string) => value.normalize('NFKC').replace(/\s+/gu, '').toLowerCase()
      const toolResult = (data: unknown, isError = false) => success({
        ...(isError ? { isError: true } : {}), structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }],
      })
      try {
        if (tool === directoryTool) return toolResult(await readWorkspaceDirectory(connection))
        if (![project.id, project.name, project.shortName, project.releaseProjectId].some(alias =>
          typeof alias === 'string' && normalize(alias) === normalize(input.project as string))) {
          throw new ResolutionError('DRAFT_PROJECT_FORBIDDEN', '当前连接仅可读取其授权项目。')
        }
        const args = { ...input, project: project.id } as {
          project: string; scene: string; version: string; page?: string;pageId?:string;structure?:string; variant?: string; state?: string; checksum?: string; layoutSource?: 'manifest'|'full'; include?: Include[]
        }
        if (tool === sceneTool) return toolResult(await resolveSceneHandoff(args, connection))
        if (tool === draftTool) return toolResult(await resolveDraftResourceList(args, connection))
        const frozen = await resolveResourceList(args)
        if (frozen.source.project.releaseProjectId !== project.releaseProjectId) {
          throw new ResolutionError('ASSET_IDENTITY_MISMATCH', '冻结列表与当前授权项目的发布身份不一致。')
        }
        return toolResult(frozen)
      } catch (cause) {
        return toolResult(cause instanceof ResolutionError ? { code: cause.code, message: cause.message } :
          { code: 'MCP_READ_FAILED', message: '资料读取失败，请核对工作区与版本。' }, true)
      }
    } catch { if (!res.headersSent) send(500) }
  }
  const server = options.tls ? createHttpsServer(options.tls, listener) : createServer(listener)
  server.requestTimeout = 15_000
  server.headersTimeout = 10_000
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = process.env.BDS_MCP_ORIGIN ?? ''
  const workspace = process.env.BDS_WORKSPACE_ORIGIN ?? ''
  const keyPath = process.env.BDS_MCP_TLS_KEY
  const certPath = process.env.BDS_MCP_TLS_CERT
  if ((keyPath && !certPath) || (!keyPath && certPath)) throw new Error('Configure both TLS files.')
  const tls = keyPath && certPath ? { key: readFileSync(keyPath), cert: readFileSync(certPath) } : undefined
  const port = Number(process.env.BDS_MCP_PORT ?? 5543)
  if (!Number.isSafeInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid MCP port.')
  const server = createRemoteMcp({ origin, workspace, tls })
  // Keep the service private. A reverse proxy can terminate TLS if certificates are not loaded here.
  server.listen(port, '127.0.0.1', () => console.log('Read-only design MCP listening on loopback.'))
}
