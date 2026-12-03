import {useEffect,useRef,useState} from 'react'
import {DSButton,DSChatConversation,DSChatMessage,DSChatMessageActions,DSPromptInput} from '../runtime'
import {advancedAICase,type AdvancedAIMessage} from '../design-system/advanced-ai-demo-data'
export function AdvancedAIExample({id,variant,disabled=false}:{id:string;variant:string;disabled?:boolean}){
 const example=advancedAICase(id,variant)
 return example?<AdvancedAIBody key={id+variant} id={id} variant={variant} disabled={disabled} example={example}/>:null
}
function AdvancedAIBody({id,variant,disabled,example}:{id:string;variant:string;disabled:boolean;example:NonNullable<ReturnType<typeof advancedAICase>>}){
 const [messages,setMessages]=useState<AdvancedAIMessage[]>(()=>example.messages.map(message=>({...message}))),[running,setRunning]=useState(example.initialRunning&&!disabled)
 const [value,setValue]=useState(''),[files,setFiles]=useState<File[]>([]),[failed,setFailed]=useState(false),[result,setResult]=useState('')
 const timer=useRef<ReturnType<typeof setInterval>|null>(null),sequence=useRef(0)
 const clear=()=>{if(timer.current!==null)clearInterval(timer.current);timer.current=null}
 const stop=()=>{clear();sequence.current++;setRunning(false);setMessages(current=>current.map((message,index)=>index===current.length-1&&message.role==='assistant'?{...message,status:'stopped'}:message))}
 const start=(append=false)=>{
  if(disabled)return;clear();const run=++sequence.current,key=`reply-${run}`;let length=0
  setMessages(current=>append?[...current,{id:key,role:'assistant',content:'',status:'streaming'}]:[{id:key,role:'assistant',content:'',status:'streaming'}]);setRunning(true)
  timer.current=setInterval(()=>{if(sequence.current!==run)return;length+=example.chunk;const done=length>=example.response.length;setMessages(current=>current.map(message=>message.id===key?{...message,content:example.response.slice(0,length),status:done?'ready':'streaming'}:message));if(done){clear();setRunning(false)}},example.interval)
 }
 useEffect(()=>{if(example.autoStream&&!disabled)start();return clear},[])
 const submit=async(text:string)=>{if(example.errorOnce&&!failed){setFailed(true);throw new Error(example.failure)}setResult(example.submitted+(text||'附件'))}
 return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0,width:'100%'}}>
 {id==='chat-conversation'?<><DSChatConversation height={example.height} streaming={running} emptyState={<div><h3>{example.emptyTitle}</h3><p>{example.emptyBody}</p></div>}>
  {messages.map(message=><DSChatMessage key={message.id} {...message} name={message.role==='assistant'?'设计助手':undefined} actions={message.role==='assistant'&&message.status!=='streaming'?<DSChatMessageActions text={message.content} disabled={disabled}/>:undefined}/>)}</DSChatConversation>
  <div>{variant==='empty'?<DSButton size="sm" disabled={disabled} onClick={()=>setMessages([{id:'first',role:'assistant',content:example.response,status:'ready'}])}>追加示例消息</DSButton>:<><DSButton size="sm" variant="secondary" disabled={disabled||!running} onClick={stop}>停止生成</DSButton><DSButton size="sm" disabled={disabled||running} onClick={()=>start(variant==='long')}>{variant==='long'?'追加流式回复':'重新生成'}</DSButton></>}</div></>:
 <><DSPromptInput value={value} onChange={setValue} disabled={disabled} status={running?'streaming':'ready'} onStop={()=>{setRunning(false);setResult(example.stopped)}} onSubmit={submit} files={files} onFilesChange={example.attachments?setFiles:undefined} error={example.errorOnce&&!failed?example.initialError:undefined} footer="Enter 发送，Shift+Enter 换行"/>{result&&<p role="status">{result}</p>}</>}
 <p>{example.note}</p></div>
}
