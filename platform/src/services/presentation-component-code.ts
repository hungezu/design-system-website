import {presentationVariantExampleCode} from './presentation-variant-example-code'
import { resultCopy } from '../design-system/primitives/TaskPresentation/presentation-copy'
import type { TaskSnippet } from './task-component-code'
export function presentationSnippet(id:string,variant:string,disabled:boolean):TaskSnippet|undefined{
 const variantCall=presentationVariantExampleCode(id,variant,disabled);if(variantCall)return variantCall
 const blocked=disabled?' disabled':''
 if(id==='result'){
  const status=variant==='error'||variant==='pending'||variant==='warning'||variant==='info'?variant:'success',long=variant==='long-text',hasRecord=variant==='with-actions'||status==='error'||long
  const [title,description]=resultCopy[status]
  const attrs=' title='+JSON.stringify(long?'面向多语言项目的组件文案、交互状态与无障碍检查资料已归档':title)+' description='+JSON.stringify(long?'本次归档包含简体中文和英文文案、键盘交互说明及项目主题变量映射。后续成员可以在版本记录中逐条查看。':description)
  if(status==='pending')return {component:'DSResult, DSButton',state:'  const [withdrawn,setWithdrawn] = useState(false)\n',jsx:'<DSResult status={withdrawn?"info":"pending"} title={withdrawn?'+JSON.stringify(resultCopy.info[0])+':'+JSON.stringify(title)+'} description={withdrawn?'+JSON.stringify(resultCopy.info[1])+':'+JSON.stringify(description)+'} actions={!withdrawn&&<DSButton variant="secondary"'+blocked+' onClick={()=>setWithdrawn(true)}>撤回申请</DSButton>} />'}
  return {component:'DSResult'+(hasRecord?', DSButton':''),state:hasRecord?'  const [expanded,setExpanded] = useState(false)\n':undefined,jsx:'<><DSResult status="'+status+'"'+attrs+(hasRecord?' actions={<DSButton variant="secondary"'+blocked+' aria-expanded={expanded} aria-controls="archive-record" onClick={()=>setExpanded(!expanded)}>{expanded?"收起记录":"'+(status==='error'?'查看失败记录':'查看归档记录')+'"}</DSButton>}':'')+' />'+(hasRecord?'<p id="archive-record" hidden={!expanded}>'+ (status==='error'?'键盘导航规范 · 缺少负责人':'已归档：表单规范、导航规范、主题映射。')+'</p>':'')+'</>'}
 }
 if(id==='page-header'){
  const long=variant==='long-text',actions=variant==='with-actions'||variant==='with-back-actions'||long,back=variant==='with-back'||variant==='with-back-actions'||long
  if(variant==='default')return {component:'DSPageHeader',jsx:'<DSPageHeader headingLevel={2} title="导航规范" />'}
  const jsx='<DSPageHeader headingLevel={2} title='+JSON.stringify(long?'跨项目工作台的键盘导航、组件文案及多语言界面设计规范':'导航规范')+(long?' description="适用于资料工作台、项目成员页面和审批列表中的导航操作。"':'')+' meta={<><span>版本 1.2</span><span>'+(actions?'{review?"待复核":"草稿"}':'草稿')+'</span></>}' +(back?' back={<DSButton variant="tertiary" size="sm"'+blocked+' onClick={()=>setList(true)}>返回规范目录</DSButton>}':'')+(actions?' actions={<DSButton variant="secondary"'+blocked+' onClick={()=>setReview(!review)}>{review?"撤销复核标记":"标记为待复核"}</DSButton>}':'')+' />'
  return {component:'DSPageHeader, DSButton',state:(actions?'  const [review,setReview] = useState(false)\n':'')+(back?'  const [list,setList] = useState(false)\n':''),jsx:back?'{list ? <DSPageHeader headingLevel={2} title="规范目录" actions={<DSButton variant="secondary"'+blocked+' onClick={()=>setList(false)}>打开导航规范</DSButton>} /> : '+jsx+' }':jsx}
 }
 if(id==='mention'){
  const prefilled=['prefilled','readonly','disabled'].includes(variant)?'请@设计团队 复核。':['empty','error','loading'].includes(variant)?'@':''
  const people=[{id:'design',label:'设计团队'},{id:'product',label:'产品团队'},{id:'archive',label:'归档账号',disabled:true}]
  return {component:'DSMention',state:variant==='triggers'?'  const [trigger,setTrigger] = useState("")\n':undefined,jsx:'<DSMention label="提及对象" options={'+(variant==='empty'?'[]':variant==='triggers'?'trigger==="#"?[{id:"approval",label:"审批流程"},{id:"project",label:"项目报告"}]:'+JSON.stringify(people):JSON.stringify(people))+'} defaultValue='+JSON.stringify(prefilled)+' placeholder='+JSON.stringify(variant==='triggers'?'输入 @ 提及团队或 # 查找资料':'输入 @ 查找团队')+(variant==='triggers'?' triggers={["@","#"]} onQueryChange={query=>setTrigger(query?.trigger??"")}':'')+(disabled||variant==='disabled'?' disabled':'')+(variant==='readonly'?' readOnly':'')+(variant==='loading'?' loading':'')+(variant==='error'?' loadError="候选加载失败"':'')+' />'}
 }
}
