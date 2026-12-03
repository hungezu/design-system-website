import { parseTemplateVariant } from '../services/template-selection'

export const SCENE_LAYOUT_REGISTRY = {
 'template-kanban':{path:'src/examples/KanbanWorkflow.tsx',exportName:'KanbanWorkflow'},
 'template-calendar':{path:'src/examples/CalendarScheduleWorkflow.tsx',exportName:'CalendarScheduleWorkflow'},
 'template-list': { path: 'src/examples/ResourceWorkflow.tsx', exportName: 'ResourceWorkflow' },
 'template-detail': { path: 'src/examples/ResourceWorkflow.tsx', exportName: 'ResourceWorkflow' },
 'template-form': { path: 'src/examples/ResourceWorkflow.tsx', exportName: 'ResourceWorkflow' },
 'template-tree': { path: 'src/examples/TreeResourceWorkflow.tsx', exportName: 'TreeResourceWorkflow' },
 'template-dashboard': { path: 'src/examples/DashboardWorkflow.tsx', exportName: 'DashboardWorkflow' },
 'template-ai-chat': { path: 'src/examples/AIChatWorkflow.tsx', exportName: 'AIChatWorkflow' },
} as const

/** Shared by the website renderer and exported source artifact. */
export function resolveSceneLayout(sceneId: string, variant = 'basic', state = 'ready',structure?:string) {
 const preset = variant === 'basic' && state !== 'ready' ? state : variant
 if (variant !== 'basic' && state !== 'ready') return null
 if (!parseTemplateVariant(sceneId, preset)) return null
 const structures:Record<string,string>={'wide-reading':'wide-reading','narrow-input':'narrow-form','conversation-document':'document-split','filter-results-reader':'three-pane-reading','document-reader':'document-reader',centered:'central-answer',conversation:'central-answer'}
 if(structures[preset])return {path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',props:{layoutId:structures[preset]} as Record<string,string|boolean>}
 if(sceneId==='template-form'&&structure==='steps')return {path:'src/examples/SteppedResourceWorkflow.tsx',exportName:'SteppedResourceWorkflow',props:{initialView:'edit',scenario:['loading','error','readonly','permission','invalid'].includes(preset)?preset:state,grouped:preset==='grouped',structure:'steps'} as Record<string,string|boolean>}
 if(sceneId==='template-ai-chat'&&structure==='inline')return {path:'src/examples/InlineAIWorkflow.tsx',exportName:'InlineAIWorkflow',props:{variant:preset,structure:'inline'} as Record<string,string|boolean>}
 if(sceneId==='template-kanban'||sceneId==='template-calendar')return {...SCENE_LAYOUT_REGISTRY[sceneId],props:{variant:preset} as Record<string,string|boolean>}
 const registration = SCENE_LAYOUT_REGISTRY[sceneId as keyof typeof SCENE_LAYOUT_REGISTRY]
 if (!registration) return null
 if (sceneId === 'template-list' && preset === 'grouped-header') return { path: 'src/components/GroupedTableExample.tsx', exportName: 'GroupedTableExample', props: { fixed: true, selectable: true } as Record<string, string | boolean> }
 const props: Record<string, string | boolean> = sceneId === 'template-dashboard' || sceneId === 'template-ai-chat' ? { variant: preset }
  : sceneId === 'template-tree' ? { scenario: preset === 'basic' ? 'ready' : preset }
  : { initialView: sceneId === 'template-form' ? 'edit' : sceneId === 'template-detail' ? 'detail' : 'list', scenario: ['empty','no-results','loading','error','readonly','permission','long','invalid'].includes(preset) ? preset : 'ready', advanced: preset === 'advanced', bulk: preset === 'bulk', grouped: preset === 'grouped', showRelated: preset === 'related' }
 return { ...registration, props }
}
