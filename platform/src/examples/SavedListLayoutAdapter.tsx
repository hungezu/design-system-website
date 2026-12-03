import {ProjectLayoutPreview} from '../components/ProjectLayoutPreview'
import {SceneLayoutGeometry} from './SceneLayoutGeometry'
import type {resolveProjectPageLayout} from '../services/project-page-layout'
export function SavedListLayoutAdapter({resolvedPageLayout,contract}:{resolvedPageLayout?:ReturnType<typeof resolveProjectPageLayout>;contract?:{source?:{project?:{id?:string};version?:string};[key:string]:unknown}}){
 if(!resolvedPageLayout?.savedList)return <p role="status">请选择已保存的页面与列表布局。</p>
 const source=contract?.source,stateKey=source?.project?.id&&source.version?source.project.id+'/'+source.version+'/'+resolvedPageLayout.pageId:undefined
 return <SceneLayoutGeometry overrides={{...resolvedPageLayout.props,pagePadding:0}}><ProjectLayoutPreview key={stateKey} embedded stateKey={stateKey} shell={{...resolvedPageLayout.shell,frameGap:resolvedPageLayout.props.pagePadding??resolvedPageLayout.shell.frameGap}} variant={resolvedPageLayout.savedList.variant} pageName={resolvedPageLayout.savedList.pageName}/></SceneLayoutGeometry>
}
