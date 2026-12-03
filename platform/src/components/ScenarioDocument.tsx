import {useEffect,useState,type ReactNode} from 'react'
import './SceneMaterialDialog.css'
import {ComponentCodeBlock} from './ComponentCodeBlock'
import {saveFile} from './FrontendDelivery'
import {DSButton,DSCheckbox,DSDialog} from '../runtime'
export function ScenarioText({text}:{text:string}){return <>{text.split(/(https:\/\/[^\s；]+)/g).map((part,index)=>part.startsWith('https://')?<a key={index} href={part} target="_blank" rel="noreferrer">{part}</a>:part)}</>}
export function ScenarioDownloadButton({ markdown, fileKey, primary = false, label = '下载场景 MD' }: { markdown: string; fileKey: string; primary?: boolean; label?: string }) {
  const [message, setMessage] = useState('')
  const filename = (fileKey.replace(/[^a-zA-Z0-9._-]+/g, '-') || 'scenario') + '.md'
  return <>
    <DSButton variant={primary ? 'primary' : 'secondary'} onClick={() => {
      try {
        saveFile(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), filename)
        setMessage('已发起下载：' + filename)
      } catch {
        setMessage('无法下载，请展开正文复制。')
      }
    }}>{label}</DSButton>
    <span role="status">{message}</span>
  </>
}

export function SceneMaterialActions({ markdown, fileKey, children }: { markdown: string; fileKey: string; children?: ReactNode }) {
  const [message, setMessage] = useState('')
  return <div className="a3-document-actions scene-material-actions">
    <DSButton variant="primary" onClick={async () => {
      try { await navigator.clipboard.writeText(markdown); setMessage('已复制场景资料') }
      catch { setMessage('复制失败，请下载规范后交给 AI。') }
    }}>复制给 AI</DSButton>
    <ScenarioDownloadButton markdown={markdown} fileKey={fileKey} label="下载规范" />
    {children}
    <span role="status">{message}</span>
  </div>
}

export function ScenarioMaterialDialog({ markdown, fileKey, title, scope }: { markdown:string; fileKey:string; title:string; scope:string }) {
  const [open, setOpen] = useState(false)
  return <>
    <DSButton variant="primary" onClick={() => setOpen(true)}>取用场景资料</DSButton>
    <DSDialog open={open} onOpenChange={setOpen} title="取用场景资料" description={title}>
      <div className="scene-material-content"><p>{scope}</p>
      <SceneMaterialActions markdown={markdown} fileKey={fileKey} />
      <details className="design-md-source-preview"><summary>查看资料原文</summary><pre><code>{markdown}</code></pre></details></div>
    </DSDialog>
  </>
}

interface ScenarioDocumentProps {
  markdown: string | undefined
  taskMarkdown?: string
  scope: string
  contextKey: string
  fileKey: string
  unavailableReason?: string
  hideDownload?: boolean
  title?: string
  copyLabel?: string
  headerDownload?: { includeTask: boolean; onChange: (value: boolean) => void }
}

export function ScenarioDocument({ markdown, taskMarkdown, scope, contextKey, fileKey, unavailableReason, headerDownload, hideDownload, title = '取用场景资料', copyLabel = '复制场景MD' }: ScenarioDocumentProps) {
  const [localTask, setLocalTask] = useState(false)
  useEffect(() => { setLocalTask(false) }, [contextKey])
  const includeTask = Boolean(taskMarkdown && (headerDownload?.includeTask ?? localTask))
  const text = includeTask ? taskMarkdown : markdown
  const exportKey = fileKey + (includeTask ? '-task' : '')
  return <section aria-label={title === '取用场景资料' ? '同版场景MD' : title}>
    {!headerDownload && <><h2>{title}</h2><p>{scope}。仅取当前场景及必要关联；文档不授权未批准 API，也不代表所有状态均可在演示切换。</p></>}
    {taskMarkdown && <DSCheckbox checked={includeTask} onChange={headerDownload?.onChange ?? setLocalTask} label="附列表创建编辑验证任务（含14条合成数据）"/>}
    {text ? <>
      {!headerDownload && !hideDownload && <ScenarioDownloadButton key={contextKey + exportKey} markdown={text} fileKey={exportKey}/>}
      <ComponentCodeBlock code={text} label="场景MD" contextKey={contextKey + '/' + includeTask}
        disclosure={{ summary: '阅读场景 MD', copyLabel }}/>
    </> : <p>{unavailableReason || '本版本未提供可用的场景MD'}；不会使用当前草稿补充旧版本。可读的捕获流程仍保留。</p>}
  </section>
}
