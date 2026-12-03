import {SkillDownload} from './SkillDownload'
import { useEffect, useRef, useState } from 'react'
import { DSButton, DSDialog, DSInput } from '../runtime'
import { api, ApiError } from '../services/workspace-api'
import { AppSelect } from './AppSelect'

type DraftGrant = { token: string; expiresAt: number }
type Operation = 'create' | 'revoke'
type ConnectionScope = 'resource-list' | 'scene-handoff'

export function ProjectDraftConnection({ projectId, projectName, ready, preferredScope = 'resource-list', onConnectionOpenChange, inline = false, isOpen, onBusyChange, triggerSize = 'sm' }: {
  projectId: string
  projectName: string
  ready: boolean
  preferredScope?: ConnectionScope
  onConnectionOpenChange?: (open: boolean) => void
  inline?: boolean
  isOpen?: boolean
  onBusyChange?: (busy: boolean) => void
  triggerSize?: 'sm' | 'md'
}) {
  const trigger = useRef<HTMLDivElement>(null)
  const [localOpen, setOpen] = useState(false)
  const open = inline ? Boolean(isOpen) : localOpen
  const panel = useRef<HTMLElement>(null)
  const wasOpen = useRef(false)
  const [scope, setScope] = useState<ConnectionScope>(preferredScope)
  const [grant, setGrant] = useState<DraftGrant | null>(null)
  const [busy, setBusy] = useState<Operation | null>(null)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [manualCopy, setManualCopy] = useState(false)
  const pending = useRef<AbortController | null>(null)
  const copyAttempt = useRef(0)

  useEffect(() => () => {
    pending.current?.abort()
    copyAttempt.current++
  }, [])

  useEffect(() => {
    if (!grant) return
    const timer = window.setTimeout(() => {
      copyAttempt.current++
      setGrant(null)
      setManualCopy(false)
      setFeedback('凭证已过期，可重新生成。')
    }, Math.max(0, grant.expiresAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [grant])

  const changeOpen = (next: boolean) => {
    onConnectionOpenChange?.(next)
    if (!next && !inline) {
      copyAttempt.current++
      setGrant(null)
      setManualCopy(false)
      setFeedback('')
      setError('')
    }
    setOpen(next)
  }

  useEffect(() => {
    onBusyChange?.(busy !== null)
  }, [busy, onBusyChange])
  useEffect(() => () => { onConnectionOpenChange?.(false); onBusyChange?.(false) }, [onConnectionOpenChange, onBusyChange])
  useEffect(() => {
    let frame: number | undefined
    if (inline && open) frame=requestAnimationFrame(()=>panel.current?.focus())
    if (!open) {
      if(!inline){setGrant(null); setFeedback(''); setError(''); setManualCopy(false)}
      if(wasOpen.current) frame=requestAnimationFrame(()=>trigger.current?.querySelector<HTMLButtonElement>(':scope > button')?.focus())
    }
    wasOpen.current=open
    return()=>{if(frame!==undefined)cancelAnimationFrame(frame)}
  }, [open, inline])

  const changeGrant = async (operation: Operation) => {
    if (!ready || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)])
    copyAttempt.current++
    setBusy(operation)
    setFeedback('')
    setError('')
    const path = `/projects/${encodeURIComponent(projectId)}/mcp-draft-access`
    try {
      if (operation === 'create') {
        const result = await api<DraftGrant>(path, { method: 'POST', body: scope === 'scene-handoff' ? { scope } : {}, signal })
        if (controller.signal.aborted) return
        if (typeof result?.token !== 'string' || !result.token || !Number.isFinite(result.expiresAt)
          || result.expiresAt <= Date.now() || result.expiresAt > Date.now() + 86_400_000) throw new Error()
        setGrant(result)
        setManualCopy(false)
        setFeedback('凭证已生成。')
      } else {
        const revokePath = scope === 'scene-handoff' ? path + '?scope=scene-handoff' : path
        const result = await api<{ revoked: boolean }>(revokePath, { method: 'DELETE', signal })
        if (controller.signal.aborted) return
        if (result?.revoked !== true) throw new Error()
        setGrant(null)
        setManualCopy(false)
        setFeedback(scope === 'scene-handoff' ? '已撤销此会话的项目场景连接。' : '已撤销此会话的草稿连接。')
      }
    } catch (err) {
      if (controller.signal.aborted) return
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setGrant(null)
        setManualCopy(false)
        setError(err.status === 401 ? '登录已失效，请重新登录。' : '当前账号没有此项目的读取权限。')
      } else {
        setError(operation === 'create' ? '暂时无法生成凭证，请重试。' : '暂时无法撤销连接，请重试。')
      }
    } finally {
      if (pending.current === controller) pending.current = null
      if (!controller.signal.aborted) setBusy(null)
    }
  }

  const copy = async () => {
    if (!grant || grant.expiresAt <= Date.now()) return
    const attempt = ++copyAttempt.current
    try {
      await navigator.clipboard.writeText(grant.token)
      if (attempt === copyAttempt.current) {
        setManualCopy(false)
        setFeedback('凭证已复制。')
      }
    } catch {
      if (attempt === copyAttempt.current) {
        setManualCopy(true)
        setFeedback('自动复制失败，请手动复制凭证。')
      }
    }
  }

  const actions=<>
    {inline && <DSButton type="button" variant="secondary" disabled={busy !== null} onClick={()=>changeOpen(false)}>← 返回场景资料</DSButton>}

        <DSButton type="button" disabled={!ready || busy !== null} onClick={() => void changeGrant('revoke')}>
          {busy === 'revoke' ? '正在撤销…' : '撤销连接'}
        </DSButton>
        {grant ? <DSButton type="button" variant="primary" disabled={!ready || busy !== null} onClick={() => void copy()}>复制凭证</DSButton>
          : <DSButton type="button" variant="primary" disabled={!ready || busy !== null} onClick={() => void changeGrant('create')}>
            {busy === 'create' ? '正在生成…' : '生成凭证'}
          </DSButton>}

  </>
  const content=(
      <div className="project-ai-access__details">
        <SkillDownload label="下载通用 Skill"/>
        <div>
          <p>连接范围</p>
          <AppSelect aria-label="连接范围" value={scope} disabled={busy !== null || Boolean(grant)}
            onChange={event => setScope(event.target.value === 'scene-handoff' ? 'scene-handoff' : 'resource-list')}>
            <option value="resource-list">已保存的资源列表</option>
            <option value="scene-handoff">项目场景资料</option>
          </AppSelect>
        </div>
        <p>凭证最长有效 30 分钟。重新生成会替换此会话中同一范围的凭证。退出登录会结束连接。</p>
        <dl className="project-ai-access__config">
          <div><dt><code>BDS_WORKSPACE_ORIGIN</code></dt><dd>{window.location.origin}</dd></div>
          <div><dt><code>BDS_DRAFT_ACCESS_TOKEN</code></dt><dd>将凭证填入本机 MCP 客户端的环境变量。</dd></div>
        </dl>
        {grant && <p>凭证有效至 <time dateTime={new Date(grant.expiresAt).toISOString()}>
          {new Date(grant.expiresAt).toLocaleString('zh-CN')}
        </time></p>}
        {ready && grant && manualCopy && <DSInput label="连接凭证" value={grant.token} readOnly />}
        {feedback && <p role="status">{feedback}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
  )
  return <div ref={trigger} className="project-ai-access" data-connection-open={inline && open || undefined}>
    <DSButton hidden={inline && open} size={triggerSize} type="button" disabled={!ready} onClick={() => changeOpen(true)}>连接 AI</DSButton>
    {inline ? open && <section ref={panel} className="project-ai-inline" tabIndex={-1}>{content}<footer>{actions}</footer></section> : <DSDialog title="草稿只读连接" open={open} onOpenChange={changeOpen} loading={busy !== null}
      description={`为本机 Codex 选择「${projectName}」的只读资料范围。`} footer={actions}>{content}</DSDialog>}
  </div>
}
