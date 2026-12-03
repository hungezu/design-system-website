import {useState,type CSSProperties} from 'react'
import {PreviewScope} from '../design-system/theme/PreviewScope'
import {ProjectApplicationShell} from '../examples/ProjectApplicationShell'
import {SavedListLayoutAdapter} from '../examples/SavedListLayoutAdapter'
import {resolveProjectPageLayout} from '../services/project-page-layout'
import type {ProjectLayoutDraft} from '../services/project-layout'
import type {CapturedProjectShell} from '../services/project-application-shell'
import {AppSelect} from './AppSelect'
import {projectPreviewNavigation} from './ProjectPreviewNavigation'

/** Reuses saved page mappings; no second business fixture or navigation configuration. */
export function MappedThemePreview({style,title,config,layout}:{style:CSSProperties;title:string;config:CapturedProjectShell;layout:ProjectLayoutDraft}){
 const choices=(layout.layouts.pageBindings??[]).filter(b=>b.layoutId==='resource-list')
 const [selected,setSelected]=useState('')
 const choice=choices.find(b=>`${b.pageId}/${b.variant}`===selected)??choices[0]
 if(!choice)return null
 const page=resolveProjectPageLayout(layout.layouts,choice.pageId,choice.sceneId,choice.variant)
 return <PreviewScope vars={style}><div className="mapped-theme-preview" style={style}>
  <div className="mapped-theme-preview__select">预览页面<AppSelect aria-label="预览页面" value={`${choice.pageId}/${choice.variant}`} onChange={event=>setSelected(event.target.value)}>{choices.map(b=><option key={`${b.pageId}/${b.variant}`} value={`${b.pageId}/${b.variant}`}>{`${layout.layouts.pages.find(p=>p.id===b.pageId)?.name??b.pageId} · ${b.variant==='cards'?'卡片':'表格'}`}</option>)}</AppSelect></div>
  <section style={{'--project-shell-available-height':'min(740px,80dvh)'} as CSSProperties}>
   <ProjectApplicationShell config={config} geometry={page.shell} mode="standalone" landmark={false} {...projectPreviewNavigation(config,title,choice.pageId)}>
    <SavedListLayoutAdapter resolvedPageLayout={page} contract={{source:{project:{id:config.projectId},version:config.version}}}/>
   </ProjectApplicationShell>
  </section>
 </div></PreviewScope>
}
