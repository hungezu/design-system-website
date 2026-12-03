import type {NavigationNode,NavigationPlan} from './navigation-variant-plan'
const node=(tag:string,props:Record<string,unknown>={},...children:unknown[]):NavigationNode=>({kind:'node',tag,props,children})
const state=(key:string)=>({kind:'state',key})
const action=(patch:Record<string,unknown>={},argumentKey?:string)=>({kind:'action',patch,argumentKey})
const when=(key:string,yes:unknown,no:unknown=null)=>({kind:'when',key,yes,no})
const titles:Record<string,string>={neutral:'待分类',info:'处理中',success:'已完成',warning:'待核对',error:'处理失败'}
export function appearanceVariantPlan(id:string,variant:string,disabled=false):NavigationPlan|undefined {
 if(!['tag','badge','alert','notification','card'].includes(id))return
 if(!variant.startsWith('appearance-')){
  if(id==='card'&&['simple','detailed'].includes(variant))return {initial:variant==='detailed'?{expanded:false}:{},view:node('DSCard',{title:'资源信息'},variant==='simple'?'组件与规范的集合。':node('p',{},'组件与规范的集合。'),...(variant==='detailed'?[node('DSButton',{variant:'secondary',disabled,onClick:action({expanded:{kind:'not',key:'expanded'}})},when('expanded','收起详情','查看详情')),when('expanded',node('p',{},'当前资源包含组件文档与使用规范。'))]:[]))}
  if(id==='notification'&&['default','success','warning','error','persistent'].includes(variant)){
   const tone=['success','warning','error'].includes(variant)?variant:'info',persistent=variant==='persistent'
   return {initial:{open:true},view:node('div',{style:{display:'grid',justifyItems:'start',gap:'var(--spacing-8,8px)'}},node('DSButton',{disabled,onClick:action({open:true})},'显示通知'),node('DSNotification',{open:state('open'),onOpenChange:action({},'open'),duration:persistent?0:6000,title:tone==='success'?'资料已准备就绪':tone==='error'?'暂时无法获取资料':tone==='warning'?'请核对资料版本':'资料更新通知',tone},(persistent?'此通知会保留，直到你将其关闭。':'通知将自动关闭，悬停或聚焦可暂停。')+'可随时返回资料目录查看。'))}
  }
  if(id==='tag'&&['default','removable','disabled'].includes(variant))return {initial:{removed:false,message:''},view:node('div',{},when('removed',node('DSButton',{variant:'secondary',disabled,onClick:action({removed:false,message:''})},'恢复标签'),node('DSTag',{label:'设计',disabled:disabled||variant==='disabled',onRemove:variant==='removable'||variant==='disabled'?action({removed:true,message:'已移除标签'}):undefined},'设计')),node('p',{role:'status'},state('message')))}
  if(id==='badge'&&['info','success','warning','error'].includes(variant))return {initial:{},view:node('DSBadge',{tone:variant},({info:'信息',success:'成功',warning:'警告',error:'错误'} as Record<string,string>)[variant])}
  if(id==='alert'&&['info','success','warning','error'].includes(variant))return {initial:{},view:node('DSAlert',{title:({info:'操作说明',success:'保存成功',warning:'请核对输入',error:'操作失败'} as Record<string,string>)[variant],tone:variant},({info:'确认当前配置后继续。',success:'更改已保存。',warning:'部分内容需要确认。',error:'请检查输入后重试。'} as Record<string,string>)[variant])}
  return
 }
 const style=variant.slice(11),appearance=['outline','removable'].includes(style)?'outline':style==='filled'?'filled':'soft'
 const body=style==='long'?'跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。':'所有结果均来自当前查询，可返回资料目录查看。'
 const tones=style==='semantic'?(id==='tag'||id==='badge'?['neutral','info','success','warning','error']:['info','success','warning','error']):['info']
 if(id==='card')return {initial:{expanded:false},view:node('DSCard',{title:'资源信息',appearance:['subtle','raised','plain'].includes(style)?style:'outline',compact:style==='compact'},node('p',{},body),node('DSButton',{disabled,onClick:action({expanded:{kind:'not',key:'expanded'}})},when('expanded','收起摘要','查看摘要')),when('expanded',node('p',{},'当前资料已准备就绪。')))}
 const initial:Record<string,unknown>=id==='notification'?{open:true}:id==='tag'&&style==='removable'?{removed:false}:{}
 const children=tones.map(tone=>{
  if(id==='tag'||id==='badge'){
   const tag=node(id==='tag'?'DSTag':'DSBadge',{tone,appearance,...(id==='tag'?{disabled,label:titles[tone],onRemove:style==='removable'?action({removed:true}):undefined}:{})},style==='long'?body:titles[tone])
   return style==='removable'?when('removed',node('DSButton',{disabled,onClick:action({removed:false})},'恢复标签'),tag):tag
  }
  return node(id==='notification'?'DSNotification':'DSAlert',{title:titles[tone],tone,appearance,compact:style==='compact',...(id==='notification'?{open:state('open'),onOpenChange:action({},'open')}:{})},body)
 })
 return {initial,view:node('div',{style:{display:id==='tag'||id==='badge'?'flex':'grid',flexWrap:'wrap',gap:'var(--spacing-8,8px)',minWidth:0}},...(id==='notification'?[node('DSButton',{disabled,onClick:action({open:true})},'显示通知')]:[]),...children)}
}
