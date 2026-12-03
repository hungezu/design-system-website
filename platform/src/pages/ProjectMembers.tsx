import { AppTextButton } from '../components/AppTextButton'
import { AccessTableScroll } from '../components/AccessTableScroll'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { PageHeader } from '../components/PageHeader'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { DSDialog } from '../design-system/primitives/Overlays'
import { AppSelect } from '../components/AppSelect'
import { api, ApiError } from '../services/workspace-api'
import { useUnsavedChanges } from '../examples/useUnsavedChanges'
import { projectRoleLabels, professionLabels, type Invitation, type Member, type ProjectRole } from '../services/access-types'
import './Access.css'
import './ProjectMembers.members.css'

export function ShareAccessLink({ value, onDismiss, identity = value, expiresAt, details }: { value: string; onDismiss: () => void; identity?: string; expiresAt?: number; details?: ReactNode }) {
  const input = useRef<HTMLInputElement>(null)
  const alive = useRef(true), sequence = useRef(0)
  const episode = useMemo(() => ({ value, identity, expiresAt }), [value, identity, expiresAt])
  const currentEpisode = useRef(episode); currentEpisode.current = episode
  const [result, setResult] = useState<{ episode: typeof episode; phase: 'pending' | 'copied' | 'failed' } | null>(null)
  const [clockRevision, tick] = useState(0)
  const expired = expiresAt !== undefined && (!Number.isFinite(new Date(expiresAt).getTime()) || expiresAt <= Date.now())
  const phase = result?.episode === episode && !expired ? result.phase : null
  useEffect(() => { alive.current = true; sequence.current++; return () => { alive.current = false } }, [])
  useEffect(() => {
    if (expiresAt === undefined || !Number.isFinite(new Date(expiresAt).getTime()) || expiresAt <= Date.now()) return
    const timer = window.setTimeout(() => tick(value => value + 1), Math.min(expiresAt - Date.now(), 2_147_483_647))
    return () => window.clearTimeout(timer)
  }, [episode, expiresAt, clockRevision])
  const select = useCallback(() => { input.current?.focus(); input.current?.select() }, [])
  useEffect(() => { if (phase === 'failed') select() }, [phase, select])
  const copy = async () => {
    if (expired || phase === 'pending') return
    const ticket = episode, attempt = ++sequence.current
    const current = () => alive.current && currentEpisode.current === ticket && sequence.current === attempt && (ticket.expiresAt === undefined || ticket.expiresAt > Date.now())
    setResult({ episode: ticket, phase: 'pending' })
    try { await navigator.clipboard.writeText(value); if (current()) setResult({ episode: ticket, phase: 'copied' }) }
    catch { if (current()) setResult({ episode: ticket, phase: 'failed' }) }
  }
  return <section className="access-share" aria-label="分享链接">{details}{expired ? <p role="status">此链接已过期，请回到原操作核对记录。</p> : <><label>链接仅本次显示<input className="owned-field-surface" ref={input} readOnly value={value} onFocus={event => event.target.select()} /></label>{expiresAt !== undefined && <p>有效期至：<time dateTime={new Date(expiresAt).toISOString()}>{new Date(expiresAt).toLocaleString('zh-CN')}</time></p>}<p>请通过你认可的渠道发给对应成员。链接未自动发送。</p><div className="access-actions"><AppTextButton disabled={phase === 'pending'} onClick={() => void copy()}>{phase === 'copied' ? '已复制' : phase === 'pending' ? '正在复制…' : '复制链接'}</AppTextButton>{phase === 'failed' && <AppTextButton onClick={select}>再次选中完整链接</AppTextButton>}</div>{phase === 'failed' && <p role="alert">无法复制，已选中完整链接，请手动复制。选中不代表已写入系统剪贴板。</p>}</>}<AppTextButton onClick={onDismiss}>收起本次链接</AppTextButton><p className="access-help">收起只丢弃本次显示，不会撤销链接。</p></section>
}

