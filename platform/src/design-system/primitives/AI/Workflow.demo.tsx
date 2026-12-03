import { useState } from 'react'
import { DSChatConversation, DSChatMessage, DSPromptSuggestion } from './Messages'
import { DSPromptInput } from './PromptInput'
import { DSButton } from '../Button'
import { DSInput } from '../TextField'

import {WORKFLOW_SUGGESTIONS,WORKFLOW_INITIAL_MESSAGES,answer} from '../../ai-workflow-demo-data'
type Message = { id: number; role: 'user' | 'assistant'; content: string; status: 'ready' | 'streaming' | 'error' | 'stopped' }
export function AIWorkflowExample({ layout = 'stacked', suggestionLayout = 'chips', disabled = false }: { layout?: 'stacked' | 'inline' | 'compact'; suggestionLayout?:'chips'|'cards'; disabled?: boolean }) {
  const [value, setValue] = useState('')
  const [messages, setMessages] = useState<Message[]>(()=>WORKFLOW_INITIAL_MESSAGES.map(message=>({...message})))
  const running = messages.at(-1)?.status === 'streaming'
  const finish = (status: 'ready' | 'error' | 'stopped') => setMessages(current => current.map((message, index) => index === current.length - 1 ? { ...message, status, content: status === 'ready' ? answer : message.content } : message))
  const submit = (prompt: string) => setMessages(current => [...current, { id: current.length, role: 'user', content: prompt, status: 'ready' }, { id: current.length + 1, role: 'assistant', content: '', status: 'streaming' }])
  return <div className="ai-chat-demo">
    <DSChatConversation height={300} streaming={running}>
      {messages.map(message => <DSChatMessage key={message.id} {...message} onRetry={() => setMessages(current => current.map(item => item.id === message.id ? { ...item, status: 'streaming', content: '' } : item))}
        sources={message.role === 'assistant' && message.content === answer ? [{ id: 'guide', title: 'Radix Themes 使用指南', href: 'https://www.radix-ui.com/themes/docs/overview/getting-started' }] : undefined} />)}
    </DSChatConversation>
    <DSPromptSuggestion items={WORKFLOW_SUGGESTIONS} layout={suggestionLayout} onSelect={setValue} disabled={disabled || running} />
    <DSPromptInput value={value} onChange={setValue} layout={layout} disabled={disabled} status={running ? 'streaming' : 'ready'} onSubmit={submit} onStop={() => finish('stopped')} />
    {running && <div className="ai-inline-actions"><DSButton size="sm" onClick={() => finish('ready')}>完成演示回复</DSButton><DSButton size="sm" onClick={() => finish('error')}>模拟生成失败</DSButton></div>}
  </div>
}

export {aiWorkflowSnippet} from '../../../services/ai-workflow-code'

/** Component-focused examples; the complete conversation remains an explicit workflow. */
export function AIBodyExample({id,layout='stacked',suggestionLayout='chips',disabled=false}:{id:'chat-conversation'|'prompt-input'|'prompt-suggestion';layout?:'stacked'|'inline'|'compact';suggestionLayout?:'chips'|'cards';disabled?:boolean}) {
 const [value,setValue]=useState(''),[result,setResult]=useState('')
 const [messages,setMessages]=useState<{id:number;role:'user'|'assistant';content:string;status:'ready'}[]>(()=>WORKFLOW_INITIAL_MESSAGES.map(message=>({...message})))
 if(id==='chat-conversation')return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0}}><DSChatConversation height={300}>{messages.map(message=><DSChatMessage key={message.id} {...message}/>)}</DSChatConversation><DSButton size="sm" disabled={disabled} onClick={()=>setMessages(current=>[...current,{id:current.length,role:'assistant',content:'补充记录：请核对本版资料后继续下一步。',status:'ready'}])}>追加示例消息</DSButton><output role="status">共 {messages.length} 条消息</output></div>
 if(id==='prompt-suggestion')return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0}}><DSPromptSuggestion items={WORKFLOW_SUGGESTIONS} layout={suggestionLayout} onSelect={setValue} disabled={disabled}/><DSInput label="待发送问题" value={value} onChange={setValue} disabled={disabled}/></div>
 return <><DSPromptInput value={value} onChange={setValue} layout={layout} disabled={disabled} onSubmit={prompt=>setResult('已提交本地示例：'+prompt)} footer="Enter 发送，Shift+Enter 换行"/>{result&&<p role="status">{result}</p>}</>
}
