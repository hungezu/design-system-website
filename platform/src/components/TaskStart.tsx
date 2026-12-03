import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { DSDialog } from '../design-system/primitives/Overlays'
import { projectRoleLabels, type ProjectRole } from '../services/access-types'
import { isStaticDemo } from '../services/environment'
import { canEditTask, quickStartDestination, taskProjectDestination, type StartTask } from '../services/task-start'
import { useTaskScope } from '../services/use-task-scope'
import type { ProjectConfig } from '../types/design-system'

export function AccessReadNotice() {
  const { projectReadState, projectReadError, refresh } = useAccess()
  if (projectReadState === 'loading') return <div className="a1-notice" role="status" aria-busy="true">正在读取可访问项目与权限…</div>
  if (projectReadState === 'error') return <div className="a1-notice a1-notice--error"><h2>暂时无法读取项目与权限</h2><p role="alert">{projectReadError}</p><p>原任务与范围仍保留。重新读取成功前，不使用之前的项目权限继续操作。</p><DSButton onClick={event => {
    const trigger = event.currentTarget, page = trigger.closest<HTMLElement>('[data-a1-page]')
    void refresh().finally(() => requestAnimationFrame(() => {
      if (page?.isConnected && !trigger.isConnected && document.activeElement === document.body) page.querySelector<HTMLElement>('[data-a1-title]')?.focus()
    }))
  }}>重新读取项目与权限</DSButton></div>
  return null
}

export function TaskScopeSummary({ project, version, verifiedVersion = false, legacyUnfrozen = false }: { project: ProjectConfig; version: string; verifiedVersion?: boolean; legacyUnfrozen?: boolean }) {
  const { projectRole } = useAccess()
  const role = projectRole(project.id)
  const platform = { web: 'Web', mobile: '移动端', embedded: '嵌入式', spatial: '空间界面' }[project.platform]
  return <dl className="a1-scope"><div><dt>当前项目</dt><dd>{project.name}</dd></div><div><dt>平台</dt><dd>{platform}</dd></div><div><dt>项目角色</dt><dd>{role ? projectRoleLabels[role] : '待核对'}</dd></div><div><dt>查看版本</dt><dd>{version === 'draft' ? '当前草稿' : verifiedVersion ? `v${version} · ${legacyUnfrozen ? '历史资料（未冻结）' : '冻结版'}` : `请求 v${version} · 待核对`}</dd></div></dl>
}

export function DraftThemeAction({ project, version, label = '配置项目主题' }: { project: ProjectConfig; version: string; label?: string }) {
  const { visibleProjectIds, projectRole, projectReadState } = useAccess()
  const navigate = useNavigate(), location = useLocation()
  const role = projectRole(project.id)
  const context = `${location.key}:${location.pathname}${location.search}${location.hash}`
  const eligible = !isStaticDemo && (projectReadState ?? 'ready') === 'ready' && visibleProjectIds.includes(project.id) && canEditTask(role)
  const [confirmation, setConfirmation] = useState<{ id: string; version: string; context: string; role: ProjectRole } | null>(null)
  const [notice, setNotice] = useState('')
  const valid = eligible && confirmation?.id === project.id && confirmation.version === version && confirmation.context === context && confirmation.role === role
  useEffect(() => {
    if (confirmation && !valid) { setConfirmation(null); setNotice('项目、版本或权限已变化，请重新核对后继续。') }
  }, [confirmation, valid])
  const enter = () => {
    if (!eligible || !role) return
    if (version !== 'draft') { setNotice(''); setConfirmation({ id: project.id, version, context, role }) }
    else navigate(taskProjectDestination(project.id, 'foundations/theme', 'draft', new URLSearchParams(location.search).get('q')), { state: location.state })
  }
  const confirm = () => {
    // Recheck at activation as well as on render; a stale dialog cannot authorize a new scope.
    if (!confirmation || !valid || !visibleProjectIds.includes(confirmation.id) || !canEditTask(projectRole(confirmation.id))) { setConfirmation(null); return }
    setConfirmation(null)
    navigate(taskProjectDestination(project.id, 'foundations/theme', 'draft', new URLSearchParams(location.search).get('q')), { state: location.state })
  }
  return <><DSButton variant="primary" disabled={!eligible} onClick={enter}>{label}</DSButton>{notice && <p role="status">{notice}</p>}
    <DSDialog title="转到当前草稿后编辑？" open={!!confirmation && valid} onOpenChange={open => { if (!open) setConfirmation(null) }} footer={<><DSButton autoFocus onClick={() => setConfirmation(null)}>取消</DSButton><DSButton variant="primary" onClick={confirm}>转到当前草稿</DSButton></>}>
      <p>{project.name} · v{version} 是只读查看版本。当前草稿的值可能不同；转入编辑不会改写原版本内容。</p>
    </DSDialog></>
}

