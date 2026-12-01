import { useState } from "react"
import { useEffect, useRef } from "react"
import { ProjectTheme, DSChatConversation, DSChatMessage, DSChatMessageActions, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
type Message = {id:string;role:"user"|"assistant";content:string;status:"ready"|"streaming"|"stopped"}
const example = {"id":"chat-conversation","variant":"long","response":"已收到你的问题。\n\n这是本地组件演示的流式回复，不代表实际模型分析。\n\n- 可验证发送、停止和复制\n- 阅读历史消息时保持滚动位置\n- 使用当前项目的字体与颜色变量","messages":[{"id":"0","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"1","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"2","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"3","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"4","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"5","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"6","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"7","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"8","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"9","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"10","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"11","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"12","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"13","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"14","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"15","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"}],"autoStream":false,"initialRunning":false,"attachments":false,"errorOnce":false,"initialError":"演示一次失败，重试可恢复。","failure":"模拟发送失败，输入已保留，可再次发送。","stopped":"模拟生成已停止。","submitted":"已提交本地示例：","emptyTitle":"开始一段对话","emptyBody":"选择建议或输入你的问题。","note":"本地交互示例，不会调用模型或上传文件。","interval":50,"chunk":8,"height":300}
const [messages, setMessages] = useState<Message[]>([{"id":"0","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"1","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"2","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"3","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"4","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"5","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"6","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"7","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"8","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"9","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"10","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"11","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"12","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"13","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"},{"id":"14","role":"user","content":"请检查这个页面的交互。","status":"ready"},{"id":"15","role":"assistant","content":"这是历史回复，用来验证阅读时不会被强制拉回底部。","status":"ready"}])
const [running, setRunning] = useState(false)
const timer = useRef<ReturnType<typeof setInterval>|null>(null)
const sequence = useRef(0)
const clear = () => { if(timer.current!==null)clearInterval(timer.current);timer.current=null }
const stop = () => { clear();sequence.current++;setRunning(false);setMessages(current=>current.map((message,index)=>index===current.length-1&&message.role==="assistant"?{...message,status:"stopped"}:message)) }
const start = (append=false) => {
 if(false)return
 clear();const run=++sequence.current,key="reply-"+run;let length=0
 setMessages(current=>append?[...current,{id:key,role:"assistant",content:"",status:"streaming"}]:[{id:key,role:"assistant",content:"",status:"streaming"}]);setRunning(true)
 timer.current=setInterval(()=>{if(sequence.current!==run)return;length+=example.chunk;const done=length>=example.response.length;setMessages(current=>current.map(message=>message.id===key?{...message,content:example.response.slice(0,length),status:done?"ready":"streaming"}:message));if(done){clear();setRunning(false)}},example.interval)
}
useEffect(()=>{if(example.autoStream&&!false)start();return clear},[])
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0,width:"100%"}}><DSChatConversation height={example.height} streaming={running} emptyState={<div><h3>{example.emptyTitle}</h3><p>{example.emptyBody}</p></div>}>{messages.map(message=><DSChatMessage key={message.id} {...message} name={message.role==="assistant"?"设计助手":undefined} actions={message.role==="assistant"&&message.status!=="streaming"?<DSChatMessageActions text={message.content} disabled={false}/>:undefined}/>)}</DSChatConversation><div><DSButton size="sm" variant="secondary" disabled={false||!running} onClick={stop}>停止生成</DSButton><DSButton size="sm" disabled={false||running} onClick={()=>start(true)}>追加流式回复</DSButton></div><p>{example.note}</p></div>
    </ProjectTheme>
  )
}
