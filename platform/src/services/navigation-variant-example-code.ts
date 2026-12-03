import {navigationVariantPlan,NAVIGATION_VARIANT_IDS,type NavigationNode,type NavigationPlan} from '../design-system/navigation-variant-plan'
import type {TaskSnippet} from './task-component-code'
import {navigationReferenceSnippet} from './navigation-reference-code'
import {themePreviewExampleSnippet} from './theme-preview-example-code'
const record=(value:unknown):value is Record<string,unknown>=>value!==null&&typeof value==='object'&&!Array.isArray(value)
/** Serialize only the locally authored plan; no arbitrary JS or consumer-side private helper imports. */
export function navigationPlanValueCode(value:unknown,model='model'):string{
 if(value===undefined)return 'undefined'
 if(value===null||typeof value!=='object')return JSON.stringify(value)
 if(Array.isArray(value))return '['+value.map(item=>navigationPlanValueCode(item,model)).join(',')+']'
 if(!record(value))throw Error('Unsupported plan value')
 if(value.kind==='node'){
  const node=value as unknown as NavigationNode
  const attrs=Object.entries(node.props).filter(([,item])=>item!==undefined).map(([key,item])=>key+'={'+navigationPlanValueCode(item,model)+'}').join(' ')
  return '<'+node.tag+(attrs?' '+attrs:'')+'>'+node.children.map(item=>'{'+navigationPlanValueCode(item,model)+'}').join('')+'</'+node.tag+'>'
 }
 if(value.kind==='state')return model+'.'+String(value.key)
 if(value.kind==='not')return '!'+model+'.'+String(value.key)
 if(value.kind==='when')return '('+model+'.'+String(value.key)+' ? '+navigationPlanValueCode(value.yes,model)+' : '+navigationPlanValueCode(value.no,model)+')'
 if(value.kind==='argument')return 'item.'+String(value.path)
 if(value.kind==='index')return '('+navigationPlanValueCode(value.items,model)+'[Number('+model+'.'+String(value.key)+')])'
 if(value.kind==='lookup')return '(('+navigationPlanValueCode(value.values,model)+' as Record<string, string>)['+model+'.'+String(value.key)+'] ?? '+navigationPlanValueCode(value.fallback,model)+')'
 if(value.kind==='render-item')return '(item) => ('+navigationPlanValueCode(value.view,model)+')'
 if(value.kind==='action'){
  const patch=Object.entries(value.patch as Record<string,unknown>).map(([key,item])=>JSON.stringify(key)+':'+navigationPlanValueCode(item,'current'))
  if(value.argumentKey)patch.push(JSON.stringify(value.argumentKey)+':value')
  return '('+(value.argumentKey?'value':'')+') => setModel(current => ({...current'+(patch.length?','+patch.join(','):'')+'}))'
 }
 return '{'+Object.entries(value).filter(([,item])=>item!==undefined).map(([key,item])=>JSON.stringify(key)+':'+navigationPlanValueCode(item,model)).join(',')+'}'
}
export function navigationVariantExampleSnippet(id:string,variant:string,disabled=false):TaskSnippet|undefined{
 if(id==='preview-trigger'&&variant!=='resource-preview')return themePreviewExampleSnippet(variant,disabled)
 if(!(NAVIGATION_VARIANT_IDS as readonly string[]).includes(id))return
 const reference=navigationReferenceSnippet(id,variant,disabled);if(reference)return reference
 const plan=navigationVariantPlan(id,variant,disabled)
 if(!plan)return
 return navigationPlanSnippet(plan)
}
export function navigationPlanSnippet(plan:NavigationPlan):TaskSnippet{
 const exports=new Set<string>()
 let hasActions=false
 function visit(value:unknown){if(Array.isArray(value)){value.forEach(visit);return}if(record(value)){if(value.kind==='action')hasActions=true;if(value.kind==='node'&&String(value.tag).startsWith('DS'))exports.add(String(value.tag));Object.values(value).forEach(visit)}}
 visit(plan.view)
 const initial='{'+Object.entries(plan.initial).map(([key,value])=>JSON.stringify(key)+':'+navigationPlanValueCode(value)+(plan.initialTypes?.[key]?' as '+plan.initialTypes[key]:Array.isArray(value)?' as string[]':'')).join(',')+'}'
 return {component:[...exports].join(', '),state:Object.keys(plan.initial).length?(hasActions?'  const [model,setModel] = useState('+initial+')\n':'  const model = '+initial+'\n'):undefined,jsx:navigationPlanValueCode(plan.view)}
}
