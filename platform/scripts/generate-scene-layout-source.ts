import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { resolve, dirname, relative, extname } from 'node:path'
import { createHash } from 'node:crypto'
import ts from 'typescript'
import { canonicalJson } from '../src/services/canonical-json'
import { SCENE_LAYOUT_REGISTRY, resolveSceneLayout } from '../src/examples/scene-layout-registry'
import { sceneLayoutKey } from '../src/services/scene-layout-delivery'
import { templateChoice } from '../src/services/template-selection'
import {PAGE_LAYOUT_REGISTRY,type PageLayoutId} from '../src/services/project-page-layout'
import type { SceneLayoutSource } from '../src/services/scene-layout-source'

const hash = (content: string) => createHash('sha256').update(content).digest('hex')
const root = resolve(import.meta.dirname, '..')
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const lock = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8'))
const posix = (path: string) => path.replaceAll('\\', '/')
const runtimeSpecifier = '@scene-runtime' as const
function resolveFile(importer: string, specifier: string) {
 const base = resolve(root, dirname(importer), specifier)
 const candidate = ['', '.ts', '.tsx', '.json', '/index.ts', '/index.tsx'].map(suffix => base + suffix).find(existsSync)
 if (!candidate || !candidate.startsWith(root + '/'.replace('/', process.platform === 'win32' ? '\\' : '/'))) throw new Error('Unresolved local dependency: '+importer+' -> '+specifier)
 return posix(relative(root, candidate))
}
export function generateSceneLayoutSource(sceneId: string, variant: string, state = 'ready',pageLayoutId?:PageLayoutId,structure?:string): SceneLayoutSource {
 const page=pageLayoutId?PAGE_LAYOUT_REGISTRY[pageLayoutId]:undefined
 if(page&&page.scene!==sceneId)throw new Error('Page layout scene mismatch')
 const selected = page?{path:page.path,exportName:page.exportName,props:(page.exportName==='ProjectPageLayout'?{layoutId:pageLayoutId!}:{}) as Record<string,string|boolean>}:resolveSceneLayout(sceneId, variant, state,structure)
 if (!selected) throw new Error('Unsupported scene selection')
 const files = new Map<string, string>(), runtimeExports = new Set<string>(), dependencies: Record<string,string> = {}
 function visit(path: string) {
  if (files.has(path)) return
  let content = readFileSync(resolve(root, path), 'utf8')
  files.set(path, content)
  if (extname(path) === '.json') return
  if (extname(path) === '.css') {
   if (/@import|url\(/.test(content)) throw new Error('CSS dependency requires explicit handling: '+path)
   return
  }
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true, path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const replacements: Array<{start:number;end:number;text:string}> = []
  for (const statement of source.statements) {
   if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue
   const literal = statement.moduleSpecifier
   if (!literal || !ts.isStringLiteral(literal)) continue
   const specifier = literal.text
   const isRuntime = (specifier.startsWith('.') && resolve(root,dirname(path),specifier)===resolve(root,'src/runtime')) || specifier === '../runtime' || /design-system\/primitives\/(Button\/DSButton|Table(?:\/Table.css)?|Select\/Select.css)$/.test(specifier)
   if (isRuntime) {
    const css = specifier.endsWith('.css')
    if (ts.isImportDeclaration(statement) && statement.importClause?.namedBindings && ts.isNamedImports(statement.importClause.namedBindings) && !statement.importClause.isTypeOnly) for (const item of statement.importClause.namedBindings.elements) if (!item.isTypeOnly) runtimeExports.add(item.propertyName?.text ?? item.name.text)
    replacements.push({start:literal.getStart(source),end:literal.end,text:JSON.stringify(css ? '@scene-runtime/style.css' : runtimeSpecifier)})
   } else if (specifier.startsWith('.')) {
    if (ts.isImportDeclaration(statement) && statement.importClause?.isTypeOnly && specifier === './ResourceWorkflow') {
     const declaration = readFileSync(resolve(root,'src/examples/ResourceWorkflow.tsx'),'utf8').match(/export interface WorkflowSnapshot \{[^}]+\}/)?.[0]
     if (!declaration) throw new Error('Snapshot interface unavailable')
     files.set('src/examples/workflow-snapshot.ts', declaration+'\n')
     replacements.push({start:literal.getStart(source),end:literal.end,text:JSON.stringify('./workflow-snapshot')})
    } else visit(resolveFile(path,specifier))
   } else {
    const name = specifier.startsWith('@') ? specifier.split('/').slice(0,2).join('/') : specifier.split('/')[0]
    const version = lock.packages?.['node_modules/'+name]?.version
    if (!version || !packageJson.dependencies[name]) throw new Error('Unpinned external dependency: '+specifier)
    dependencies[name] = version
   }
  }
  for (const replacement of replacements.sort((a,b)=>b.start-a.start)) content=content.slice(0,replacement.start)+replacement.text+content.slice(replacement.end)
  if(path === 'src/components/AppSelect.tsx') {
   content += "\nimport './scene-app-select.css'\n"
   const css = readFileSync(resolve(root,'src/styles/index.css'),'utf8').split(/\r?\n/).filter(line=>line.startsWith('.app-select')).join('\n')+'\n'
   files.set('src/components/scene-app-select.css',css)
  }
  files.set(path,content)
  if(path.endsWith('.js')&&existsSync(resolve(root,path.replace(/\.js$/,'.d.ts'))))visit(path.replace(/\.js$/,'.d.ts'))
 }
 if(pageLayoutId||['ProjectPageLayout','KanbanWorkflow','CalendarScheduleWorkflow'].includes(selected.exportName))visit('src/services/project-page-layout.ts')
 visit('src/examples/ProjectApplicationShell.tsx')
 visit(selected.path)
 if(selected.exportName==='ProjectPageLayout')visit('src/examples/ExperienceSettings.tsx')
 visit('src/examples/scene-workspace.css')
 visit('src/design-system/theme/PreviewScope.tsx')
 const entryPath='scene-entry.tsx'
 files.set(entryPath, `import type { CSSProperties, ComponentType, ReactNode } from 'react'\nimport * as Runtime from '@scene-runtime'\nimport { ${selected.exportName} } from './${selected.path.replace(/\.tsx$/, '')}'\nimport { PreviewScope } from './src/design-system/theme/PreviewScope'\nimport '@scene-runtime/style.css'\nimport './src/examples/scene-workspace.css'\ntype RuntimeThemeAdapter = { ProjectTheme?: ComponentType<{children: ReactNode}>; DesignSystemProvider?: ComponentType<{tokens: string; children: ReactNode}> }\nconst runtimeTheme = Runtime as unknown as RuntimeThemeAdapter\nfunction RuntimeTheme({themeVariables, children}: {themeVariables: CSSProperties; children: ReactNode}) {\n const FixedTheme = runtimeTheme.ProjectTheme\n if (FixedTheme) return <FixedTheme>{children}</FixedTheme>\n const Provider = runtimeTheme.DesignSystemProvider\n if (!Provider) throw new Error('The matched runtime must export ProjectTheme or DesignSystemProvider')\n const css = ':root {\\n' + Object.entries(themeVariables).filter(([name]) => name.startsWith('--')).map(([name,value]) => name + ': ' + String(value) + ';').join('\\n') + '\\n}'\n return <Provider tokens={css}>{children}</Provider>\n}\n/** Business scope only. themeVariables must be the exact tokens of the selected source project/version; a matched frozen ProjectTheme remains authoritative. The host may add --scene-available-height. Never use vars to disguise a mismatched project/package. No project navigation is rendered. */\nexport function SceneLayout({themeVariables}: {themeVariables: CSSProperties}) { return <RuntimeTheme themeVariables={themeVariables}><PreviewScope vars={themeVariables}><div className="scene-workspace a3-preview" data-scene=${JSON.stringify(sceneId)}><${selected.exportName} ${Object.entries(selected.props).map(([name,value])=>name+'={'+JSON.stringify(value)+'}').join(' ')} /></div></PreviewScope></RuntimeTheme> }\n`)
 if(pageLayoutId||['ProjectPageLayout','KanbanWorkflow','CalendarScheduleWorkflow'].includes(selected.exportName)){let entry=files.get(entryPath)!;entry=entry.replace('CSSProperties, ComponentType, ReactNode','CSSProperties, ComponentType, ComponentProps, ReactNode').replace('SceneLayout({themeVariables}: {themeVariables: CSSProperties})','SceneLayout({themeVariables,...pageProps}: {themeVariables: CSSProperties}&Partial<ComponentProps<typeof '+selected.exportName+'>>&{resolvedPageLayout?:ReturnType<typeof import(\'./src/services/project-page-layout\').resolveProjectPageLayout>;contract?:{theme?:{tokens?:Record<string,string>};[key:string]:unknown}})');entry=entry.replace('<'+selected.exportName+' ','<'+selected.exportName+' {...pageProps} ');files.set(entryPath,entry)}
 if(['ResourceWorkflow','SteppedResourceWorkflow'].includes(selected.exportName)){
  let entry=files.get(entryPath)!
  entry=entry.replace('SceneLayout({themeVariables}: {themeVariables: CSSProperties})','SceneLayout({themeVariables,demo=false,readOnly=false}: {themeVariables: CSSProperties;demo?:boolean;readOnly?:boolean})').replace('<'+selected.exportName+' ','<'+selected.exportName+' demo={demo} readOnly={readOnly} ')
  files.set(entryPath,entry)
 }
 if(selected.exportName==='DashboardWorkflow'){
  let entry=files.get(entryPath)!
  entry="import type {DashboardChartAdapters} from './src/examples/DashboardWorkflow'\n"+entry
  entry=entry.replace('const runtimeTheme =',"const dashboardRuntime = Runtime as unknown as {DSBarChart?:DashboardChartAdapters['Bar']}\nconst runtimeTheme =")
  entry=entry.replace('<DashboardWorkflow ', '<DashboardWorkflow chartAdapters={{Bar:dashboardRuntime.DSBarChart}} ')
  files.set(entryPath,entry)
 }
 if(selected.exportName==='ProjectPageLayout'){
  let entry=files.get(entryPath)!
  entry="import {ExperienceSettings} from './src/examples/ExperienceSettings'\n"+entry
  entry=entry.replace('SceneLayout({themeVariables,...pageProps}', 'SceneLayout({themeVariables,demo=false,experienceSettings,...pageProps}').replace('&{resolvedPageLayout?', '&{demo?:boolean;experienceSettings?:ReactNode;resolvedPageLayout?').replace('<div className="scene-workspace a3-preview"','<div data-experience-scope className="scene-workspace a3-preview"').replace(' /></div></PreviewScope>', ' />{demo&&experienceSettings&&<ExperienceSettings>{experienceSettings}</ExperienceSettings>}</div></PreviewScope>')
  files.set(entryPath,entry)
 }
 if(selected.exportName==='ResourceWorkflow') {
  let entry=files.get(entryPath)!
  entry=entry.replace('demo=false,readOnly=false','demo=false,readOnly=false,advanced='+JSON.stringify(selected.props.advanced??false)).replace('demo?:boolean;readOnly?:boolean','demo?:boolean;readOnly?:boolean;advanced?:boolean').replace(/advanced=\{(?:true|false)\}/,'advanced={advanced}')
  files.set(entryPath,entry)
 }
 // The same internal shell is captured with every source closure. Legacy consumers stay embedded.
 {
  let entry=files.get(entryPath)!
  entry="import {ProjectApplicationShell} from './src/examples/ProjectApplicationShell'\nimport type {CapturedProjectShell} from './src/services/project-application-shell'\n"+entry
  entry=entry.replace('SceneLayout({themeVariables',"SceneLayout({projectShell,shellMode='embedded',shellHeader,shellSidebar,themeVariables")
  entry=entry.split('\n').map(line=>line.startsWith('export function SceneLayout')?line.replace('{themeVariables: CSSProperties',"{projectShell?:CapturedProjectShell;shellMode?:'standalone'|'embedded';shellHeader?:ReactNode;shellSidebar?:ReactNode;themeVariables: CSSProperties"):line).join('\n')
  entry=entry.replace('<div className="scene-workspace a3-preview"','<ProjectApplicationShell config={projectShell} mode={shellMode} header={shellHeader} sidebar={shellSidebar}><div className="scene-workspace a3-preview"')
  entry=entry.replace('<div data-experience-scope className="scene-workspace a3-preview"','<ProjectApplicationShell config={projectShell} mode={shellMode} header={shellHeader} sidebar={shellSidebar}><div data-experience-scope className="scene-workspace a3-preview"')
  entry=entry.replace('</div></PreviewScope>','</div></ProjectApplicationShell></PreviewScope>')
  entry+="\nexport {ProjectShellHeader,ProjectShellNavigation} from './src/examples/ProjectApplicationShell'\n"
  files.set(entryPath,entry)
 }
 // Saved page geometry is consumed by the same wrapper used on the website.
 visit('src/examples/SceneLayoutGeometry.tsx')
 visit('src/services/project-page-layout.ts')
 {
  let entry=files.get(entryPath)!
  entry="import {SceneLayoutGeometry} from './src/examples/SceneLayoutGeometry'\nimport type {PageLayoutOverrides} from './src/services/project-page-layout'\n"+entry
  entry=entry.replace('SceneLayout({','SceneLayout({layoutOverrides,resolvedPageLayout,')
  entry=entry.split('\n').map(line=>line.startsWith('export function SceneLayout')?line.replace('themeVariables: CSSProperties',"themeVariables: CSSProperties;layoutOverrides?:PageLayoutOverrides;resolvedPageLayout?:ReturnType<typeof import('./src/services/project-page-layout').resolveProjectPageLayout>"):line).join('\n')
  entry=entry.replace('}) { return','}) { const effectiveLayout=resolvedPageLayout?.props??layoutOverrides; return')
  const tag='<'+selected.exportName+' '
  if(['AIChatWorkflow','InlineAIWorkflow'].includes(selected.exportName)){
   entry=entry.replace('themeVariables}:','themeVariables,demo=false}:').split('\n').map(line=>line.startsWith('export function SceneLayout')?line.replace('themeVariables: CSSProperties','demo?:boolean;themeVariables: CSSProperties'):line).join('\n')
  }
  entry=entry.replace(tag,(selected.exportName==='SavedListLayoutAdapter'?'':'<SceneLayoutGeometry overrides={effectiveLayout}'+(sceneId==='template-list'&&selected.exportName==='ResourceWorkflow'?' paddingTarget="business"':'')+'>')+tag+(['ResourceWorkflow','SteppedResourceWorkflow','AIChatWorkflow','InlineAIWorkflow','DashboardWorkflow'].includes(selected.exportName)?(Object.hasOwn(selected.props,'structure')?'':'structure={effectiveLayout?.structure} ')+(['AIChatWorkflow','InlineAIWorkflow'].includes(selected.exportName)?'demo={demo} ':''):selected.exportName==='ProjectPageLayout'?'{...effectiveLayout} ':selected.exportName==='SavedListLayoutAdapter'?'resolvedPageLayout={resolvedPageLayout} ':''))
  if(selected.exportName!=='SavedListLayoutAdapter')entry=entry.replace(' /></div>',' /></SceneLayoutGeometry></div>').replace(' />{demo&&experienceSettings',' /></SceneLayoutGeometry>{demo&&experienceSettings')
  entry=entry.replace('className="scene-workspace a3-preview"',"className=\"scene-workspace a3-preview\" style={{'--scene-content-inset':(resolvedPageLayout?.shell.frameGap??projectShell?.geometry.frameGap??16)+'px'} as CSSProperties}")
  files.set(entryPath,entry)
 }
 // Build setup is delivered with the closure; consumers do not have to rediscover JSX requirements.
 files.set('scene-vite.config.ts', "export default {esbuild:{jsx:'automatic' as const}}\n")
 // Both host bootstrap and runtime portals require a matched React/React DOM pair.
 if(dependencies['@fullcalendar/react'])dependencies['temporal-polyfill']=lock.packages['node_modules/temporal-polyfill'].version
 dependencies.react=lock.packages['node_modules/react'].version
 dependencies['react-dom']=lock.packages['node_modules/react-dom'].version
 const dependencyEntries=Object.entries(dependencies).sort(([a],[b])=>a.localeCompare(b,'en'))
 files.set('scene-dependencies.json',JSON.stringify(Object.fromEntries(dependencyEntries),null,2)+'\n')
 files.set('SCENE-BUILD.md',[
  '# Build this exact scene source',
  '',
  'This closure uses automatic JSX. Merge scene-vite.config.ts into the host Vite configuration. Map @scene-runtime and @scene-runtime/style.css to the exact selected project/version runtime package and its CSS. The host supplies its build tool and business services.',
  '',
  '## Install the runtime and direct scene dependencies',
  '',
  'Replace ./selected-runtime.tgz below with the actual TGZ downloaded for the same project and version. scene-dependencies.json contains the complete pinned dependencies for this closure, identical to layoutArtifact.dependencies returned by Skill/MCP. These direct source imports are required in addition to the runtime TGZ.',
  '',
  '```sh',
  'npm install --save-exact "./selected-runtime.tgz" '+dependencyEntries.map(([name,version])=>JSON.stringify(name+'@'+version)).join(' '),
  '```',
  '',
  'Use your approved registry or package-manager cache for those dependencies; no public publication of the runtime TGZ is assumed. When combining several scene closures, merge their dependency maps and keep the pinned React/React DOM pair matched.',
  '',
  'No local server, machine path or implicit login is required. Pass demo=true only for an explicitly requested demonstration. Ordinary consumption defaults to demo=false; simulated failures and experience controls are disabled.',
  '',
 ].join('\n'))
 const result: Omit<SceneLayoutSource,'sha256'> = {
  schema:'scene-layout-source/1',sceneId,...(pageLayoutId?{pageLayoutId}:{}),variants:pageLayoutId==='resource-list'?['table','cards']:[variant === 'basic' && state !== 'ready' ? state : variant],entry:{path:entryPath,exportName:'SceneLayout',props:selected.props,themeVariablesProp:'themeVariables'},
  files:[...files].sort(([a],[b])=>a.localeCompare(b,'en')).map(([path,content])=>({path,content,sha256:hash(content)})),
  imports:{runtimeSpecifier,runtimeStyles:'@scene-runtime/style.css',runtimeExports:[...runtimeExports].sort()},dependencies,
  fixtureBoundary:{mode:selected.exportName==='ProjectPageLayout'?'business-host-provided':'local-demo',sources:[...files.keys()].filter(path=>/data|model|Workflow|ProjectLayoutPreview|ProjectPageLayouts|SavedListLayoutAdapter/.test(path)),replace:['Replace local records, loaders, synthetic failures, timers and local mutation handlers with host business data/services.','Preserve the selected layout and DS controlled props, keyboard/focus, filtering and recovery contracts.'],permissions:'Demo permission states are illustrative. Authentication, authorization, persistence and API integration belong to the host.'},
 }
 return {...result,sha256:hash(canonicalJson(result))}
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
 const output: Record<string,Record<string,SceneLayoutSource>>={}
 for(const sceneId of Object.keys(SCENE_LAYOUT_REGISTRY)) {
  const choice=templateChoice(sceneId)!
  const variants=[...new Set([...choice.layouts.map(l=>l.value),...choice.states.filter(s=>s!=='ready')])]
  output[sceneId]=Object.fromEntries(variants.map(variant=>[variant,generateSceneLayoutSource(sceneId,variant)]))
  for(const variant of variants)for(const structure of choice.structures){const entry=resolveSceneLayout(sceneId,variant,'ready',structure.value);if(entry&&entry.exportName!=='ProjectPageLayout'&&entry.exportName!=='GroupedTableExample')output[sceneId][sceneLayoutKey(variant,'ready',structure.value)]=generateSceneLayoutSource(sceneId,variant,'ready',undefined,structure.value)}
 }
 mkdirSync(resolve(root,'src/data/generated'),{recursive:true})
 writeFileSync(resolve(root,'src/data/generated/scene-layout-sources.json'),JSON.stringify(output,null,2)+'\n')
 const stripFiles=({files:_files,...meta}:SceneLayoutSource)=>meta
 const importsOnly=Object.fromEntries(Object.entries(output).map(([sceneId,presets])=>[sceneId,Object.fromEntries(Object.entries(presets).map(([key,item])=>[key,stripFiles(item)]))]))
 writeFileSync(resolve(root,'src/data/generated/scene-layout-imports.json'),JSON.stringify(importsOnly,null,2)+'\n')
 const pages=Object.fromEntries(Object.entries(PAGE_LAYOUT_REGISTRY).map(([id,page])=>[id,generateSceneLayoutSource(page.scene,'basic','ready',id as PageLayoutId)]))
 writeFileSync(resolve(root,'src/data/generated/page-layout-sources.json'),JSON.stringify(pages,null,2)+'\n')
 const pageImportsOnly=Object.fromEntries(Object.entries(pages).map(([id,item])=>[id,stripFiles(item)]))
 writeFileSync(resolve(root,'src/data/generated/page-layout-imports.json'),JSON.stringify(pageImportsOnly,null,2)+'\n')
 console.log('Captured scene layout source closures for '+Object.keys(output).length+' scenes')
}





