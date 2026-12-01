import { useState } from "react"
import { ProjectTheme, DSChatConversation, DSChatMessage, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [messages,setMessages] = useState<{id:number;role:"user"|"assistant";content:string;status:"ready"}[]>([{"id":0,"role":"user","content":"请检查资源列表的筛选与分页。","status":"ready"},{"id":1,"role":"assistant","content":"可以按这个顺序核验：\n\n1. 提交筛选后再更新结果。\n2. 返回列表时恢复查询和页码。\n3. 对照同版资料检查权限与状态。","status":"ready"}])
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0}}><DSChatConversation height={300}>{messages.map(message=><DSChatMessage key={message.id} {...message}/>)}</DSChatConversation><DSButton size="sm" disabled onClick={()=>setMessages(current=>[...current,{id:current.length,role:"assistant",content:"补充记录：请核对本版资料后继续下一步。",status:"ready"}])}>追加示例消息</DSButton><output role="status">共 {messages.length} 条消息</output></div>
    </ProjectTheme>
  )
}
