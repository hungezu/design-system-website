import type { SceneLayoutSource } from './scene-layout-source'

export type SceneLayoutSourceMode = 'manifest'|'full'
export type SceneLayoutManifest = Omit<SceneLayoutSource,'files'> & {files:Array<{path:string;sha256:string;bytes:number}>}
export type SceneLayoutDelivery = (SceneLayoutSource & {status:'available';sourceMode:'full'}) | (SceneLayoutManifest & {status:'available';sourceMode:'manifest'}) | {status:'not-captured'|'component-not-approved';missingRuntimeExports?:string[]}
export type CapturedSceneLayouts = Record<string,Record<string,SceneLayoutSource>>
export function sceneLayoutKey(variant:string,state='ready',structure?:string){const preset=variant==='basic'&&state!=='ready'?state:variant;return structure==='steps'||structure==='inline'?`${preset}::${structure}`:preset}
export function selectSceneLayout(sources:CapturedSceneLayouts,scene:string,variant:string,state:string,approvedExports:string[],sourceMode:SceneLayoutSourceMode='manifest',structure?:string):SceneLayoutDelivery {
 const preset=sceneLayoutKey(variant,state,structure)
 const artifact=sources[scene]?.[preset]
 if(!artifact)return {status:'not-captured'}
 const missing=artifact.imports.runtimeExports.filter(name=>!approvedExports.includes(name))
 if(missing.length)return {status:'component-not-approved',missingRuntimeExports:missing}
 if(sourceMode==='full')return {...artifact,status:'available',sourceMode}
 return {...artifact,status:'available',sourceMode,files:artifact.files.map(({path,sha256,content})=>({path,sha256,bytes:new TextEncoder().encode(content).length}))}
}
export function sceneLayoutInstructions(artifact?:SceneLayoutDelivery){
 if(!artifact||artifact.status==='not-captured')return '本版本未捕获可直接复用的布局源码；不得使用当前仓库或聊天中的隐含代码冒充该版本。可读取现有结构规则，但不能声称已经取得完整可运行布局。'
 if(artifact.status!=='available')return '该布局实现所需组件未获目标项目批准：'+artifact.missingRuntimeExports?.join('、')
 if(artifact.sourceMode==='manifest')return '当前为轻量 manifest：仅含文件路径、大小与哈希，不含源码正文。需要布局源码时，以相同项目、版本、场景、布局与状态显式传 layoutSource=full 重读；跨模式以 layoutArtifact.sha256 核对同一产物，两种 source.checksum 可不同且仅用于各自模式重读。'
 return '当前为显式 full 源码模式。与 manifest 跨模式以 layoutArtifact.sha256 核对同一产物；source.checksum 可不同，仅用于各自模式重读。已返回 resolvedPageLayout 时，将其与 contract 原样传给 SceneLayout，入口统一消费其 props、structure 与同版页面几何；不要另写宿主CSS补位置。无 pageId 但 scene.structure 存在时传 layoutOverrides={{structure:scene.structure}}；structure 是几何，variant 保留功能/旧视图语义，演示 state 另列。先使用目标项目已有页面方案与布局覆盖；无具体覆盖时使用本场景布局。将 layoutArtifact.files 按相对路径保存，以 entry 导出为入口；按 imports 映射同版本运行时组件包及样式，安装声明的 dependencies。如返回 projectShell，将其原样传给 SceneLayout 的 projectShell；完整 standalone Shell 负责唯一 main，embedded Shell/业务模块不再声明 main，由已有宿主提供。无 Shell 的独立 HotspotApp 自行提供 main。宿主负责明确 viewport/可用高度，已有外框按 --project-shell-available-height 或 --scene-available-height 传净高；热点业务仅 hp-scroll 为纵向滚动 owner，不以 scrollIntoView 同时滚所有祖先来证明吸顶。独立应用显式 shellMode=standalone，并通过 shellHeader/shellSidebar 传真实导航；已有宿主导航保持 embedded。不得在 host.css 重建项目外壳。历史未捕获 projectShell 不从当前草稿回填。传入目标项目 theme.tokens，按 projectLayout 解析 shell/页面覆盖。保留原型字段、动作、状态与权限，在 fixtureBoundary 指定位置替换演示数据和处理器，不把演示记录或演示设置强加给用户。普通业务消费不启用 demo；仅明确要求可体验原型时显式传 demo=true，复用闭包内体验设置，不自行复制故障开关或解除真实只读。无匹配场景才按信息角色组合。'
}