interface RoleDraft { role: ProjectRole; basedOn: ProjectRole }
interface AuditRow { action: string; subject: string; createdAt: number; actor: string }
interface CreatedInvitation { id: string; token: string; expiresAt: number; email: string; role: ProjectRole; projectId: string }
const actionLabels: Record<string, string> = { 'invitation.create': '创建邀请', 'invitation.revoke': '撤销邀请', 'member.remove': '移除成员', 'member.viewer': '设为查看者', 'member.editor': '设为编辑者', 'member.project-admin': '设为项目管理员', 'theme.save': '保存主题', 'release.publish': '发布版本', 'account.invite': '接受邀请', 'project.create': '创建项目' }
const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
const messageOf = (error: unknown) => error instanceof Error ? error.message : '操作失败。'
const accessFailure = (error: unknown) => error instanceof ApiError && (error.status === 401 || error.status === 403)
const definiteRejection = (error: unknown) => error instanceof ApiError && [400, 401, 403, 404, 409, 422].includes(error.status)
function createdResponse(value: unknown): value is Pick<CreatedInvitation, 'id' | 'token' | 'expiresAt'> {
  if (!value || typeof value !== 'object') return false
  return 'id' in value && typeof value.id === 'string' && Boolean(value.id.trim()) && 'token' in value && typeof value.token === 'string' && Boolean(value.token.trim()) && 'expiresAt' in value && typeof value.expiresAt === 'number' && Number.isFinite(new Date(value.expiresAt).getTime()) && value.expiresAt > 0
}

