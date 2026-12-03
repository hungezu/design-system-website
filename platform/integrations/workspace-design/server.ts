import { createInterface } from 'node:readline'
import { resolveResourceList, ResolutionError, type Include } from './catalog'
import { resolveDraftResourceList, resolveSceneHandoff } from './draft'

import { frozenTool, draftTool, sceneTool, tools } from './tools'

const validLayoutSelector = (value: unknown) => typeof value === 'string' && Boolean(value.trim()) && value.length <= 120
const reply = (data: object) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...data }) + '\n')
const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
let state: 'starting' | 'initializing' | 'ready' = 'starting'

for await (const line of lines) {
  let request
  try { request = JSON.parse(line) }
  catch { reply({ id: null, error: { code: -32700, message: 'Parse error' } }); continue }
  if (!request || request.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    reply({ id: null, error: { code: -32600, message: 'Invalid request' } }); continue
  }
  const { id, method, params } = request
  if (id === undefined) {
    if (method === 'notifications/initialized' && state === 'initializing') state = 'ready'
    continue
  }
  const success = (result: unknown) => reply({ id, result })
  const error = (code: number, message: string) => reply({ id, error: { code, message } })
  if (method === 'ping') { success({}); continue }
  if (method === 'initialize' && state === 'starting') {
    if (typeof params?.protocolVersion !== 'string' || !params.clientInfo || !params.capabilities) { error(-32602, 'Invalid initialization parameters'); continue }
    state = 'initializing'
    success({ protocolVersion: '2025-11-25', capabilities: { tools: {} }, serverInfo: { name: 'frozen-design-workspace', version: '0.1.0' } })
    continue
  }
  if (state !== 'ready') { error(-32002, 'Initialize the MCP session first'); continue }
  if (method === 'tools/list') { success({ tools }); continue }
  if (method !== 'tools/call') { error(-32601, 'Method not found'); continue }
  const args = params?.arguments
  const tool = tools.find(item => item.name === params?.name)
  if (!tool || !args || Array.isArray(args) || typeof args !== 'object' ||
      Object.keys(args).some(key => !Object.hasOwn(tool.inputSchema.properties, key)) ||
      typeof args.project !== 'string' || !args.project.trim() ||
      (tool !== frozenTool && args.project.length > 120) ||
      (tool === sceneTool && (!sceneTool.inputSchema.properties.scene.enum.includes(args.scene) ||
        typeof args.version !== 'string' || args.version.length > 80 ||
        (args.variant !== undefined && !sceneTool.inputSchema.properties.variant.enum.includes(args.variant)) ||
        (args.state !== undefined && !sceneTool.inputSchema.properties.state.enum.includes(args.state)) ||
        (args.layoutSource !== undefined && !sceneTool.inputSchema.properties.layoutSource.enum.includes(args.layoutSource)))) ||
      (args.pageId!==undefined&&(typeof args.pageId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.pageId))) ||
      (args.structure!==undefined&&(typeof args.structure!=='string'||!sceneTool.inputSchema.properties.structure.enum.includes(args.structure))) ||
      (args.page !== undefined && !validLayoutSelector(args.page)) ||
      (tool === draftTool && args.variant !== undefined && (!validLayoutSelector(args.variant) || args.page === undefined)) ||
      (args.checksum !== undefined && (typeof args.checksum !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(args.checksum))) ||
      (args.version !== undefined && (typeof args.version !== 'string' || !args.version.trim())) ||
      (args.include !== undefined && (!Array.isArray(args.include) || args.include.some((item: unknown) => !['rules', 'components', 'tokens'].includes(item as string))))) {
    error(-32602, 'Invalid tool name or arguments'); continue
  }
  try {
    const input = args as { project: string; version?: string; page?: string; variant?: string; checksum?: string; include?: Include[] }
    const data = tool === sceneTool ? await resolveSceneHandoff(args)
      : tool === draftTool ? await resolveDraftResourceList(input) : await resolveResourceList(input)
    success({ structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] })
  } catch (err) {
    const data = err instanceof ResolutionError
      ? { code: err.code, message: err.message, details: err.details }
      : tool !== frozenTool
        ? { code: 'DRAFT_WORKSPACE_UNAVAILABLE', message: '读取工作区草稿失败，请检查连接后重试。' }
        : { code: 'ASSET_READ_FAILED', message: '本机冻结资产读取失败，请核对文件和版本。' }
    success({ isError: true, structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] })
  }
}
