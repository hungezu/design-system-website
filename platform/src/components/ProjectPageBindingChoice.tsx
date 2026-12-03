import {useSearchParams} from 'react-router-dom'
import type {ProjectLayoutDraft} from '../services/project-layout'
import {templateChoice} from '../services/template-selection'
import type {PageLayoutConfigurationSelection} from './ProjectPageLayoutConfiguration'
export function ProjectPageBindingChoice({layout,scene,previewSelection}:{layout?:ProjectLayoutDraft;scene:string;canNavigate?:()=>boolean;previewSelection?:PageLayoutConfigurationSelection|null}){
 const [params]=useSearchParams()
 const selection=previewSelection===undefined?(params.has('pageId')?{pageId:params.get('pageId')!,sceneId:scene,variant:params.get('variant')??'basic'}:null):previewSelection
 if(!selection)return <span className="project-page-preview-label">当前预览：{previewSelection===null?'尚未选择已有页面':'共享场景布局'}</span>
 const page=layout?.layouts.pages.find(item=>item.id===selection.pageId)
 const bindings=layout?.layouts.pageBindings?.filter(binding=>binding.pageId===selection.pageId)??[]
 const view=page?.variants.find(item=>item.id===selection.variant)?.name??({'table':'表格','cards':'卡片'}[selection.variant as 'table'|'cards'])??templateChoice(selection.sceneId)?.layouts.find(item=>item.value===selection.variant)?.label
 return <span className="project-page-preview-label">当前预览：{page?.name??selection.pageId}{bindings.length>1&&view?' / '+view:''}</span>
}