function MemberRow({ member, self, draft, protectedAdmin, busy, blocked, onChange, onCancel, onSave, onRemove }: { member: Member; self: string; draft?: RoleDraft; protectedAdmin: boolean; busy: boolean; blocked: boolean; onChange: (member: Member, role: ProjectRole) => void; onCancel: (id: string) => void; onSave: (member: Member) => void; onRemove: (member: Member) => void }) {
  const role = draft?.role ?? member.role
  const changed = role !== member.role, conflict = Boolean(draft && draft.basedOn !== member.role)
  const protectedChange = protectedAdmin && role !== 'project-admin'
  return <tr data-member-id={member.id}><td><strong>{member.name}{member.id === self ? '（你）' : ''}</strong><small>{member.email}</small></td><td>{professionLabels[member.profession]}</td><td><AppSelect aria-label={`${member.name}的项目角色`} value={role} onChange={event => onChange(member, event.target.value as ProjectRole)} disabled={busy}>{Object.entries(projectRoleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AppSelect><small>已保存：{projectRoleLabels[member.role]}</small>{changed && <small className="member-role-draft">未保存：{projectRoleLabels[role]}</small>}{conflict && <small role="alert">服务器角色已变化，请取消旧草稿后重新核对。</small>}{protectedChange && <small>最后一位有效项目管理员不能降级。</small>}{member.platformRole === 'admin' && <small>同时拥有平台管理员权限</small>}</td><td>{member.status === 'active' ? '已启用' : '已停用'}</td><td><div className="access-actions"><AppTextButton disabled={blocked || !changed || conflict || protectedChange} onClick={() => onSave(member)}>保存角色</AppTextButton><AppTextButton disabled={busy || !draft} onClick={event => { onCancel(member.id); event.currentTarget.closest('tr')?.querySelector<HTMLButtonElement>('.app-select__trigger')?.focus() }}>取消修改</AppTextButton><AppTextButton disabled={blocked || protectedAdmin} onClick={() => onRemove(member)}>移除</AppTextButton></div>{protectedAdmin && <small>最后一位有效项目管理员受到保护。</small>}</td></tr>
}

export function ProjectMembers() {
  const { projectId = '' } = useParams(), { user } = useAccess(), { project } = useProject()
  return <MembersTask key={`${user.id}/${projectId}`} projectId={projectId} projectName={project.name} />
}

function MembersTask({ projectId, projectName }: { projectId: string; projectName: string }) {
  const location = useLocation()
  const access = useAccess(), accessRef = useRef(access); accessRef.current = access
  const [members, setMembers] = useState<Member[]>([]), [invitations, setInvitations] = useState<Invitation[]>([]), [audit, setAudit] = useState<AuditRow[]>([])
  const [drafts, setDrafts] = useState<Record<string, RoleDraft>>({})
  const [reading, setReading] = useState(true), [initialized, setInitialized] = useState(false), [busy, setBusy] = useState(false)
  const [error, setError] = useState(''), [readError, setReadError] = useState(''), [notice, setNotice] = useState(''), [denied, setDenied] = useState(false)
  const [email, setEmail] = useState(''), [role, setRole] = useState<ProjectRole>('viewer'), [baselineRole, setBaselineRole] = useState<ProjectRole>('viewer'), [emailTouched, setEmailTouched] = useState(false)
  const [uncertain, setUncertain] = useState<{ email: string; role: ProjectRole; reason: string } | null>(null)
  const [share, setShare] = useState<CreatedInvitation | null>(null), [query, setQuery] = useState('')
  const [removeTarget, setRemoveTarget] = useState<Member | null>(null)
  const shareRef = useRef(share); shareRef.current = share
  const alive = useRef(true), generation = useRef(0), readSequence = useRef(0), mutationLock = useRef(false), deniedRef = useRef(false)
  const emailInput = useRef<HTMLInputElement>(null)
  const base = `/projects/${encodeURIComponent(projectId)}`
  const eligible = access.projectReadState === 'ready' && access.visibleProjectIds.includes(projectId) && access.projectRole(projectId) === 'project-admin'
  const dirty = Object.keys(drafts).length > 0 || Boolean(email.trim()) || role !== baselineRole
  const shouldBlock = useCallback((target: URL) => {
    const logical = target.hash.startsWith('#/') ? new URL(target.hash.slice(1), target.origin) : target
    return logical.origin !== window.location.origin || logical.pathname !== location.pathname
  }, [location.pathname])
  useUnsavedChanges(dirty, shouldBlock)
  const replaceShare = useCallback((next: CreatedInvitation | null) => { shareRef.current = next; setShare(next) }, [])
  const rejectAccess = useCallback((cause: unknown) => { if (accessFailure(cause)) { deniedRef.current = true; setDenied(true); replaceShare(null) } }, [replaceShare])
  useEffect(() => {
    alive.current = true
    generation.current++; readSequence.current++
    const clearSensitive = () => { deniedRef.current = true; setDenied(true); replaceShare(null); setNotice(''); setError('权限已变化，已清除本次分享结果，请重新读取项目与权限。') }
    window.addEventListener('workspace-session-expired', clearSensitive)
    window.addEventListener('workspace-access-changed', clearSensitive)
    return () => { alive.current = false; window.removeEventListener('workspace-session-expired', clearSensitive); window.removeEventListener('workspace-access-changed', clearSensitive) }
  }, [replaceShare])
  useEffect(() => {
    if (access.projectReadState === 'ready' && !eligible) { deniedRef.current = true; setDenied(true); replaceShare(null) }
    if (access.projectReadState === 'error' && shareRef.current) setReadError('链接已生成，权限刷新失败，请先保存本次链接，不必重复生成。')
  }, [access.projectReadState, eligible, replaceShare])

  const load = useCallback(async () => {
    const ticket = generation.current, sequence = ++readSequence.current
    const current = () => alive.current && generation.current === ticket && readSequence.current === sequence
    setReading(true)
    try {
      const [nextMembers, nextInvites, nextAudit] = await Promise.all([api<Member[]>(`${base}/members`), api<Invitation[]>(`${base}/invitations`), api<AuditRow[]>(`${base}/audit`)])
      if (!current()) return
      setMembers(nextMembers); setInvitations(nextInvites); setAudit(nextAudit); setInitialized(true); setReadError('')
      setDrafts(previous => Object.fromEntries(Object.entries(previous).filter(([id, draft]) => { const saved = nextMembers.find(member => member.id === id); return saved && saved.role !== draft.role })))
      const result = shareRef.current, status = result ? nextInvites.find(item => item.id === result.id)?.status : undefined
      if (status && status !== 'pending') { replaceShare(null); setNotice(`本次邀请已${{ accepted: '接受', revoked: '撤销', expired: '过期' }[status]}，不再显示链接。`) }
      if (accessRef.current.projectReadState === 'ready' && accessRef.current.visibleProjectIds.includes(projectId) && accessRef.current.projectRole(projectId) === 'project-admin') { deniedRef.current = false; setDenied(false) }
    } catch (cause) { if (current()) { rejectAccess(cause); setReadError(messageOf(cause)) }; throw cause }
    finally { if (current()) setReading(false) }
  }, [base, projectId, rejectAccess, replaceShare])
  useEffect(() => { void load().catch(() => {}) }, [load])
  const canMutate = eligible && !denied && initialized && !reading && !readError && !busy
  const sync = async (successMessage: string, ticket: number, created = false) => {
    const results = await Promise.allSettled([accessRef.current.refresh(), load()])
    if (!alive.current || generation.current !== ticket) return
    if (deniedRef.current) { setNotice(''); return }
    const failed = results.find(result => result.status === 'rejected')
    if (failed || accessRef.current.projectReadState === 'error') setReadError(created ? '链接已生成，记录刷新失败，请先保存本次链接，不必重复生成。' : '操作已提交，记录刷新失败，请重新读取后核对保存值。')
    else setNotice(successMessage)
  }
  const perform = async (operation: () => Promise<unknown>, successMessage: string, invitationId?: string) => {
    if (!canMutate || mutationLock.current) return
    mutationLock.current = true; setBusy(true); setError(''); setNotice('')
    const ticket = generation.current
    try {
      await operation()
      if (!alive.current || generation.current !== ticket) return
      if (invitationId && shareRef.current?.id === invitationId) replaceShare(null)
      await sync(successMessage, ticket)
    } catch (cause) {
      if (alive.current && generation.current === ticket) { rejectAccess(cause); setError(messageOf(cause)); if (cause instanceof ApiError && [404, 409].includes(cause.status)) void load().catch(() => {}) }
    } finally { if (alive.current && generation.current === ticket) { mutationLock.current = false; setBusy(false) } }
  }
  const invite = async (event: FormEvent) => {
    event.preventDefault(); setEmailTouched(true)
    if (!validEmail(email)) { emailInput.current?.focus(); return }
    if (!canMutate || mutationLock.current) return
    mutationLock.current = true; setBusy(true); setError(''); setNotice(''); replaceShare(null)
    const submitted = { email: email.trim().toLowerCase(), role, projectId }, ticket = generation.current
    try {
      const result = await api<unknown>(`${base}/invitations`, { method: 'POST', body: { email: submitted.email, role: submitted.role } })
      if (!alive.current || generation.current !== ticket) return
      if (deniedRef.current || (accessRef.current.projectReadState === 'ready' && accessRef.current.projectRole(projectId) !== 'project-admin')) return
      if (!createdResponse(result)) { setUncertain({ ...submitted, reason: '创建响应缺少完整结果。' }); return }
      replaceShare({ ...submitted, ...result }); setUncertain(null); setEmail(''); setEmailTouched(false); setBaselineRole(submitted.role)
      setNotice('邀请链接已生成，请手动分享。成功生成后，同项目同邮箱此前待接受的邀请已失效。')
      await sync('邀请链接已生成，请手动分享。成功生成后，同项目同邮箱此前待接受的邀请已失效。', ticket, true)
    } catch (cause) {
      if (!alive.current || generation.current !== ticket) return
      rejectAccess(cause)
      if (definiteRejection(cause)) { setUncertain(null); setError(messageOf(cause)) }
      else setUncertain({ ...submitted, reason: messageOf(cause) })
    } finally { if (alive.current && generation.current === ticket) { mutationLock.current = false; setBusy(false) } }
  }
  const saveRole = (member: Member) => {
    const draft = drafts[member.id]
    if (!draft || draft.role === member.role || draft.basedOn !== member.role) return
    void perform(() => api(`${base}/members/${encodeURIComponent(member.id)}`, { method: 'PATCH', body: { role: draft.role } }), '成员角色已提交并重新读取。')
  }
  const remove = (member: Member) => { setRemoveTarget(member) }
  const confirmRemove = () => {
    if (!removeTarget) return
    const target = removeTarget
    setRemoveTarget(null)
    void perform(() => api(`${base}/members/${encodeURIComponent(target.id)}`, { method: 'DELETE' }), '成员移除已提交并重新读取。')
  }
  const activeAdmins = members.filter(member => member.role === 'project-admin' && member.status === 'active').length
  const visible = members.filter(member => `${member.name} ${member.email}`.toLowerCase().includes(query.toLowerCase()))
  const readRetry = () => { setError(''); void sync(uncertain ? '记录已重新读取；无法从记录恢复原始链接，请核对本次创建结果。' : '记录已重新读取。', generation.current, Boolean(shareRef.current)).catch(() => {}) }
  return <div className="page access-page members-task-page" data-members-unsaved={dirty || undefined}><PageHeader title="成员与权限" description={`${projectName} · 权限对本项目的所有版本生效，职业身份不决定访问范围。`} />
    <details className="workspace-member-permissions"><summary>权限说明（项目级）</summary><dl className="access-permissions"><div><dt>查看者</dt><dd>查阅规范、组件和版本，复制或下载资源。</dd></div><div><dt>编辑者</dt><dd>拥有查看权限，并可编辑、保存项目主题。</dd></div><div><dt>项目管理员</dt><dd>拥有编辑权限，并可发布版本、邀请成员和分配角色。</dd></div></dl><p className="access-help">平台管理员可管理所有项目。最后一位有效项目管理员不能被移除或降级；保护按完整项目成员计算，最终由服务端核验。</p></details>
    <section><h2>邀请成员</h2><p className="access-help">生成后由你手动分享，未自动发送邮件。邀请有效期为 7 天；成功生成同项目同邮箱的新邀请后，此前待接受邀请失效。已有项目成员请在下方成员列表调整角色。</p><form noValidate className="access-invite access-form" onSubmit={event => void invite(event)}><label><span>成员邮箱 <span className="access-required" aria-hidden="true">*</span></span><input className="owned-field-surface" ref={emailInput} type="email" required maxLength={254} placeholder="name@company.com" disabled={busy || !eligible || denied} aria-invalid={emailTouched && !validEmail(email)} aria-describedby={emailTouched && !validEmail(email) ? 'members-email-error' : undefined} value={email} onBlur={() => setEmailTouched(true)} onChange={event => setEmail(event.target.value)} />{emailTouched && !validEmail(email) && <small id="members-email-error" className="access-error">请输入有效的邮箱地址，例如 name@company.com。</small>}</label><label>项目角色<AppSelect aria-label="邀请成员的项目角色" value={role} onChange={event => setRole(event.target.value as ProjectRole)} disabled={busy || !eligible || denied}>{Object.entries(projectRoleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AppSelect></label><DSButton type="submit" variant="primary" loading={busy} disabled={!canMutate}>{uncertain ? '明确重新生成邀请链接' : '生成邀请链接'}</DSButton></form></section>
    {uncertain && <section className="member-invite-uncertain" aria-label="邀请结果待核对"><h2>结果尚未确认</h2><p role="alert">{uncertain.email} · {projectRoleLabels[uncertain.role]}：{uncertain.reason}</p><p>请核对邀请记录；重新生成会使此前待接受邀请失效。记录不包含原始 token，同邮箱旧记录不能证明本次创建成功。</p><DSButton disabled={reading || busy} onClick={readRetry}>核对邀请记录（只重读）</DSButton></section>}
    {error && <p role="alert" className="access-error">{error}</p>}{notice && <p role="status" className="access-notice">{notice}</p>}{readError && <div className="member-read-recovery"><p role="alert">{share ? '链接已生成，记录刷新失败，请先保存本次链接，不必重复生成。' : readError}</p><DSButton disabled={reading || busy} onClick={readRetry}>重新读取记录与权限</DSButton></div>}
    {share && !denied && <ShareAccessLink value={`${window.location.origin}/join#token=${encodeURIComponent(share.token)}`} identity={`${share.projectId}/${share.id}`} expiresAt={share.expiresAt} details={<><h2>本次邀请链接</h2><p>{share.email} · {projectName} · {projectRoleLabels[share.role]}</p></>} onDismiss={() => replaceShare(null)} />}
    <section><div className="access-section-head"><h2>项目成员</h2><label className="access-search">搜索成员<input className="owned-field-surface" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="姓名或邮箱" /></label></div>{Object.keys(drafts).length > 0 && <p className="access-help">{Object.keys(drafts).length} 位成员有未保存角色；筛选不会清除草稿。</p>}{reading && <p role="status">正在加载成员…</p>}{initialized && <AccessTableScroll><table className="access-table ds-grouped-table ds-static-table ds-managed-table"><thead><tr><th scope="col">成员</th><th scope="col">职业身份</th><th scope="col">项目角色</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead><tbody>{visible.map(member => <MemberRow key={member.id} member={member} self={access.user.id} draft={drafts[member.id]} protectedAdmin={member.role === 'project-admin' && member.status === 'active' && activeAdmins <= 1} busy={busy || !eligible || denied} blocked={!canMutate} onChange={(target, next) => setDrafts(previous => { const updated = { ...previous }; if (next === target.role) delete updated[target.id]; else updated[target.id] = { role: next, basedOn: target.role }; return updated })} onCancel={id => setDrafts(previous => { const next = { ...previous }; delete next[id]; return next })} onSave={saveRole} onRemove={remove} />)}</tbody></table>{!visible.length && <p className="access-empty">{members.length ? '没有匹配成员。' : '还没有项目成员，从上方邀请第一位项目管理员。'}</p>}</AccessTableScroll>}</section>
    <section><h2>邀请记录</h2><AccessTableScroll><table className="access-table ds-grouped-table ds-static-table ds-managed-table"><thead><tr><th scope="col">邮箱</th><th scope="col">角色</th><th scope="col">有效期至</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead><tbody>{invitations.map(item => <tr key={item.id}><td>{item.email}</td><td>{projectRoleLabels[item.role]}</td><td>{new Date(item.expiresAt).toLocaleString('zh-CN')}</td><td>{{ pending: '待接受', accepted: '已接受', revoked: '已撤销', expired: '已过期' }[item.status]}</td><td>{item.status === 'pending' && item.expiresAt > Date.now() && <AppTextButton disabled={!canMutate} onClick={() => void perform(() => api(`${base}/invitations/${encodeURIComponent(item.id)}`, { method: 'DELETE' }), '撤销请求已完成，请以最新邀请记录为准。', item.id)}>撤销邀请</AppTextButton>}</td></tr>)}</tbody></table>{!invitations.length && <p className="access-empty">暂无邀请记录。</p>}</AccessTableScroll></section>
    <details className="developer-details"><summary>最近操作记录</summary><ul className="access-audit">{audit.map((item, index) => <li key={`${item.createdAt}-${index}`}><strong>{item.actor || '成员'}</strong><span>{actionLabels[item.action] ?? item.action}</span><span>{new Date(item.createdAt).toLocaleString('zh-CN')}</span></li>)}</ul>{!audit.length && <p>暂无操作记录。</p>}</details>
    <DSDialog open={Boolean(removeTarget)} onOpenChange={open => { if (!open && !busy) setRemoveTarget(null) }} title="移除项目成员" description={removeTarget ? `确定将“${removeTarget.name}”（${removeTarget.email}）移出“${projectName}”吗？` : ''} role="alertdialog" dismissible={!busy} closeOnEscape={!busy} loading={busy} footer={<><DSButton variant="secondary" disabled={busy} onClick={() => setRemoveTarget(null)}>取消</DSButton><DSButton variant="primary" semantic="danger" loading={busy} onClick={confirmRemove}>确认移除</DSButton></>}>
      <p>移出后该成员将失去此项目的访问权限，但其平台账号和其他项目权限不受影响。</p>
    </DSDialog>
  </div>
}
