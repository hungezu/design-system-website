import { useEffect, useId, useLayoutEffect, useRef, useState,type ReactNode } from 'react'
import {
  DSButton,
  DSChatConversation,
  DSChatListView,
  DSChatMessage,
  DSChatMessageActions,
  DSPromptInput,
  DSPromptSuggestion,
} from "@design-workspace/scene-generation-sample"
import type { WorkflowSnapshot } from "./workflow-snapshot"
import { AI_WORKSPACE_INPUT_LAYOUT, fitAIWorkspaceToViewport } from '../services/ai-workspace-contract'
import './AIChatWorkflow.css'

type ReplyStatus = 'streaming' | 'ready' | 'stopped' | 'error'
type Message =
  | { id: string; role: 'user'; content: string }
  | { id: string; role: 'assistant'; content: string; status: ReplyStatus }

interface Thread {
  id: string
  title: string
  draft: string
  messages: Message[]
}

interface ReplyRun {
  threadId: string
  replyId: string
  timer: number
}

const prompts = [
  {
    id: 'list',
    title: '梳理列表页交互',
    prompt: '帮我梳理资源列表页的主要交互。',
    reply: '资源列表可以从**筛选、结果、操作**三个区块开始。\n\n1. 用户确认条件后更新结果，并回到第一页。\n2. 加载中保留筛选条件，无结果时给出清除条件的入口。\n3. 编辑后返回原列表，保留页码并定位到原记录。',
  },
  {
    id: 'empty',
    title: '设计空状态',
    prompt: '资源列表的空状态怎么设计？',
    reply: '先区分**首次空白**和**筛选后无结果**。\n\n- 首次空白说明资源从哪里来，并提供一个可执行的下一步。\n- 筛选后无结果保留生效条件，允许用户修改或清除。\n- 请求失败时说明读取失败，并提供重试。',
  },
]

const replyPhases: Record<ReplyStatus, string> = {
  streaming: '生成中',
  ready: '回复完成',
  stopped: '已停止',
  error: '回复失败',
}

function initialThreads(variant: string): Thread[] {
  const messages: Message[] = []
  for (let index = 0; index < (variant === 'long' ? 8 : 1); index++) {
    const sample = prompts[index % prompts.length]
    messages.push(
      { id: `history-question-${index}`, role: 'user', content: sample.prompt },
      { id: `history-reply-${index}`, role: 'assistant', content: variant === 'error' ? '' : sample.reply, status: variant === 'error' ? 'error' : 'ready' },
    )
  }
  return [
    { id: 'fresh', title: '新对话', draft: '', messages: [] },
    { id: 'history', title: variant === 'error' ? '失败恢复示例' : '资源列表设计', draft: '', messages },
  ]
}

function sampleReply(prompt: string) {
  return prompts.find(item => item.prompt === prompt)?.reply ??
    '可以从**用户要完成的任务**开始整理。\n\n1. 明确入口和完成条件。\n2. 为主要路径选用已有组件。\n3. 补齐加载、空白和失败后的恢复方式，再用实际业务数据验证。'
}

