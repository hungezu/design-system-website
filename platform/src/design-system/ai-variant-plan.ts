import type {NavigationNode,NavigationPlan} from './navigation-variant-plan'
const n=(tag:string,props:Record<string,unknown>={},...children:unknown[]):NavigationNode=>({kind:'node',tag,props,children})
const s=(key:string)=>({kind:'state',key})
const action=(patch:Record<string,unknown>={},argumentKey?:string)=>({kind:'action',patch,argumentKey})
const when=(key:string,yes:unknown,no?:unknown)=>({kind:'when',key,yes,no})
export const AI_VARIANT_PLAN_IDS=['chain-of-thought','chat-attachment','chat-list-view','chat-loader','chat-message','chat-message-actions','chat-source','chat-tool','code-block','markdown','text-shimmer']
export const AI_SAMPLE_MARKDOWN='## 设计检查建议\n\n先确认 **信息层级**，再核对间距和状态。\n\n- 保留统一的组件语义\n- 检查键盘操作与错误恢复\n\n使用 `spacing-16` 组织相关内容。\n\n```tsx\n<DSButton variant="primary">保存</DSButton>\n```'
const sources=[{id:'s1',title:'组件使用规范',href:'/components',description:'本地组件目录与使用说明。'},{id:'s2',title:'设计基础',href:'/assets',description:'本地变量与颜色基础。'}]
const threads=[{id:'one',title:'项目规范整理',preview:'整理组件状态与使用规则',time:'今天',unread:2},{id:'two',title:'页面交互检查',preview:'检查筛选、分页和错误恢复',time:'昨天'},{id:'three',title:'交付文档讨论',preview:'补充设计 MD 与接入示例',time:'周一'}]
/** Component and copy share this local, declarative task. No model or upload service is implied. */
export function aiVariantPlan(id:string,variant='default',disabled=false):NavigationPlan|undefined {
 if(!AI_VARIANT_PLAN_IDS.includes(id))return
 const initial:Record<string,unknown>={done:false,message:'',removed:false},status=n('p',{role:'status'},s('message'))
 const done=action({done:true,message:'本地演示已完成。'})
 const finish=n('DSButton',{size:'sm',disabled,onClick:done},'完成模拟任务')
 let view:NavigationNode
 if(id==='chain-of-thought')view=n('div',{},n('DSChainOfThought',{title:variant==='error'?'部分步骤未完成':'任务处理记录（示例）',streaming:variant==='streaming'?{kind:'not',key:'done'}:false,defaultExpanded:variant!=='collapsed',steps:[{id:'read',title:'读取输入',description:'已接收需求摘要与页面范围。',status:'success'},{id:'check',title:'检查组件约定',description:variant==='error'?'示例数据读取失败，请补充输入。':'核对组件状态、布局与变量。',status:variant==='error'?'error':variant==='streaming'?when('done','success','running'):'success',children:variant==='nested'?[{id:'tokens',title:'变量映射',description:'检查正文、操作和反馈的语义变量。',status:'success'},{id:'states',title:'交互状态',description:'检查加载、空数据与恢复入口。',status:'success'}]:undefined}]}),variant==='streaming'?when('done',null,finish):null,status)
 else if(id==='chat-attachment')view=n('div',{},when('removed',n('DSButton',{onClick:action({removed:false}),disabled},'恢复示例附件'),n('DSChatAttachment',{name:variant==='long'?'产品设计规范与交付记录_包含长文件名称的示例版本.pdf':'设计说明.pdf',size:824120,type:'application/pdf',status:variant==='uploading'?when('done','ready','uploading'):variant==='error'?when('done','ready','error'):'ready',progress:48,error:variant==='error'?when('done',undefined,'网络中断，请重试。'):undefined,onRetry:variant==='error'?done:undefined,onRemove:variant==='removable'?action({removed:true}):undefined})),variant==='uploading'?when('done',null,finish):null,status)
 else if(id==='chat-list-view'){
  initial.thread='one'
  view=n('DSChatListView',{compact:variant==='compact',items:variant==='empty'?[]:threads.map((item,index)=>({...item,disabled:disabled||(variant==='disabled'&&index===1)})),selectedId:s('thread'),onSelect:action({},'thread')})
 }
 else if(id==='chat-loader')view=n('DSChatLoader',{variant:variant==='default'?'dots':variant})
 else if(id==='chat-message')view=n('div',{},n('DSChatMessage',{role:variant==='user'?'user':'assistant',name:variant==='user'?'示例用户':'设计助手',content:variant==='rich'?AI_SAMPLE_MARKDOWN:'可以先从主要操作、信息层级和状态反馈三个方面检查这个页面。',status:variant==='error'?when('done','ready','error'):variant==='streaming'?when('done','ready','streaming'):variant==='stopped'?'stopped':'ready',error:'示例请求中断，已有内容保留。',onRetry:done,sources:variant==='rich'?sources:undefined,actions:variant==='default'?n('DSChatMessageActions',{text:'可以先从主要操作、信息层级和状态反馈三个方面检查这个页面。'}):undefined}),variant==='streaming'?when('done',null,finish):null,status)
 else if(id==='chat-message-actions'){
  initial.feedback=null
  view=n('div',{},n('DSChatMessageActions',{text:'这是一段用于复制的示例回复。',onRetry:variant==='minimal'?undefined:action({message:'已重新生成示例回复。'}),feedback:s('feedback'),onFeedback:variant==='minimal'?undefined:action({},'feedback'),disabled:disabled||variant==='disabled'}),status)
 }
 else if(id==='chat-source')view=n('div',{},n('DSChatSource',{collapsible:variant==='grouped',sources:variant==='document'?[{id:'doc',title:'设计说明.pdf',type:'document',description:'已选择的本地文档（示例）',onOpen:action({message:'示例文档预览，不读取实际文件。'})}]:sources.map((item,index)=>({...item,title:variant==='long'&&index===0?'跨项目设计规范、组件行为与完整交付检查说明文档':item.title}))}),status)
 else if(id==='chat-tool'){
  initial.toolState=variant==='running'?'running':variant==='error'?'error':variant==='approval'?'approval':variant==='rejected'?'cancelled':'success';initial.running=variant==='running';initial.succeeded=initial.toolState==='success'
  view=n('div',{},n('DSChatTool',{name:'检索项目规范（示例）',state:s('toolState'),input:{query:'分页与表格规范',scope:'当前项目'},output:when('succeeded',{matches:3,source:'本地演示数据'},undefined),error:'读取示例数据失败，实际项目未受影响。',defaultExpanded:variant!=='default',onApprove:action({toolState:'running',running:true}),onReject:action({toolState:'cancelled',running:false})}),when('running',n('DSButton',{size:'sm',disabled,onClick:action({toolState:'success',running:false,succeeded:true})},'完成演示工具')),status)
 }
 else if(id==='code-block')view=n('DSCodeBlock',{language:variant==='json'?'json':variant==='plain'?'plaintext':'typescript',code:variant==='json'?JSON.stringify({name:'示例组件',status:'ready'},null,2):variant==='plain'?'这是一段纯文本内容，复制后保持原样。':variant==='long'?'const description = "'+'这是一段长代码内容。'.repeat(30)+'";':'const message: string = "Hello";\nconsole.log(message);'})
 else if(id==='markdown')view=n('DSMarkdown',{streaming:variant==='streaming',content:variant==='table'?'| 检查项 | 状态 |\n| --- | --- |\n| 字号 | 已确认 |\n| 分页 | 已确认 |':variant==='streaming'?'正在整理 **关键结论\n\n```ts\nconst result =':variant==='unsafe'?'普通文本仍会显示。\n\n<script>alert("不会执行")</script>\n\n[无效链接](javascript:alert(1))':AI_SAMPLE_MARKDOWN})
 else view=n('DSTextShimmer',{active:variant!=='inactive'},'正在整理内容…')
 return {initial:['chat-loader','code-block','markdown','text-shimmer'].includes(id)?{}:initial,view,initialTypes:{feedback:'"positive"|"negative"|null',toolState:'"running"|"error"|"approval"|"cancelled"|"success"'}}
}
