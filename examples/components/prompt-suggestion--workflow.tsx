import { useState } from "react"
import { ProjectTheme, DSChatConversation, DSChatMessage, DSPromptSuggestion, DSPromptInput, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState("")
  const [messages,setMessages] = useState<{id:number;role:"user"|"assistant";content:string;status:"ready"|"streaming"|"error"|"stopped"}[]>([{"id":0,"role":"user","content":"请检查资源列表的筛选与分页。","status":"ready"},{"id":1,"role":"assistant","content":"可以按这个顺序核验：\n\n1. 提交筛选后再更新结果。\n2. 返回列表时恢复查询和页码。\n3. 对照同版资料检查权限与状态。","status":"ready"}])
  const answer = "已完成本地演示检查：先核对任务标题与主要操作，再验证键盘、错误恢复及同版资料来源。"
  const running = messages.at(-1)?.status === "streaming"
  const finish = (status:"ready"|"error"|"stopped") => setMessages(current=>current.map((message,index)=>index===current.length-1?{...message,status,content:status==="ready"?answer:message.content}:message))
  const submit = (prompt:string) => setMessages(current=>[...current,{id:current.length,role:"user",content:prompt,status:"ready"},{id:current.length+1,role:"assistant",content:"",status:"streaming"}])
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-16,16px)",minWidth:0}}><DSChatConversation height={300} streaming={running}>{messages.map(message=><DSChatMessage key={message.id} {...message} onRetry={()=>setMessages(current=>current.map(item=>item.id===message.id?{...item,status:"streaming",content:""}:item))} sources={message.role==="assistant"&&message.content===answer?[{id:"guide",title:"Radix Themes 使用指南",href:"https://www.radix-ui.com/themes/docs/overview/getting-started"}]:undefined}/>)}</DSChatConversation><DSPromptSuggestion items={[{"id":"review","title":"检查页面设计","description":"从层级、间距与状态开始。"},{"id":"summary","title":"总结这份文档","description":"提取重点、风险与下一步。"}]} layout="chips" onSelect={setValue} disabled={running}/><DSPromptInput value={value} onChange={setValue} layout="stacked" status={running?"streaming":"ready"} onSubmit={submit} onStop={()=>finish("stopped")}/>{running&&<div style={{display:"flex",flexWrap:"wrap",gap:"var(--spacing-8,8px)"}}><DSButton size="sm" onClick={()=>finish("ready")}>完成演示回复</DSButton><DSButton size="sm" onClick={()=>finish("error")}>模拟生成失败</DSButton></div>}</div>
    </ProjectTheme>
  )
}
