import {ProjectPageLayout} from '../examples/ProjectPageLayouts'
import {SavedListLayoutAdapter} from '../examples/SavedListLayoutAdapter'
import {TemplateExample} from '../examples/catalog'
import {SceneLayoutGeometry} from '../examples/SceneLayoutGeometry'
import type {ProjectSceneHandoffData} from '../services/project-scene-handoff'
export function ResolvedProjectPage({data,settingsTarget}:{data:ProjectSceneHandoffData;settingsTarget?:HTMLElement|null}){
 const page=data.resolvedPageLayout
 if(!page)return null
 if(data.layoutArtifact?.status==='component-not-approved')return <p role="status">当前项目尚未批准此布局需要的组件：{data.layoutArtifact.missingRuntimeExports?.join('、')}。</p>
 if(page.sceneEntry)return <TemplateExample dashboardChartExports={(data.approvedComponents as {runtimeExport:string}[]).map(item=>item.runtimeExport)} dashboardBreakdowns={data.source.kind==='workspace-saved-draft'||data.scene.version!=='1.0.0'} resourceSettingsTarget={settingsTarget} templateId={page.sceneId} variant={page.variant} layoutOverrides={page.props}/>
 if(page.layoutId==='resource-list')return <SavedListLayoutAdapter resolvedPageLayout={page} contract={data as unknown as {source:{project:{id:string};version:string};[key:string]:unknown}}/>
 return <SceneLayoutGeometry overrides={page.props}><ProjectPageLayout {...page.props} layoutId={page.layoutId} viewKey={page.pageId+'/'+page.variant}/></SceneLayoutGeometry>
}
