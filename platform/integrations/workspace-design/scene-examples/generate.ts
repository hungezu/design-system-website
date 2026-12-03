import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, writeFile, cp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { createWorkspace } from '../../../server/workspace'
import { readRuntimeArchive, sha256 } from '../../../server/runtime-archive'
import runtimeIdentity from '../../../src/data/generated/runtime-build.json'
import { RUNTIME_COMPONENT_REGISTRY } from '../../../src/runtime/registry'
import { canonicalJson } from '../../../src/services/release-snapshot'
import { verifyProjectSceneHandoff, type ProjectSceneHandoffData } from '../../../src/services/project-scene-handoff'
import { deriveBrandPalette, contrastRatio } from '../../../src/services/theme-colors'
import type { LocalReleaseSnapshot } from '../../../src/services/release-catalog'
import type { ProjectConfig } from '../../../src/types/design-system'
import { computeRuntimeIdentity } from '../../../scripts/runtime-identity'
import { fileHash, sampleFiles, sceneGeneratorSources } from '../../../scripts/current-scene-samples'
import { resolveSceneShell } from '../../../src/services/project-layout'
import type { DesignMarkdownPreviewResponse } from '../../../src/services/design-markdown-import'
import appearance from './public-synthetic-appearance.json'

const here = import.meta.dirname
const root = resolve(here, '../../..')
const skill=await readFile(join(root,'integrations/workspace-design/project-resource-list/SKILL.md'),'utf8')
for(const instruction of ['resolve_scene_handoff','projectLayout.layouts.shell','AI 工作区布局：'])assert.ok(skill.includes(instruction),'Missing generation instruction: '+instruction)
const project = 'scene-generation-sample'
const version = '1.0.30'
const archiveRoot = resolve(process.env.SCENE_RUNTIME_ARCHIVES ?? join(root, 'artifacts/runtime-builds'))
const runtime = readRuntimeArchive(archiveRoot, runtimeIdentity.buildId)
const brandPalette = deriveBrandPalette(appearance.brand.primary)
assert.ok(brandPalette, 'The selected appearance needs a valid brand color')
const choices = [
  {scene:'template-kanban',variant:'basic',state:'ready',workflow:'KanbanWorkflow'},
  {scene:'template-calendar',variant:'basic',state:'ready',workflow:'CalendarScheduleWorkflow'},
  { scene: 'template-list', variant: 'basic', state: 'ready', workflow: 'ResourceWorkflow',pageId:'sample-resource-list' },
  { scene: 'template-detail', variant: 'related', state: 'ready', workflow: 'ResourceWorkflow' },
  { scene: 'template-form', variant: 'grouped', state: 'ready', workflow: 'ResourceWorkflow' },
  { scene: 'template-tree', variant: 'basic', state: 'ready', workflow: 'TreeResourceWorkflow' },
  { scene: 'template-dashboard', variant: 'basic', state: 'ready', workflow: 'DashboardWorkflow' },
  { scene: 'template-ai-chat', variant: 'basic', state: 'error', workflow: 'AIChatWorkflow' },
] as const
const writeJson = (file: string, value: unknown) => writeFile(file, JSON.stringify(value, null, 2) + '\n')

// Enumerate the public runtime imports actually used by the reused workflows.
const workflowExports = new Map<string, string[]>()
for (const name of new Set(choices.map(choice => choice.workflow))) {
  const source = await readFile(join(root, 'src/examples', name + '.tsx'), 'utf8')
  const names = source.match(/import\s+\{([\w,\s]+)\}\s+from '\.\.\/runtime'/)?.[1]
  assert.ok(names, `No public component imports found for ${name}`)
  workflowExports.set(name, names.split(',').map(item => item.trim()).filter(Boolean))
}
// This isolated new sample explicitly approves the optional public bar chart; no existing project is changed.
const requestedExports = [...new Set([...workflowExports.values()].flat().concat('DSBarChart'))].sort()
const registry = Object.values(RUNTIME_COMPONENT_REGISTRY)
let approvedIds = requestedExports.map(name => {
  const id = registry.find(item => item.runtimeExport === name)?.id
  assert.ok(id, `Cannot approve unregistered export ${name}`)
  return id
})

