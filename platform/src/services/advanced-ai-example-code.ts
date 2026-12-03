import {advancedAICase} from '../design-system/advanced-ai-demo-data'
export {supportsAdvancedAIVariant} from '../design-system/advanced-ai-demo-data'
export function advancedAISnippet(id:string,variant:string,disabled=false):{component:string;jsx:string;state?:string;imports?:string}|undefined{
 const example=advancedAICase(id,variant);if(!example)return
 const seed=JSON.stringify(example)
 if(id==='prompt-input')return {component:'DSPromptInput',state:`const example = ${seed}
const [value, setValue] = useState("")
${example.attachments?'const [files, setFiles] = useState<File[]>([])':'const files:File[] = []'}
const [running, setRunning] = useState(${example.initialRunning&&!disabled})
const [failed, setFailed] = useState(false)
const [result, setResult] = useState("")
const submit = async (text:string) => {
 if (example.errorOnce && !failed) { setFailed(true); throw new Error(example.failure) }
 setResult(example.submitted + (text || "附件"))
}
`,jsx:`<div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0,width:"100%"}}><DSPromptInput value={value} onChange={setValue} disabled={${disabled}} status={running?"streaming":"ready"} onStop={()=>{setRunning(false);setResult(example.stopped)}} onSubmit={submit} files={files}${example.attachments?' onFilesChange={setFiles}':''} error={example.errorOnce&&!failed?example.initialError:undefined} footer="Enter 发送，Shift+Enter 换行"/>{result && <p role="status">{result}</p>}<p>{example.note}</p></div>`}
 return {component:'DSChatConversation, DSChatMessage, DSChatMessageActions, DSButton',imports:'import { useEffect, useRef } from "react"\n',state:`type Message = {id:string;role:"user"|"assistant";content:string;status:"ready"|"streaming"|"stopped"}
const example = ${seed}
const [messages, setMessages] = useState<Message[]>(${JSON.stringify(example.messages)})
const [running, setRunning] = useState(${example.initialRunning&&!disabled})
const timer = useRef<ReturnType<typeof setInterval>|null>(null)
const sequence = useRef(0)
const clear = () => { if(timer.current!==null)clearInterval(timer.current);timer.current=null }
${variant==='empty'?'':'const stop = () => { clear();sequence.current++;setRunning(false);setMessages(current=>current.map((message,index)=>index===current.length-1&&message.role==="assistant"?{...message,status:"stopped"}:message)) }'}
const start = (append=false) => {
 if(${disabled})return
 clear();const run=++sequence.current,key="reply-"+run;let length=0
 setMessages(current=>append?[...current,{id:key,role:"assistant",content:"",status:"streaming"}]:[{id:key,role:"assistant",content:"",status:"streaming"}]);setRunning(true)
 timer.current=setInterval(()=>{if(sequence.current!==run)return;length+=example.chunk;const done=length>=example.response.length;setMessages(current=>current.map(message=>message.id===key?{...message,content:example.response.slice(0,length),status:done?"ready":"streaming"}:message));if(done){clear();setRunning(false)}},example.interval)
}
useEffect(()=>{if(example.autoStream&&!${disabled})start();return clear},[])
`,jsx:`<div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0,width:"100%"}}><DSChatConversation height={example.height} streaming={running} emptyState={<div><h3>{example.emptyTitle}</h3><p>{example.emptyBody}</p></div>}>{messages.map(message=><DSChatMessage key={message.id} {...message} name={message.role==="assistant"?"设计助手":undefined} actions={message.role==="assistant"&&message.status!=="streaming"?<DSChatMessageActions text={message.content} disabled={${disabled}}/>:undefined}/>)}</DSChatConversation><div>${variant==='empty'?`<DSButton size="sm" disabled={${disabled}} onClick={()=>setMessages([{id:"first",role:"assistant",content:example.response,status:"ready"}])}>追加示例消息</DSButton>`:`<DSButton size="sm" variant="secondary" disabled={${disabled}||!running} onClick={stop}>停止生成</DSButton><DSButton size="sm" disabled={${disabled}||running} onClick={()=>start(${variant==='long'})}>${variant==='long'?'追加流式回复':'重新生成'}</DSButton>`}</div><p>{example.note}</p></div>`}
}
