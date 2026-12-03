import { isIPv4 } from 'node:net'
import { ResolutionError, type Include } from './catalog'

export function workspaceOrigin(value: string): string {
  // The configured address is an origin only. The request path is fixed below.
  if (!/^https?:\/\/[^\s/?#@\\]+\/?$/i.test(value)) {
    throw new ResolutionError('DRAFT_ORIGIN_INVALID', '工作区地址须为 HTTPS 或本机 HTTP 源地址。')
  }
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new ResolutionError('DRAFT_ORIGIN_INVALID', '工作区地址格式无效。')
  }
  const loopback = url.hostname === 'localhost' || url.hostname === '[::1]' ||
    (isIPv4(url.hostname) && url.hostname.startsWith('127.'))
  if (url.protocol === 'http:' && !loopback) {
    throw new ResolutionError('DRAFT_ORIGIN_INVALID', '远程工作区须使用 HTTPS。')
  }
  return url.origin
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined
}

function matchesSelector(item: Record<string, unknown> | undefined, selector: string) {
  const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase()
  return [item?.id, item?.name].some(value => typeof value === 'string' && normalize(value) === normalize(selector))
}

type WorkspaceConnection = { origin: string; token: string }

async function readWorkspaceContract(path: '/api/mcp/draft/resource-list' | '/api/mcp/scene-handoff' | '/api/mcp/connection' | '/api/mcp/directory', query: URLSearchParams, connection?: WorkspaceConnection) {
  const configuredOrigin = connection?.origin ?? process.env.BDS_WORKSPACE_ORIGIN
  const accessToken = connection?.token ?? process.env.BDS_DRAFT_ACCESS_TOKEN
  if (!configuredOrigin || !accessToken) {
    const scope = path === '/api/mcp/scene-handoff' ? '项目场景资料' : '已保存的资源列表'
    throw new ResolutionError('DRAFT_CONNECTION_REQUIRED', `请先在 MCP 主机配置工作区地址和「${scope}」连接凭证。`)
  }
  if (!/^[A-Za-z0-9._~+\/-]+=*$/.test(accessToken)) {
    throw new ResolutionError('DRAFT_CREDENTIAL_INVALID', '草稿访问凭据格式无效，请重新连接工作区。')
  }
  const endpoint = new URL(path, workspaceOrigin(configuredOrigin))
  endpoint.search = query.toString()

  let response: Response
  try {
    response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new ResolutionError('DRAFT_WORKSPACE_TIMEOUT', '连接工作区超时，请检查服务地址后重试。')
    }
    throw new ResolutionError('DRAFT_WORKSPACE_UNAVAILABLE', '无法连接工作区，请检查服务地址后重试。')
  }
  if (response.status >= 300 && response.status < 400) {
    await response.body?.cancel()
    throw new ResolutionError('DRAFT_REDIRECT_BLOCKED', '工作区地址发生跳转，请配置草稿服务的实际地址。')
  }

  const data = asRecord(await response.json().catch(() => undefined))
  if (!response.ok) {
    const code = typeof data?.code === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/.test(data.code) && !data.code.includes(accessToken)
      ? data.code : 'DRAFT_WORKSPACE_REQUEST_FAILED'
    const message = typeof data?.message === 'string' && data.message.length > 0 && data.message.length <= 240 && !data.message.includes(accessToken)
      ? data.message : '工作区拒绝读取草稿，请检查连接、项目及访问权限。'
    throw new ResolutionError(code, message)
  }

  return data
}

export function readWorkspaceConnection(connection: WorkspaceConnection) {
  return readWorkspaceContract('/api/mcp/connection', new URLSearchParams(), connection)
}

export function readWorkspaceDirectory(connection: WorkspaceConnection) {
  return readWorkspaceContract('/api/mcp/directory', new URLSearchParams(), connection)
}

