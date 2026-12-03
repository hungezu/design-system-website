import guide from '../data/generated/layout-planning-guidance.json'
import sources from '../data/generated/scene-layout-imports.json'
import { templateChoices } from './template-selection'
import { templateAssets } from '../data/assets/templates'
import { isProjectSceneAvailable } from './scene-approval'
import { getRuntimeComponent } from '../runtime/registry'
import { referenceSha256 } from './project-design-reference'
import type { ProjectConfig } from '../types/design-system'
import type { SceneLayoutSource } from './scene-layout-source'
import type { ProjectLayoutDraft } from './project-layout'

export interface LayoutPlanningGuidance { id: string; markdown: string; sha256: string; [key: string]: unknown }
export function capturedLayoutPlanningGuidance(value: unknown): LayoutPlanningGuidance | undefined {
  if (value === undefined) return undefined
  if (!value || typeof value !== 'object') throw Error('Planning guidance is invalid')
  const v=value as Record<string,unknown>
  if (typeof v.id!=='string'||!/^platform-layout-planning\/\d+$/.test(v.id)||typeof v.markdown!=='string'||typeof v.sha256!=='string'||referenceSha256(v.markdown)!==v.sha256) throw Error('Planning guidance SHA-256 or identity mismatch')
  return v as LayoutPlanningGuidance
}
export function layoutPlanningGuidance() { return capturedLayoutPlanningGuidance(guide)! }
const begin='<!-- BEGIN_PLATFORM_LAYOUT_PLANNING -->',end='<!-- END_PLATFORM_LAYOUT_PLANNING -->'
export function layoutPlanningMarkdown() { const g=layoutPlanningGuidance();return `${begin}\n\n## 页面布局规划资料 · ${g.id}\n\n全文SHA-256：${g.sha256}。这是平台适配资料；不要求安装Skill，不自动执行模型。\n\n${g.markdown}\n${end}\n` }
export function capturedPlanningMarkdown(prose: string) {
  const start=prose.indexOf(begin),finish=prose.indexOf(end,start)
  return start>=0&&finish>=start?prose.slice(start,finish+end.length)+'\n':'本版本未捕获页面布局规划指南；未用当前指南补历史版本。\n'
}
/** Discover only captured layouts whose actual imports are approved for this project. No planning engine. */
export function availablePlanningScenes(project: ProjectConfig) {
  const approved=new Set(project.componentIds.flatMap(id=>{const c=getRuntimeComponent(id);return c?[c.runtimeExport]:[]}))
  type SceneLayoutMeta=Omit<SceneLayoutSource,'files'>
  const captured=sources as Record<string,Record<string,SceneLayoutMeta>>
  return templateChoices.flatMap(choice=>{
    const template=templateAssets.find(t=>t.id===choice.id)
    if(!template||!isProjectSceneAvailable(template,project))return []
    const artifact=(variant:string)=>captured[choice.id]?.[variant]
    const usable=(a:SceneLayoutMeta|undefined):a is SceneLayoutMeta=>Boolean(a&&a.imports.runtimeExports.every(x=>approved.has(x)))
    const layouts=choice.layouts.flatMap(layout=>{const a=artifact(layout.value);return usable(a)?[{variant:layout.value,label:layout.label,...(typeof a.entry.props.layoutId==='string'?{layoutId:a.entry.props.layoutId}:{}),artifactSha256:a.sha256,fixtureBoundary:a.fixtureBoundary}]:[]})
    if(!layouts.length)return []
    return [{sceneId:choice.id,name:choice.title,layouts,states:choice.states.filter(state=>usable(artifact(state==='ready'?'basic':state))),necessaryStates:template.necessaryStates}]
  })
}
/** Existing authorized directory's draft payload; its caller still enforces project and connection scope. */
export function draftPlanningDirectory(project: ProjectConfig, projectLayout: ProjectLayoutDraft, runtimeBuildId: string) {
  return {version:'draft',runtimeBuildId,planningGuidance:layoutPlanningGuidance(),availableScenes:availablePlanningScenes(project),projectLayout}
}
/** Export only captured bytes. Never borrow today's license/guide for an older snapshot. */
export function planningGuideFiles(value: unknown): Array<{path:string;content:string}> {
  const g=capturedLayoutPlanningGuidance(value)
  if(!g)return []
  const texts=g.licenseTexts as Record<string,string>|undefined,provenance=g.provenance as {upstream?:{files?:Array<{path:string;sha256?:string}>}}|undefined
  for(const name of ['LICENSE','NOTICE.md']) {
    const expected=provenance?.upstream?.files?.find(f=>f.path===name)?.sha256
    if(typeof texts?.[name]!=='string'||!expected||referenceSha256(texts[name])!==expected)throw Error('Captured planning license/NOTICE missing or changed')
  }
  return [{path:'PLANNING.md',content:g.markdown},{path:'PLANNING-SOURCES.json',content:JSON.stringify(g.provenance,null,2)},{path:'planning-upstream/SOURCE-LOCK.json',content:JSON.stringify(provenance?.upstream,null,2)},{path:'licenses/impeccable/LICENSE',content:texts!.LICENSE},{path:'licenses/impeccable/NOTICE.md',content:texts!['NOTICE.md']}]
}