const runRoot = join(root, 'artifacts/current-scene-examples/runs')
await mkdir(runRoot, { recursive: true })
const run = await mkdtemp(join(runRoot, 'run-'))
const bootstrapToken = randomBytes(32).toString('hex')
const workspace = createWorkspace({
  root, dbPath: join(run, 'sample.sqlite'), bootstrapToken, deliveryRuntimeRoot: archiveRoot, deliveryOutputRoot: join(run, 'deliveries'),
})
let cookie = ''
workspace.server.listen(0, '127.0.0.1')
await once(workspace.server, 'listening')
const address = workspace.server.address()
assert.ok(address && typeof address !== 'string')
const origin = `http://127.0.0.1:${address.port}`
async function request<T>(path: string, expected: number, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(origin + path, {
    method, signal: AbortSignal.timeout(10_000),
    headers: { Origin: origin, Cookie: cookie, 'X-Workspace-Request': '1', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const session = response.headers.get('set-cookie')
  if (session) cookie = session.split(';')[0]
  const data = await response.json()
  assert.equal(response.status, expected, `${method} ${path}: ${data.code ?? data.error ?? ''}`)
  return data as T
}

async function capture(grant: string, input: ReadonlyArray<{ scene: string; variant: string; state: string; checksum: string }>) {
  const entry = join(root, 'integrations/workspace-design/server.ts')
  const child = spawn(process.execPath, ['--import', 'tsx', entry], {
    cwd: root, env: { ...process.env, BDS_WORKSPACE_ORIGIN: origin, BDS_DRAFT_ACCESS_TOKEN: grant },
    stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true, signal: AbortSignal.timeout(40_000),
  })
  child.stdin.on('error', () => { /* A missing response is reported by rpc. */ })
  const ended = once(child, 'close').catch(() => [null])
  const lines = createInterface({ input: child.stdout })
  const messages = lines[Symbol.asyncIterator]()
  let id = 0
  const send = (message: object) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
  async function rpc<T>(method: string, params?: object): Promise<T> {
    send({ id: ++id, method, params })
    const next = await messages.next()
    assert.ok(!next.done, `No stdio reply for ${method}`)
    assert.ok(!next.value.includes(grant), 'Stdio returned a credential')
    const reply = JSON.parse(next.value)
    assert.equal(reply.id, id)
    assert.equal(reply.error, undefined, JSON.stringify(reply.error))
    return reply.result as T
  }
  try {
    const session = await rpc<{ protocolVersion: string }>('initialize', {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'isolated-scene-generator', version: '1' },
    })
    send({ method: 'notifications/initialized' })
    const listing = await rpc<{ tools: Array<{ name: string; annotations: { readOnlyHint?: boolean } }> }>('tools/list')
    assert.equal(listing.tools.find(tool => tool.name === 'resolve_scene_handoff')?.annotations.readOnlyHint, true)
    const calls = []
    for (const selection of input) {
      const params = { name: 'resolve_scene_handoff', arguments: { project, version, ...selection } }
      const reply = await rpc<{ isError?: boolean; structuredContent: ProjectSceneHandoffData; content: Array<{ text: string }> }>('tools/call', params)
      assert.equal(reply.isError, undefined, JSON.stringify(reply.structuredContent))
      assert.deepEqual(JSON.parse(reply.content[0].text), reply.structuredContent)
      calls.push({ request: params, result: reply.structuredContent })
    }
    return { protocolVersion: session.protocolVersion, tool: 'resolve_scene_handoff', calls }
  } finally {
    child.stdin.end()
    lines.close()
    const [exitCode] = await ended
    assert.equal(exitCode, 0, 'MCP subprocess failed')
  }
}

let selected: Awaited<ReturnType<typeof capture>>
let archiveFile: string
let packageSha256: string
try {
  await request('/api/auth/setup', 201, 'POST', {
    token: bootstrapToken, email: 'scene-fixture@example.test', name: '隔离演示管理员', password: randomBytes(20).toString('hex'),
  })
  let config=await request<ProjectConfig>('/api/admin/projects',201,'POST',{id:project,name:'八类纯合成公开场景样本'})
  const missing=approvedIds.filter(id=>!config.componentIds.includes(id))
  for(let offset=0;offset<missing.length;offset+=5)config=await request<ProjectConfig>(`/api/projects/${project}/components`,200,'POST',{componentIds:missing.slice(offset,offset+5),baseComponentIds:config.componentIds})
  approvedIds=[...config.componentIds] // normal API/CAS approval only; no fixture SQL bypass
  const base = `/api/projects/${project}`
  const theme = await request<{ revision: number; theme: Record<string, unknown> }>(base + '/theme', 200)
  await request(base + '/theme', 200, 'PUT', {
    revision: theme.revision,
    theme: {
      ...theme.theme,
      ...brandPalette,
      brandPrimary: appearance.brand.primary,
      brandHover: appearance.brand.hover,
      surfaceCanvas: appearance.shell.canvas,
      surfacePrimary: appearance.shell.workspaceBackground,
    },
  })
  const markdown = '# 当前场景生成参考\n\n使用八类纯合成场景，保留主题和获准组件；AI 首屏可输入，真实业务由宿主提供。\n\n## 项目外框\n顶栏高度：64px\n侧栏宽度：184px\n工作区边距：16px\n\n## template-ai-chat\n工作区边距：12px\n\n## template-form\n工作区边距：24px\n'
  const preview = await request<DesignMarkdownPreviewResponse>(base+'/draft/design-md/preview',200,'POST',{markdown})
  await request(base+'/draft/design-md/apply',200,'POST',{markdown,documentChecksum:preview.documentChecksum,baseRevision:preview.baseRevision,baseLayoutRevision:preview.baseLayoutRevision,referenceRevision:preview.referenceRevision,acceptedChangeIds:[...preview.analysis.changes,...(preview.analysis.layoutChanges??[])].map(item=>item.id)})
  // A synthetic existing page exercises the same persisted plan as the website.
  // It belongs only to this fresh fixture; no real project records are copied.
  const savedLayout=await request<any>(base+'/layouts',200)
  await request(base+'/layouts',200,'PUT',{revision:savedLayout.revision,layouts:{...savedLayout.layouts,pages:[...savedLayout.layouts.pages,{id:'sample-resource-list',name:'资源查询（合成已有页面）',variants:[]}],pageBindings:[...(savedLayout.layouts.pageBindings??[]),{pageId:'sample-resource-list',sceneId:'template-list',layoutId:'template-list',variant:'basic',overrides:{structure:'left',sideWidth:224,contentMaxWidth:1120},source:{kind:'existing-implementation',locator:'src/examples/ResourceWorkflow.tsx'}}]}})
  await request(base + '/releases', 201, 'POST', { version, requireDeliverable: true })
  const snapshotRow = workspace.db.prepare('SELECT snapshot FROM releases WHERE projectId=? AND version=?')
    .get(project, version) as { snapshot: string }
  const snapshot = JSON.parse(snapshotRow.snapshot) as LocalReleaseSnapshot
  await workspace.deliveries.idle()
  const status=await request<any>(base+'/deliveries/'+version,200)
  assert.equal(status.status, 'ready', `Matching package failed: ${status.message ?? ''}; see the run's deliveries diagnostics`)
  const response=await fetch(origin+base+'/deliveries/'+version+'/package',{headers:{Cookie:cookie}})
  assert.equal(response.status,200)
  const downloaded={artifact:status.artifact,data:Buffer.from(await response.arrayBuffer())}
  assert.equal(downloaded.artifact.runtimeBuildId, runtimeIdentity.buildId)
  assert.equal(downloaded.artifact.snapshotSha256, sha256(canonicalJson(snapshot)))
  assert.deepEqual(downloaded.artifact.componentIds, approvedIds)
  packageSha256 = sha256(downloaded.data)
  assert.equal(downloaded.artifact.sha256, packageSha256)
  archiveFile = join(run, downloaded.artifact.archiveName)
  await writeFile(archiveFile, downloaded.data)
  await writeJson(join(run, 'matching-package.json'), {
    status: 'verified', artifact: downloaded.artifact, runtimeArchive: runtime.directory,
    workingTreeSourceHashAtStart: computeRuntimeIdentity(root).buildId,
    runtimeIsArchived: true,
  })
  const website = await Promise.all(choices.map(choice => request<ProjectSceneHandoffData>(
    base + '/scene-handoff?' + new URLSearchParams({ version, scene:choice.scene,variant:choice.variant,state:choice.state, layoutSource:'full',...('pageId'in choice?{pageId:choice.pageId}:{}) }), 200,
  )))
  const scopePath = base + '/mcp-draft-access'
  const { token } = await request<{ token: string }>(scopePath, 201, 'POST', { scope: 'scene-handoff' })
  try {
    selected = await capture(token, website.map(({ scene, source,resolvedPageLayout }) => ({
      scene: scene.id, variant: scene.variant, state: scene.state,...(resolvedPageLayout?{pageId:resolvedPageLayout.pageId}:{}), checksum: source.checksum, layoutSource:'full',
    })))
  } finally {
    await request(scopePath + '?scope=scene-handoff', 200, 'DELETE')
  }
  for (const [index, call] of selected.calls.entries()) {
    const choice=choices[index],{ scene, variant, state } = choice
    verifyProjectSceneHandoff(call.result, { projectId: project, releaseProjectId: config.releaseProjectId, version, scene, variant, state,...('pageId'in choice?{pageId:choice.pageId}:{}), layoutSource:'full' })
    assert.deepEqual(call.result, website[index], `Website and stdio diverged for ${scene}`)
  }
  await writeJson(join(run, 'mcp-stdio.json'), selected)
} finally {
  if(cookie)await request('/api/auth/logout',200,'POST',{})
  await workspace.close()
}

const installed = join(run, 'package')
execFileSync('tar.exe', ['-xzf', archiveFile, '-C', run], { windowsHide: true })
const release = JSON.parse(await readFile(join(installed, 'release.json'), 'utf8'))
const packagedTokens = JSON.parse(await readFile(join(installed, 'tokens.json'), 'utf8'))
assert.equal(packagedTokens['--brand-primary'], appearance.brand.primary)
assert.equal(packagedTokens['--brand-hover'], appearance.brand.hover)
assert.equal(packagedTokens['--surface-canvas'], appearance.shell.canvas)
assert.equal(packagedTokens['--surface-primary'], appearance.shell.workspaceBackground)
assert.equal(packagedTokens['--button-brand-filled-bg-default'], appearance.brand.primary)
const hover = packagedTokens['--button-brand-filled-bg-hover']
const hoverForeground = packagedTokens['--button-brand-filled-text-hover']
assert.equal(hover, brandPalette.brandActive)
assert.ok(contrastRatio(hoverForeground, hover) >= 4.5)
const appearanceEvidence = {
  ...appearance,
  filledButtonHover: {
    requested: appearance.brand.hover,
    actual: hover,
    foreground: hoverForeground,
    actualContrast: contrastRatio(hoverForeground, hover),
    requestedContrast: contrastRatio(hoverForeground, appearance.brand.hover),
  },
}
const installedExports = await import(pathToFileURL(join(installed, 'index.js')).href)
assert.ok(requestedExports.every(name=>Object.hasOwn(installedExports,name)),'Every actual scene import is exported by the matching approved package')
assert.equal(installedExports.RUNTIME_BUILD_ID, release.runtimeBuildId)
const plans = selected.calls.map(({ result }, index) => {
  const { source, scene, theme, requiredComponents } = result
  const template = scene.template as { name: string }
  const approved = result.approvedComponents as Array<{ id: string; runtimeExport: string }>
  const api = result.componentApi as Array<{ id: string; runtimeExport: string; props: unknown[] }>
  const pkg = result.executablePackage as { status: string; packageName: string; packageVersion: string; sha256: string }
  const imports = workflowExports.get(choices[index].workflow)!
  assert.equal(source.kind, 'workspace-frozen')
  assert.equal(source.runtimeBuildId, release.runtimeBuildId)
  assert.deepEqual(approved.map(item => item.id), release.componentIds)
  assert.deepEqual(theme.tokens, packagedTokens)
  assert.deepEqual(pkg, { status: 'ready', packageName: release.packageName, packageVersion: release.packageVersion, sha256: packageSha256 })
  for (const id of requiredComponents) assert.ok(api.some(item => item.id === id && Array.isArray(item.props)))
  for (const name of imports) assert.ok(approved.some(item => item.runtimeExport === name) && typeof installedExports[name] !== 'undefined')
  assert.equal(result.projectReference?.revision,1)
  assert.ok(result.projectLayout)
  return { source, projectReference:result.projectReference, projectLayout:result.projectLayout,...(result.resolvedPageLayout?{resolvedPageLayout:result.resolvedPageLayout}:{}),resolvedShell:result.resolvedPageLayout?.shell??resolveSceneShell(result.projectLayout.layouts,scene.id), scene: { id: scene.id, version: scene.version, variant: scene.variant, state: scene.state,...(result.scene.structure?{structure:result.scene.structure}:{}), name: template.name },
    approvedImports: imports, requiredComponents, tokens: theme.tokens, package: pkg }
})
await writeJson(join(run, 'scene-plans.json'), plans)
await writeJson(join(run, 'appearance.json'), appearanceEvidence)
const routed=new Set<string>()
const entries:string[]=[]
for(const [index,call] of selected.calls.entries()){
 const artifact=call.result.layoutArtifact;assert.ok(artifact&&artifact.status==='available','Captured layout unavailable');
 const {status,sourceMode,sha256:sourceHash,...body}=artifact;assert.equal(sourceMode,'full');assert.equal(sha256(canonicalJson(body)),sourceHash);
 const folder=join(run,'captured',String(index));
 for(const file of artifact.files){assert.ok(!file.path.split('/').includes('..')&&!file.path.includes(':'));assert.equal(sha256(file.content),file.sha256);const target=join(folder,file.path);await mkdir(join(target,'..'),{recursive:true});await writeFile(target,file.content)}
 entries.push('import {SceneLayout as Layout'+index+'} from '+JSON.stringify('./captured/'+index+'/'+artifact.entry.path));routed.add(artifact.sceneId);
}
await writeFile(join(run,'captured-layouts.ts'),entries.join('\n')+'\nexport default {'+selected.calls.map((call,index)=>JSON.stringify(call.result.scene.id)+':Layout'+index).join(',')+'}\n')
await build({
  configFile: false, root: here, base: './', publicDir: false,
  esbuild: { jsx: 'automatic' },
  resolve: { alias: {
    '@scene-plans': join(run, 'scene-plans.json'),
    '@appearance': join(run, 'appearance.json'),
    '@matched-project': join(installed, 'index.js'),
    '@matched-project-css': join(installed, 'dist/style.css'),
    '@captured-layouts': join(run,'captured-layouts.ts'),
    '@scene-runtime/style.css': join(installed,'dist/style.css'),
    '@scene-runtime': join(installed,'index.js'),
  } },
  build: { outDir: join(run, 'dist'), emptyOutDir: true },
})
assert.deepEqual([...routed].sort(),choices.map(item=>item.scene).sort())
await writeJson(join(run, 'generation.json'), { status: 'built', packageSha256, appearance: appearanceEvidence, scenes: plans.map(({ source, scene, approvedImports, requiredComponents }) =>
  ({ source, scene, approvedImports, requiredComponents })), componentImportBoundary: [...routed].sort() })
await writeJson(join(root, 'artifacts/current-scene-examples/latest.json'), { run: run.split(/[\\/]/).at(-1), runtimeBuildId: release.runtimeBuildId })
const output=join(run,'dist')
const files=Object.fromEntries(sampleFiles(output).map(path=>[path.replaceAll('\\','/'),fileHash(join(output,path))]))
await writeJson(join(output,'generation.json'),{runtimeBuildId:release.runtimeBuildId,generatorSources:sceneGeneratorSources(root),scenes:plans.map(plan=>plan.scene.id),inputs:plans.map(plan=>({project:plan.source.project.id,version:plan.source.version,checksum:plan.source.checksum,referenceRevision:plan.projectReference?.revision})),packageSha256,files})
for(const name of ['generated-scenes','generated-scenes-current']) {
  const destination=join(root,'public',name)
  await mkdir(destination,{recursive:true})
  await cp(output,destination,{recursive:true})
}
console.log('Generated eight scenes from checked MCP stdio contracts: ' + run)
