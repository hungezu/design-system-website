import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { DSButton, DSCheckbox, DSInput, DSSelect, DSTextArea } from '../runtime'
import { api } from '../services/workspace-api'
import type { DeliveryAcceptance as Acceptance, DeliveryAcceptanceStatus } from '../services/project-delivery'

const statusLabels: Record<DeliveryAcceptanceStatus, string> = { planned: '待接入', testing: '验证中', verified: '已验证', 'rollback-required': '需回退' }
const checkOptions = [
  { id: 'package-installed', label: '已安装并锁定匹配版本' },
  { id: 'core-flow', label: '真实业务主流程已通过' },
  { id: 'error-recovery', label: '加载、失败与恢复已通过' },
  { id: 'responsive-keyboard', label: '窄屏与键盘操作已通过' },
]

interface Props { projectId: string; version: string; canEdit: boolean; contextKey?: string; onDirtyChange?: (dirty: boolean) => void }
export function DeliveryAcceptance(props: Props) {
  return <AcceptanceSession key={`${props.contextKey ?? ''}/${props.projectId}/${props.version}/${props.canEdit}`} {...props} />
}
function AcceptanceSession({ projectId, version, canEdit, onDirtyChange }: Props) {
  const active = useRef(false), reads = useRef(0), locked = useRef(false), root = useRef<HTMLElement>(null)
  useEffect(() => { active.current = true; return () => { active.current = false } }, [])
  const [records, setRecords] = useState<Acceptance[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState('')
  const [open, setOpen] = useState(false), [saving, setSaving] = useState(false)
  const [applicationName, setApplicationName] = useState(''), [owner, setOwner] = useState(''), [status, setStatus] = useState<DeliveryAcceptanceStatus>('testing'), [checks, setChecks] = useState<string[]>([]), [notes, setNotes] = useState('')
  const dirty = open && Boolean(applicationName || owner || checks.length || notes || status !== 'testing')
  useEffect(() => { onDirtyChange?.(dirty); return () => onDirtyChange?.(false) }, [dirty, onDirtyChange])
  const savedTarget = useRef<{ id: string; origin: Element | null } | null>(null)
  const endpoint = `/projects/${encodeURIComponent(projectId)}/acceptances?version=${encodeURIComponent(version)}`
  const load = useCallback(() => {
    const ticket = ++reads.current
    const current = () => active.current && ticket === reads.current
    setLoading(true); setRecords([]); setError('')
    api<Acceptance[]>(endpoint).then(value => { if (current()) { setRecords(value); setError('') } })
      .catch(err => { if (current()) setError(err instanceof Error ? err.message : '验收记录读取失败。') })
      .finally(() => { if (current()) setLoading(false) })
  }, [endpoint])
  useEffect(load, [load])
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canEdit || locked.current || !applicationName.trim() || (status === 'verified' && checks.length !== checkOptions.length)) return
    locked.current = true; setSaving(true); setError('')
    try {
      const record = await api<Acceptance>(`/projects/${encodeURIComponent(projectId)}/acceptances`, { method: 'POST', body: { version, applicationName, owner, status, checks, notes } })
      if (!active.current) return
      savedTarget.current = { id: record.id, origin: document.activeElement }
      setOpen(false); setApplicationName(''); setOwner(''); setStatus('testing'); setChecks([]); setNotes(''); load()
    }
    catch (err) { if (active.current) setError(err instanceof Error ? err.message : '验收记录保存失败。') }
    finally { if (active.current) { locked.current = false; setSaving(false) } }
  }
  const cancel = () => { setOpen(false); setApplicationName(''); setOwner(''); setStatus('testing'); setChecks([]); setNotes(''); setError(''); root.current?.querySelector<HTMLElement>('#acceptance-open-form')?.focus({ preventScroll: true }) }
  const toggle = (id: string, selected: boolean) => setChecks(current => selected ? [...new Set([...current, id])] : current.filter(value => value !== id))
  useEffect(() => {
    const saved = savedTarget.current
    if (!saved || loading || error) return
    savedTarget.current = null
    if (document.activeElement !== document.body && document.activeElement !== saved.origin) return
    const target = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-acceptance-id]') ?? []).find(node => node.dataset.acceptanceId === saved.id)
    ;(target ?? root.current?.querySelector<HTMLElement>('#delivery-acceptance-title'))?.focus({ preventScroll: true })
  }, [records, loading, error])
  return <section ref={root} className="delivery-acceptance" aria-labelledby="delivery-acceptance-title">
    <header><div><h2 id="delivery-acceptance-title" tabIndex={-1}>人工业务登记</h2><p>业务系统与 v{version} 绑定；这是人工申报，不是自动安装或业务验证证明。</p></div>{canEdit && <DSButton id="acceptance-open-form" variant="secondary" disabled={saving} onClick={() => open ? cancel() : setOpen(true)}>{open ? '收起登记' : '登记验收'}</DSButton>}</header>
    {loading && <p role="status">正在读取验收记录…</p>}
    {!loading && !error && !records.length && <p className="muted-copy">暂无业务系统登记此版本。</p>}
    {!loading && error && <DSButton disabled={saving} onClick={load}>重新读取验收记录</DSButton>}
    {records.length > 0 && <div className="acceptance-list">{records.map(record => <article key={record.id} data-acceptance-id={record.id} tabIndex={-1}><div><strong>{record.applicationName}</strong><span>{statusLabels[record.status]}</span></div><p>{record.owner ? `负责人：${record.owner} · ` : ''}已完成 {record.checks.length}/{checkOptions.length} 项 · {new Date(record.updatedAt).toLocaleString('zh-CN')}</p>{record.notes && <small>{record.notes}</small>}</article>)}</div>}
    {open && <form className="acceptance-form example-form-column example-form-column--complex" onSubmit={event => void submit(event)}><DSInput disabled={saving} label="业务系统" value={applicationName} onChange={setApplicationName} required /><DSInput disabled={saving} label="负责人" value={owner} onChange={setOwner} /><DSSelect disabled={saving} label="验收状态" value={status} onChange={value => setStatus(value as DeliveryAcceptanceStatus)} options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}/><fieldset disabled={saving}><legend>验收项</legend>{checkOptions.map(item => <DSCheckbox key={item.id} label={item.label} checked={checks.includes(item.id)} onChange={selected => toggle(item.id, selected)} />)}</fieldset><DSTextArea disabled={saving} label="结果与问题" value={notes} onChange={setNotes} rows={3}/><div className="example-actions"><DSButton variant="secondary" disabled={saving} onClick={cancel}>取消</DSButton><DSButton type="submit" variant="primary" loading={saving} disabled={!applicationName.trim() || (status === 'verified' && checks.length !== checkOptions.length)}>保存验收记录</DSButton></div></form>}
    <p className="muted-copy">“窄屏与键盘操作”指消费业务系统的适配与操作，不限于本站桌面查阅。当前包状态不会自动改写人工记录。</p>
    {error && <p role="alert">{error}</p>}
  </section>
}
