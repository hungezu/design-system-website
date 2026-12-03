export interface AdvancedAIMessage {id:string;role:'user'|'assistant';content:string;status:'ready'|'streaming'|'stopped'}
export const ADVANCED_AI_VARIANTS:Record<string,string[]>={'chat-conversation':['streaming','empty','long'],'prompt-input':['attachments','streaming','error']}
export const supportsAdvancedAIVariant=(id:string,variant:string)=>ADVANCED_AI_VARIANTS[id]?.includes(variant)??false
export function advancedAICase(id:string,variant:string){
 if(!supportsAdvancedAIVariant(id,variant))return
 const response='已收到你的问题。\n\n这是本地组件演示的流式回复，不代表实际模型分析。\n\n- 可验证发送、停止和复制\n- 阅读历史消息时保持滚动位置\n- 使用当前项目的字体与颜色变量'
 const messages:AdvancedAIMessage[]=variant==='empty'?[]:variant==='long'?Array.from({length:16},(_,index)=>({id:String(index),role:index%2?'assistant':'user',content:index%2?'这是历史回复，用来验证阅读时不会被强制拉回底部。':'请检查这个页面的交互。',status:'ready'})):[{id:'initial',role:'assistant',content:'',status:'streaming'}]
 return {id,variant,response,messages,autoStream:id==='chat-conversation'&&variant==='streaming',initialRunning:variant==='streaming',attachments:variant==='attachments',errorOnce:variant==='error',initialError:'演示一次失败，重试可恢复。',failure:'模拟发送失败，输入已保留，可再次发送。',stopped:'模拟生成已停止。',submitted:'已提交本地示例：',emptyTitle:'开始一段对话',emptyBody:'选择建议或输入你的问题。',note:'本地交互示例，不会调用模型或上传文件。',interval:50,chunk:8,height:300}
}