export function TaskProjectPicker({ task }: { task: StartTask }) {
  const { visibleProjects, projectRole, requestedProject, version, params } = useTaskScope()
  const [candidateId, setCandidateId] = useState<string | null>(null)
  const navigate = useNavigate()
  const candidate = visibleProjects.find(project => project.id === candidateId)
  const role = candidate ? projectRole(candidate.id) : undefined
  const chosenVersion = candidate?.id === requestedProject ? version : 'draft'
  const needsEdit = task === 'edit' && !isStaticDemo
  const allowed = !!candidate && !!role && (!needsEdit || canEditTask(role))
  const query = params.get('q')
  const destination = candidate ? task === 'assets' ? taskProjectDestination(candidate.id, 'components', chosenVersion, query) : quickStartDestination(candidate.id, chosenVersion, task, task === 'delivery' ? 'version' : undefined, query) : ''
  return <div className="a1-project-picker"><section aria-label="可访问项目" className="a1-project-list">{visibleProjects.map(project => {
    const actualRole = projectRole(project.id)
    return <article key={project.id} className="a1-project-option" data-selected={candidateId === project.id || undefined}><div className="a1-project-content"><h2>{project.name}<span className="a1-project-role">{project.platform === 'web' ? 'Web' : project.platform} · {actualRole ? projectRoleLabels[actualRole] : '权限待核对'}</span></h2><p>{project.description}</p><p className="a1-project-capability">{canEditTask(actualRole) && !isStaticDemo ? '可以查阅规范并编辑主题草稿。' : '可以查阅项目规范与资源；调整需联系项目管理员。'}</p></div><DSButton aria-label={`选择${project.name}`} aria-pressed={candidateId === project.id} onClick={() => setCandidateId(project.id)}>选择此项目</DSButton></article>
  })}</section><section className="a1-task-confirm" aria-label="确认任务"><h2>确认本次范围</h2>{candidate ? <><TaskScopeSummary project={candidate} version={chosenVersion} /><p>{candidate.id === requestedProject ? '保留此项目原查看版本。' : '更换项目后从当前草稿开始；冻结资料将在下一步选择实际版本。'}</p></> : <p>先选择项目，再按该项目实际角色继续。</p>}
    {needsEdit && candidate && role === 'viewer' && <p>此项目为只读权限，不能编辑主题。可改为查阅，或选择你有编辑权限的其他项目。</p>}
    {allowed && needsEdit && candidate && chosenVersion === 'draft' ? <DraftThemeAction project={candidate} version="draft" label="确认项目并继续" /> : <DSButton variant="primary" disabled={!allowed} onClick={() => { if (allowed) navigate(destination) }}>确认项目并继续</DSButton>}
    {candidate && role === 'viewer' && needsEdit && <Link className="secondary-action" to={taskProjectDestination(candidate.id, 'components', chosenVersion, query)}>改为查阅此项目</Link>}
    <p role="status" aria-live="polite">{candidate && role ? `已选择${candidate.name}，项目角色为${projectRoleLabels[role]}。` : '尚未选择项目。'}</p>
  </section></div>
}
