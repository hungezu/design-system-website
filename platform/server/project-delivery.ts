import { generateProjectDesignMarkdown, capturedComponentExampleFiles } from '../src/services/design-markdown'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs'
import {planningGuideFiles} from '../src/services/layout-planning-guidance'
import { join } from 'node:path'
import { NpmProcessError, runNpm } from './npm-process'
import type { LocalReleaseSnapshot } from '../src/services/release-catalog'
import type { ProjectDeliveryArtifact, ProjectDeliveryStatus } from '../src/services/project-delivery'
import { canonicalJson, validateSnapshot } from '../src/services/release-snapshot'
import { readRuntimeArchive, sha256 } from './runtime-archive'
import templateSchema from '../template.schema.json'
import {capturedCompatibilityExports} from '../src/runtime/component-compatibility'
function moduleExportNames(source: string): Set<string> {
  const names = new Set<string>()
  for (const match of source.matchAll(/export\s+(?:const|function|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(match[1])
  for (const match of source.matchAll(/export\s*\{([\s\S]*?)\}\s*;?/g)) {
    for (const item of match[1].split(',')) {
      const value = item.trim()
      if (!value) continue
      const alias = value.match(/\bas\s+([A-Za-z_$][\w$]*)\s*$/)?.[1]
      const direct = value.match(/^([A-Za-z_$][\w$]*)$/)?.[1]
      if (alias || direct) names.add(alias ?? direct!)
    }
  }
  return names
}
export function deliveryIdentity(snapshot: LocalReleaseSnapshot) {
  validateSnapshot(snapshot)
  const manifest = snapshot.assets['manifest.json'] as { projectName: string; status: string; componentRuntimeVersion: string; availableComponents: Array<{id:string;runtimeExport:string}> }
  if (manifest.status !== 'published') throw new Error('请先发布项目版本，再生成前端交付包。')
  const componentExports = [...manifest.availableComponents.map(item => item.runtimeExport),...capturedCompatibilityExports(snapshot.assets['components.json'],manifest.availableComponents).map(item=>item.runtimeExport)]
  if (componentExports.some(name => !/^DS[A-Z][A-Za-z0-9_$]*$/.test(name)) || new Set(componentExports).size !== componentExports.length) throw new Error('项目组件导出名无效或重复。')
  return { projectId: manifest.projectName, releaseVersion: snapshot.entry.version, runtimeBuildId: manifest.componentRuntimeVersion, componentIds: manifest.availableComponents.map(item => item.id), componentExports, snapshotSha256: sha256(canonicalJson(snapshot)) }
}
function supportsControlledForm(ids: readonly string[]) {
  return ['button','input','alert'].every(id => ids.includes(id))
}
function hasComponentUsage(snapshot: LocalReleaseSnapshot) {
  const schema = (snapshot.assets['components.json'] as {componentUsageSchema?: number})?.componentUsageSchema
  return schema === 1 || schema === 2
}
export function deliveryGuide(artifact: Omit<ProjectDeliveryArtifact, 'sha256' | 'bytes' | 'createdAt'>, useCapturedUsage = false): string {
  const hasButton = !useCapturedUsage || artifact.componentIds.includes('button')
  return `# ${artifact.projectId} / ${artifact.releaseVersion} 前端接入

支持：React 19.1.1 及同主版本、React DOM、ES Modules。已验证 Vite 客户端工程；Vue、SSR 和其他 React 主版本未验证。

## 安装

npm install ./${artifact.archiveName} --save-exact

提交包文件（或上传到团队批准的内部制品存储）与依赖锁文件，确保 CI 能取得相同版本。

## 交给 AI 使用

同时提供 DESIGN.md 与本版本组件包。DESIGN.md 明确项目身份、主题边界、组件 API、状态与可编译示例；管理平台根目录的 DESIGN.md 不适用于业务页面。旧归档保持不变，如果旧包没有此文件，可从版本页另行下载对应的 AI 设计规范。

## 接入

${hasButton ? `\`\`\`tsx
import { ProjectTheme, DSButton, PROJECT_RELEASE } from '${artifact.packageName}'
import '${artifact.packageName}/style.css'

export function SaveAction({ saving, onSave }: { saving: boolean; onSave: () => void }) {
  return <ProjectTheme><DSButton variant="primary" loading={saving} onClick={onSave}>保存</DSButton></ProjectTheme>
}
\`\`\`` : `导入包根的 ProjectTheme 后加载 ${artifact.packageName}/style.css。请从 DESIGN.md 的「可编译的最小用法」或「离线使用与调整」选用当前项目已批准的示例。`}

ProjectTheme 使用包内冻结变量，正式 DS 弹窗继承所属主题。不要在业务运行时请求管理站获取主题。

项目组件清单：${artifact.componentIds.join('、')}。包根只导出这份批准清单对应的业务组件；ProjectTheme 与 RUNTIME_BUILD_ID 是接入辅助能力。不得通过 dist 内部路径使用未批准组件。此清单是项目使用约定，不提供业务权限隔离；包内不包含演示工作流。字段值、表格数据、分页、业务校验、API 和权限由调用方负责。

${!useCapturedUsage || supportsControlledForm(artifact.componentIds) ? 'examples/ControlledForm.tsx 演示调用方控制字段、校验、加载和提交；将 onSave 接到你自己的业务请求，并保留失败后的输入。' : '可在本包 snapshot.json 中按组件 ID 查阅完整属性、状态和变量映射。'}

## 升级与回退

1. 在版本页比较新旧版本的实际资产差异，阅读发布说明，评估样式、属性和行为影响。
2. 安装目标版本并提交锁文件，在业务页面验证正常、加载、失败、禁用与窄屏状态。项目草稿变化不会自动更新已安装包。
3. 回退时重新安装原包并恢复锁文件。业务数据结构的变更需要业务系统另行制定回退方案。

## 版本关联

项目版本：${artifact.releaseVersion}
组件运行时：${artifact.runtimeBuildId}
完整快照 SHA-256：${artifact.snapshotSha256}

首次接入应完成查询列表与编辑表单的真实业务验收。包内项目数据只属于此项目；组件代码和字体为共享实现。
`
}
export function createDeliveryService(options: { runtimeRoot: string; outputRoot: string }) {
  const jobs = new Map<string, Promise<void>>()
  const designSpecCache = new Map<string, string>()
  let queue: Promise<void> = Promise.resolve()
  const location = (snapshot: LocalReleaseSnapshot) => { const identity = deliveryIdentity(snapshot); return { ...identity, directory: join(options.outputRoot, identity.projectId, identity.releaseVersion), key: `${identity.projectId}/${identity.releaseVersion}` } }
  function cachedDesignSpec(snapshot: LocalReleaseSnapshot, info: ReturnType<typeof location>): string {
    const cacheKey = `${info.key}:${info.snapshotSha256}`
    const cached = designSpecCache.get(cacheKey)
    if (cached !== undefined) return cached
    const generated = generateProjectDesignMarkdown(snapshot, { packageName: `@design-workspace/${info.projectId}`, archiveName: `design-workspace-${info.projectId}-${info.releaseVersion}.tgz`, mode: 'project', snapshotSha256: info.snapshotSha256 })
    if (designSpecCache.size >= 128) {
      const oldest = designSpecCache.keys().next().value
      if (oldest) designSpecCache.delete(oldest)
    }
    designSpecCache.set(cacheKey, generated)
    return generated
  }
  function status(snapshot: LocalReleaseSnapshot): ProjectDeliveryStatus {
    try {
      const info = location(snapshot), recordPath = join(info.directory, 'ready', 'delivery.json')
      const designSpec = cachedDesignSpec(snapshot, info)
      if (existsSync(recordPath)) {
        const artifact = JSON.parse(readFileSync(recordPath, 'utf8')) as ProjectDeliveryArtifact
        if (artifact.snapshotSha256 !== info.snapshotSha256 || artifact.snapshotChecksum !== snapshot.entry.checksum ||
          artifact.runtimeBuildId !== info.runtimeBuildId || artifact.projectId !== info.projectId ||
          artifact.releaseVersion !== info.releaseVersion || artifact.packageVersion !== info.releaseVersion ||
          artifact.packageName !== `@design-workspace/${info.projectId}` ||
          artifact.archiveName !== `design-workspace-${info.projectId}-${info.releaseVersion}.tgz` ||
          JSON.stringify(artifact.componentIds) !== JSON.stringify(info.componentIds)) {
          return { status: 'unavailable', message: '交付记录与冻结版本不一致，请联系平台管理员核对。' }
        }
        const archive = readFileSync(join(info.directory, 'ready', artifact.archiveName))
        if (archive.length !== artifact.bytes || sha256(archive) !== artifact.sha256) return { status: 'unavailable', message: '已生成交付包校验失败，请联系平台管理员恢复原归档。' }
        return { status: 'ready', artifact, guide: deliveryGuide(artifact, hasComponentUsage(snapshot)), designSpec }
      }
      if (jobs.has(info.key)) return { status: 'building', message: '正在准备组件包和接入说明…', designSpec }
      readRuntimeArchive(options.runtimeRoot, info.runtimeBuildId)
      if (existsSync(join(info.directory, 'attempt.json'))) return { status: 'failed', message: '上次生成未完成。可以重新生成；已发布版本不会被修改。', designSpec }
      return { status: 'not-generated', message: '该版本可以生成前端组件包。', designSpec }
    } catch (error) {
      let designSpec: string | undefined
      try { const info = location(snapshot); designSpec = generateProjectDesignMarkdown(snapshot, { packageName: `@design-workspace/${info.projectId}`, archiveName: `design-workspace-${info.projectId}-${info.releaseVersion}.tgz`, mode: 'project', snapshotSha256: info.snapshotSha256 }) } catch { /* Invalid specification stays unavailable. */ }
      return { status: 'unavailable', message: error instanceof Error ? error.message : '无法读取交付记录。', designSpec }
    }
  }
  function preflight(runtimeBuildId: string, componentExports: readonly string[] = []) {
    try {
      const runtime = readRuntimeArchive(options.runtimeRoot, runtimeBuildId)
      const exports = moduleExportNames(readFileSync(join(runtime.directory, 'dist/runtime.js'), 'utf8'))
      if ([...componentExports, 'PreviewScope', 'RUNTIME_BUILD_ID'].some(name => !exports.has(name))) {
        throw new Error('当前组件运行时缺少项目批准的组件导出。请重新检查平台构建。')
      }
      return { status: 'ready' as const, runtimeBuildId, message: '匹配的组件运行时归档已就绪，发布后将自动生成交付包。' }
    }
    catch (error) { return { status: 'unavailable' as const, runtimeBuildId, message: error instanceof Error ? error.message : '组件运行时不可用。' } }
  }
  async function build(snapshot: LocalReleaseSnapshot) {
    const info = location(snapshot)
    const runtime = readRuntimeArchive(options.runtimeRoot, info.runtimeBuildId)
    const runtimeExports = moduleExportNames(readFileSync(join(runtime.directory, 'dist/runtime.js'), 'utf8'))
    const missingRuntimeExports = [...info.componentExports, 'PreviewScope', 'RUNTIME_BUILD_ID'].filter(name => !runtimeExports.has(name))
    if (missingRuntimeExports.length) throw new Error(`运行时归档缺少项目批准导出：${missingRuntimeExports.join('、')}`)
    mkdirSync(info.directory, { recursive: true })
    writeFileSync(join(info.directory, 'attempt.json'), JSON.stringify({ startedAt: new Date().toISOString() }))
    const stage = mkdtempSync(join(info.directory, '.build-')), pkgDir = join(stage, 'package')
    try {
      mkdirSync(pkgDir)
      // Copy only checked files, not unrelated artifacts alongside an archive.
      for (const file of runtime.manifest.files.filter(file => !file.path.startsWith('dist/release-assets/'))) { const target = join(pkgDir, file.path); mkdirSync(join(target, '..'), { recursive: true }); cpSync(join(runtime.directory, file.path), target) }
      const packageName = `@design-workspace/${info.projectId}`, packageVersion = info.releaseVersion
      const archiveName = `design-workspace-${info.projectId}-${packageVersion}.tgz`
      const identity = { projectId: info.projectId, releaseVersion: info.releaseVersion, packageName, packageVersion, runtimeBuildId: info.runtimeBuildId, snapshotChecksum: snapshot.entry.checksum!, snapshotSha256: info.snapshotSha256, componentIds: info.componentIds, archiveName }
      writeFileSync(join(pkgDir, 'tokens.json'), canonicalJson(snapshot.assets['tokens.json']))
      writeFileSync(join(pkgDir, 'snapshot.json'), canonicalJson(snapshot))
      const planningFiles=planningGuideFiles((snapshot.assets['layout.json'] as {planningGuidance?:unknown}).planningGuidance)
      for(const file of planningFiles){const target=join(pkgDir,file.path);mkdirSync(join(target,'..'),{recursive:true});writeFileSync(target,file.content)}
      const patterns = snapshot.assets['patterns.json'] as { templates?: unknown[] }
      for (const sample of capturedComponentExampleFiles(snapshot,{packageName,archiveName,mode:'project'})) {
        const target=join(pkgDir,sample.path)
        mkdirSync(join(target,'..'),{recursive:true}); writeFileSync(target,sample.content)
      }
      writeFileSync(join(pkgDir, 'templates.json'), canonicalJson({ schemaVersion: 'page-template-collection/1', templateSchema, templates: patterns?.templates ?? [] }))
      writeFileSync(join(pkgDir, 'release.json'), JSON.stringify(identity, null, 2))
      const componentValueExports = info.componentExports.length ? `export { ${info.componentExports.join(', ')} } from './dist/runtime.js';\n` : ''
      const componentTypeExports = info.componentExports.length ? `export { ${info.componentExports.join(', ')} } from './types/delivery/project-runtime';\n` : ''
      writeFileSync(join(pkgDir, 'index.js'), `import { createElement } from 'react';\nimport { PreviewScope } from './dist/runtime.js';\n${componentValueExports}export { RUNTIME_BUILD_ID } from './dist/runtime.js';\nconst tokens = ${canonicalJson(snapshot.assets['tokens.json'])};\nexport const PROJECT_RELEASE = Object.freeze(${JSON.stringify(identity)});\nexport function ProjectTheme({children}) { return createElement(PreviewScope, {vars:tokens}, children); }\n`)
      writeFileSync(join(pkgDir, 'index.d.ts'), `export type * from './types/delivery/project-runtime';\n${componentTypeExports}export { RUNTIME_BUILD_ID } from './types/delivery/project-runtime';\nimport type { ReactNode, ReactElement } from 'react';\nexport declare const PROJECT_RELEASE: Readonly<{ projectId:string; releaseVersion:string; runtimeBuildId:string; snapshotChecksum:string; snapshotSha256:string; componentIds:readonly string[] }>;\nexport declare function ProjectTheme(props:{children:ReactNode}):ReactElement;\n`)
      writeFileSync(join(pkgDir, 'README.md'), deliveryGuide(identity, hasComponentUsage(snapshot))+(planningFiles.length?'\n无需安装Skill即可读取PLANNING.md与DESIGN.md。规划与源码/依赖来自本快照；许可证、NOTICE及来源锁定文件随包保留。规划资料不自动执行模型，业务与演示入口边界见同版场景。\n':''))
      writeFileSync(join(pkgDir, 'DESIGN.md'), cachedDesignSpec(snapshot, info))
      mkdirSync(join(pkgDir, 'examples'), { recursive: true })
      if (!hasComponentUsage(snapshot) || supportsControlledForm(identity.componentIds)) writeFileSync(join(pkgDir, 'examples/ControlledForm.tsx'), `import { DSInput, DSButton, DSAlert, ProjectTheme } from '${packageName}'\nexport function ControlledForm({name,error,saving,onChange,onSave}:{name:string;error?:string;saving:boolean;onChange:(value:string)=>void;onSave:()=>void}) {\n return <ProjectTheme><form onSubmit={event=>{event.preventDefault();if(!saving)onSave()}}><DSInput label="资源名称" value={name} onChange={onChange} required invalid={!!error} errorMessage={error}/>{error&&<DSAlert title="保存失败">{error}</DSAlert>}<DSButton type="submit" variant="primary" loading={saving}>保存</DSButton></form></ProjectTheme>\n}\n`)
      writeFileSync(join(pkgDir, 'package.json'), JSON.stringify({ name: packageName, version: packageVersion, private: true, type: 'module', sideEffects: ['*.css', './dist/style.css'], license: 'UNLICENSED', types: './index.d.ts', exports: { '.': { types: './index.d.ts', import: './index.js' }, './style.css': './dist/style.css', './tokens.json': './tokens.json', './templates.json': './templates.json', './snapshot.json': './snapshot.json', './release.json': './release.json', './DESIGN.md': './DESIGN.md',...(planningFiles.length?{'./PLANNING.md':'./PLANNING.md'}:{}) }, files: ['index.js','index.d.ts','dist','types','tokens.json','templates.json','snapshot.json','release.json','README.md','DESIGN.md','examples','THIRD_PARTY_NOTICES.md',...planningFiles.map(file=>file.path)], peerDependencies: runtime.manifest.peerDependencies, dependencies:runtime.manifest.declarationDependencies }, null, 2))
      // Pack locally with writable, per-attempt directories outside the package.
      const cache = join(stage, 'npm-cache')
      const stdout = await runNpm([
        'pack', '--ignore-scripts', '--json', '--pack-destination', stage,
        '--cache', cache, '--logs-dir', join(cache, '_logs'), '--loglevel', 'verbose',
      ], { cwd: pkgDir })
      const packed = JSON.parse(stdout) as Array<{filename:string}>
      if (packed[0]?.filename !== archiveName) throw new Error('生成的包文件名不一致。')
      const bytes = readFileSync(join(stage, archiveName))
      const artifact: ProjectDeliveryArtifact = { ...identity, sha256: sha256(bytes), bytes: bytes.length, createdAt: new Date().toISOString() }
      const completed = join(stage, 'complete')
      mkdirSync(completed)
      renameSync(join(stage, archiveName), join(completed, archiveName))
      writeFileSync(join(completed, 'delivery.json'), JSON.stringify(artifact, null, 2))
      // Publish the pair atomically. A nonempty ready directory cannot be replaced.
      try { renameSync(completed, join(info.directory, 'ready')) }
      catch (error) { if (status(snapshot).status !== 'ready') throw error }
      rmSync(join(info.directory, 'attempt.json'), { force: true })
    } catch (error) {
      // Keep operator diagnostics locally; process paths/output are never returned to project viewers.
      writeFileSync(join(info.directory, 'attempt.json'), JSON.stringify({ failedAt: new Date().toISOString(), error: { name: error instanceof Error ? error.name : 'Error', message: String(error instanceof Error ? error.message : error).slice(-16_000), ...(error instanceof NpmProcessError ? { code: error.code, diagnostics: error.diagnostics } : {}) } }, null, 2))
      throw error
    } finally { rmSync(stage, { recursive: true, force: true }) }
  }
  function start(snapshot: LocalReleaseSnapshot): ProjectDeliveryStatus {
    const current = status(snapshot)
    if (current.status === 'ready' || current.status === 'building' || current.status === 'unavailable') return current
    const info = location(snapshot), captured = structuredClone(snapshot)
    const pending = queue.then(() => build(captured)).catch(() => { /* attempt.json retains diagnostics and exposes retry without leaking process output. */ }).finally(() => { jobs.delete(info.key) })
    jobs.set(info.key, pending); queue = pending
    return { status: 'building', message: '正在准备组件包和接入说明…' }
  }
  function resume(snapshot: LocalReleaseSnapshot) {
    const current = status(snapshot)
    if (current.status === 'not-generated') return start(snapshot)
    return current
  }
  function download(snapshot: LocalReleaseSnapshot) {
    const result = status(snapshot)
    if (result.status !== 'ready' || !result.artifact) throw new Error('组件包尚未就绪或完整性校验失败。')
    return { artifact: result.artifact, data: readFileSync(join(location(snapshot).directory, 'ready', result.artifact.archiveName)) }
  }
  function removeProject(projectId: string) {
    if (jobs.has(projectId) || [...jobs.keys()].some(key => key.startsWith(`${projectId}/`))) throw new Error('项目交付包正在生成，请稍后再删除。')
    rmSync(join(options.outputRoot, projectId), { recursive: true, force: true })
  }
  return { status, preflight, start, resume, download, removeProject, idle: () => queue }
}