export async function resolveDraftResourceList(input: { project: string; page?: string; variant?: string; checksum?: string; include?: Include[] }, connection?: WorkspaceConnection) {
  const query = new URLSearchParams({ project: input.project.trim() })
  if (input.page !== undefined) query.set('page', input.page.trim())
  if (input.variant !== undefined) query.set('variant', input.variant.trim())
  if (input.checksum !== undefined) query.set('checksum', input.checksum)
  if (input.include?.length) query.set('include', [...new Set(input.include)].join(','))
  const data = await readWorkspaceContract('/api/mcp/draft/resource-list', query, connection)
  const source = asRecord(data?.source)
  const project = asRecord(source?.project)
  const scene = asRecord(data?.scene)
  const theme = asRecord(data?.theme)
  if (input.checksum !== undefined && source?.checksum !== input.checksum) {
    throw new ResolutionError('DRAFT_SOURCE_CHANGED', '本次草稿资料已变化，请在项目场景页重新准备 AI 资料。')
  }
  if (input.page !== undefined) {
    const layout = asRecord(scene?.layout)
    const page = asRecord(layout?.page)
    const variant = asRecord(layout?.variant)
    if (!asRecord(layout?.shell) || !matchesSelector(page, input.page) || typeof variant?.id !== 'string' ||
        (input.variant !== undefined && !matchesSelector(variant, input.variant)) ||
        typeof source?.layoutRevision !== 'number' || !Number.isSafeInteger(source.layoutRevision) || source.layoutRevision < 0) {
      throw new ResolutionError('DRAFT_LAYOUT_RESPONSE_INVALID', '工作区未返回请求的页面布局与修订，请核对项目、页面和服务版本。')
    }
  }
  if (source?.kind !== 'workspace-saved-draft' || source.version !== 'draft' ||
      typeof source.themeRevision !== 'number' || !Number.isSafeInteger(source.themeRevision) || source.themeRevision < 0 ||
      typeof source.checksum !== 'string' || !source.checksum || typeof source.runtimeBuildId !== 'string' || !source.runtimeBuildId ||
      !project || !['id', 'name', 'releaseProjectId'].every(key => typeof project[key] === 'string' && project[key]) ||
      scene?.id !== 'template-list' || typeof scene.version !== 'string' || !scene.version ||
      !asRecord(scene.template) || !Array.isArray(scene.patterns) ||
      !Array.isArray(data?.requiredComponents) || !Array.isArray(data?.approvedComponents) ||
      asRecord(data?.executablePackage)?.status !== 'draft-runtime-reference' ||
      (input.include?.includes('rules') && scene.rules === undefined) ||
      (input.include?.includes('components') && !Array.isArray(data?.componentApi)) ||
      (input.include?.includes('tokens') && (!asRecord(theme?.tokens) || typeof theme?.css !== 'string'))) {
    throw new ResolutionError('DRAFT_RESPONSE_INVALID', '工作区未返回完整的已保存草稿，请核对项目和服务版本。')
  }
  return data
}

export async function resolveSceneHandoff({ project, version, scene, variant = 'basic', state = 'ready', checksum, layoutSource,pageId,structure }: {
  project: string; version: string; scene: string; variant?: string; state?: string; checksum?: string; layoutSource?: 'manifest'|'full';pageId?:string;structure?:string
}, connection?: WorkspaceConnection) {
  const query = new URLSearchParams({ project: project.trim(), version, scene, variant, state })
  if(pageId!==undefined)query.set('pageId',pageId)
  if(structure!==undefined)query.set('structure',structure)
  if (layoutSource !== undefined) query.set('layoutSource', layoutSource)
  if (checksum !== undefined) query.set('checksum', checksum)
  const data = await readWorkspaceContract('/api/mcp/scene-handoff', query, connection)
  const source = asRecord(data?.source)
  const identity = asRecord(source?.project)
  const selection = asRecord(data?.scene)
  if(structure!==undefined&&selection?.structure!==structure)throw new ResolutionError('SCENE_RESPONSE_INVALID','场景几何与请求不一致。')
  const theme = asRecord(data?.theme)
  const draft = version === 'draft'
  const layoutArtifact=asRecord(data?.layoutArtifact)
  const resolvedPage=asRecord(data?.resolvedPageLayout)
  if(pageId!==undefined && (resolvedPage?.pageId!==pageId || resolvedPage.sceneId!==scene || resolvedPage.variant!==variant))throw new ResolutionError('SCENE_RESPONSE_INVALID','页面映射与请求的页面、场景或布局变体不一致。')
  if(layoutArtifact?.status==='available'&&layoutArtifact.sourceMode!==(layoutSource ?? 'manifest'))throw new ResolutionError('SCENE_RESPONSE_INVALID','布局源码模式与请求不一致。')
  if (checksum !== undefined && source?.checksum !== checksum) {
    throw new ResolutionError('SCENE_SOURCE_CHANGED', '本次场景资料已变化，请在项目场景页重新准备 AI 资料。')
  }
  const normalize = (value: string) => value.normalize('NFKC').replace(/\s+/gu, '').toLowerCase()
  if (source?.kind !== (draft ? 'workspace-saved-draft' : 'workspace-frozen') || source.version !== version ||
      ![identity?.id, identity?.name, identity?.shortName, identity?.releaseProjectId]
        .some(value => typeof value === 'string' && normalize(value) === normalize(project)) ||
      typeof source.runtimeBuildId !== 'string' || !source.runtimeBuildId ||
      typeof source.checksum !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(source.checksum) ||
      (draft && ![source.themeRevision, source.layoutRevision].every(value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0)) ||
      selection?.id !== scene || selection.variant !== variant || selection.state !== state || typeof selection.version !== 'string' ||
      !asRecord(selection.template) || !Array.isArray(selection.patterns) || !asRecord(theme?.tokens) || typeof theme?.css !== 'string' ||
      !Array.isArray(data?.requiredComponents) || !Array.isArray(data?.approvedComponents) || !Array.isArray(data?.componentApi) ||
      typeof asRecord(data?.executablePackage)?.status !== 'string') {
    throw new ResolutionError('SCENE_RESPONSE_INVALID', '工作区返回的资料与请求的项目、版本或场景不一致。')
  }
  return data
}