export function AIChatWorkflow({ variant = 'basic', structure, businessContent, onSnapshot }: {
  variant?: string
  structure?: string
  settingsTarget?:HTMLElement|null
  demo?:boolean
  businessContent?:ReactNode
  onSnapshot?: (snapshot: WorkflowSnapshot) => void
}) {
  const [threads, setThreads] = useState(() => initialThreads(variant))
  const [assistantOpen,setAssistantOpen]=useState(true)
  const [hasBusiness,setHasBusiness]=useState(structure==='inline')
  useEffect(()=>{if(structure==='inline')setHasBusiness(true)},[structure])
  const [activeId, setActiveId] = useState(variant === 'long' || variant === 'error' ? 'history' : 'fresh')
  const nextThread = useRef(1)
  const nextReply = useRef(0)
  const currentRun = useRef<ReplyRun | null>(null)
  const headingId = useId()
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const workspace = root.current?.closest<HTMLElement>('.scene-workspace.a3-preview')
    if (workspace) return fitAIWorkspaceToViewport(workspace)
  }, [])
  const active = threads.find(thread => thread.id === activeId) ?? threads[0]
  const latest = active.messages.at(-1)
  const previous = active.messages.at(-2)
  const latestReply = latest?.role === 'assistant' ? latest : undefined
  const running = latestReply?.status === 'streaming'
  const location = active.title
  const phase = latestReply ? replyPhases[latestReply.status] : '等待提问'

  useEffect(() => {
    onSnapshot?.({ location, phase })
  }, [location, onSnapshot, phase])

  useEffect(() => () => {
    if (currentRun.current) window.clearInterval(currentRun.current.timer)
    currentRun.current = null
  }, [])

  function updateThread(id: string, update: (thread: Thread) => Thread) {
    setThreads(previousThreads => previousThreads.map(thread => thread.id === id ? update(thread) : thread))
  }

  function updateReply(threadId: string, replyId: string, update: (message: Extract<Message, { role: 'assistant' }>) => Message) {
    updateThread(threadId, thread => ({
      ...thread,
      messages: thread.messages.map(message => message.id === replyId && message.role === 'assistant' ? update(message) : message),
    }))
  }

  function stop() {
    const run = currentRun.current
    if (!run) return
    window.clearInterval(run.timer)
    currentRun.current = null
    updateReply(run.threadId, run.replyId, message => ({ ...message, status: 'stopped' }))
  }

  function selectThread(id: string) {
    if (id === active.id) return
    stop()
    setActiveId(id)
  }

  function createThread() {
    stop()
    const number = ++nextThread.current
    const id = `thread-${number}`
    setThreads(previousThreads => [{ id, title: `新对话 ${number}`, draft: '', messages: [] }, ...previousThreads])
    setActiveId(id)
  }

  function startReply(prompt: string, retry = false) {
    if (currentRun.current) return
    const threadId = active.id
    const sequence = ++nextReply.current
    const replyId = `reply-${sequence}`
    const reply: Message = { id: replyId, role: 'assistant', content: '', status: 'streaming' }
    const userMessage: Message = { id: `question-${sequence}`, role: 'user', content: prompt }
    const title = Array.from(prompt.replace(/\s+/g, ' ')).slice(0, 24).join('')
    updateThread(threadId, thread => ({
      ...thread,
      title: thread.messages.length === 0 ? title : thread.title,
      messages: retry ? [...thread.messages.slice(0, -1), reply] : [...thread.messages, userMessage, reply],
    }))

    const response = sampleReply(prompt)
    let length = 0
    const timer = window.setInterval(() => {
      if (currentRun.current?.replyId !== replyId) return
      length += 6
      const finished = length >= response.length
      const content = response.slice(0, length)
      updateReply(threadId, replyId, message => ({ ...message, content, status: finished ? 'ready' : 'streaming' }))
      if (finished) {
        window.clearInterval(timer)
        currentRun.current = null
      }
    }, 65)
    currentRun.current = { threadId, replyId, timer }
  }

  const retryPrompt = previous?.role === 'user' ? previous.content : undefined
  const retry = !running && retryPrompt ? () => startReply(retryPrompt, true) : undefined
  const setDraft = (draft: string) => updateThread(active.id, thread => ({ ...thread, draft }))

  return (
    <section className="ai-chat-workflow" data-structure={structure} data-assistant-open={assistantOpen} aria-label="AI 对话示例" ref={root}>
      <section className="ai-chat-workflow__business" hidden={structure!=='inline'} aria-label="资源管理与助手">
        <header className="ai-chat-workflow__business-heading"><h3>资源管理</h3><DSButton variant="secondary" aria-expanded={assistantOpen} onClick={()=>setAssistantOpen(value=>!value)}>{assistantOpen?'收起助手':'打开助手'}</DSButton></header>
        {hasBusiness&&businessContent}
      </section>
      <div className="ai-chat-workflow__layout" hidden={structure==='inline'&&!assistantOpen}>
        <aside className="ai-chat-workflow__history" aria-label="历史会话">
          <div className="ai-chat-workflow__history-header">
            <h3>会话</h3>
            <DSButton size="sm" variant="secondary" onClick={createThread}>新建对话</DSButton>
          </div>
          <div className="ai-chat-workflow__threads">
            <DSChatListView items={threads} selectedId={active.id} onSelect={selectThread} compact />
          </div>
        </aside>
        <section className="ai-chat-workflow__conversation" aria-labelledby={headingId}>
          <header className="ai-chat-workflow__header">
            <h3 id={headingId}>{active.title}</h3>
            {structure==='inline'&&<p>当前上下文：资源管理示例。仅发送手动输入的消息。</p>}
          </header>
          <DSChatConversation
            key={active.id}
            label={`${active.title}的消息`}
            height={320}
            streaming={running}
            emptyState={<div className="ai-chat-workflow__empty"><h4>开始一段对话</h4><p>试用一个建议问题，或输入你的设计任务。</p><DSPromptSuggestion items={prompts} onSelect={setDraft} /></div>}
          >
            {active.messages.map(message => message.role === 'user' ? (
              <DSChatMessage key={message.id} role="user" content={message.content} />
            ) : (
              <DSChatMessage
                key={message.id}
                role="assistant"
                name="设计助手"
                status={message.status}
                content={message.content}
                error="本次模拟回复失败。重试会继续回答原问题。"
                onRetry={message === latestReply && message.status === 'error' ? retry : undefined}
                actions={message.status !== 'streaming' && message.status !== 'error' ? (
                  <DSChatMessageActions text={message.content || undefined} onRetry={message === latestReply ? retry : undefined} />
                ) : undefined}
              />
            ))}
          </DSChatConversation>
          <div className="ai-chat-workflow__composer">
            <DSPromptInput
              key={active.id}
              layout={AI_WORKSPACE_INPUT_LAYOUT}
              value={active.draft}
              onChange={setDraft}
              onSubmit={prompt => startReply(prompt)}
              status={running ? 'streaming' : 'ready'}
              onStop={stop}
              footer="Enter 发送，Shift+Enter 换行。切换会话时停止生成并保留已有回复。"
            />
          </div>
        </section>
      </div>
    </section>
  )
}
