import { FrontendDelivery } from '../components/FrontendDelivery'
import { DeliveryAcceptance } from '../components/DeliveryAcceptance'
import { WorkspaceTransfer, LegacyWorkspaceExport } from '../components/WorkspaceTransfer'
import { compareReleaseAssets, type ReleaseDifference } from '../services/release-diff'
import { loadReleaseAsset } from '../services/release-catalog'
import { AlertTriangle, ArrowRight, Check, History } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { canManage, useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { PageHeader } from '../components/PageHeader'
import { DesignMarkdownImportDialog } from '../components/DesignMarkdownImportDialog'
import { DSButton, DSDialog, DSInput } from '../runtime'
import { compareReleaseEntries, DRAFT_VERSION, isDraftVersion, nextPatchVersion } from '../services/release-catalog'
import { api } from '../services/workspace-api'
import type { ProjectDeliveryPreflight } from '../services/project-delivery'
import { focusDocumentTarget, readDocumentAnchor } from '../services/component-document-navigation'
import './Releases.css'
import { useUnsavedChanges } from '../examples/useUnsavedChanges'

export function Releases() {
  const { project } = useProject(), { user } = useAccess()
  const [params] = useSearchParams()
  const version = params.get('version') ?? DRAFT_VERSION
  const actor = `${user.id}/${user.role}/${user.platformRole}`
  const [notice, setNotice] = useState<{ actor: string; projectId: string; version: string; text: string } | null>(null)
  return <ReleaseTasks key={`${actor}/${project.id}/${version}`} feedback={notice?.actor === actor && notice.projectId === project.id && notice.version === version ? notice.text : ''} onFeedback={(text, targetVersion) => setNotice({ actor, projectId: project.id, version: targetVersion, text })} />
}

function ReleaseTasks({ feedback, onFeedback }: { feedback: string; onFeedback: (text: string, version: string) => void }) {
  const { project, projectTheme, releases, release, releaseLoading, releaseError, setReleaseVersion, publishDraft, reloadProjectTheme } = useProject()
  const { user, session } = useAccess()
  const firstFont=projectTheme.fontFamily.replaceAll('"','').split(',')[0].trim()
  const fontLabel=['PingFang SC','Microsoft YaHei','-apple-system','system-ui'].includes(firstFont)?'系统字体':firstFont
  const [params] = useSearchParams()
  const location = useLocation(), navigate = useNavigate()
  const page = useRef<HTMLDivElement>(null), active = useRef(false), sequence = useRef(0), locked = useRef(false), skipAnchorFocus = useRef(false)
  const compareSource = useRef<{ key: string; element: HTMLButtonElement } | null>(null)
  const compareReturn = useRef<typeof compareSource.current | undefined>(undefined)
  const compareTriggerKey = (item: { projectId: string; version: string }) => JSON.stringify([project.id, item.projectId, item.version])
  useEffect(() => { active.current = true; return () => { active.current = false } }, [])
  const setParams = (next: URLSearchParams) => navigate({ pathname: location.pathname, search: next.size ? `?${next}` : '', hash: location.hash }, { state: location.state })
  const mayLeave = () => page.current?.dataset.releaseUnsaved !== 'true' || window.confirm('当前版本任务尚有未提交内容，确定放弃并切换吗？')
  const [publishOpen, setPublishOpen] = useState(false)
  const [publishVersion, setPublishVersion] = useState('')
  const [publishNote, setPublishNote] = useState('')
  const [publishError, setPublishError] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [preflight, setPreflight] = useState<ProjectDeliveryPreflight | null>(null)
  const [preflightLoading, setPreflightLoading] = useState(false)
  const [preflightError, setPreflightError] = useState('')
  const requestedVersion = params.get('version')
  const viewingDraft = !requestedVersion || isDraftVersion(requestedVersion)
  const [acceptanceDirty, setAcceptanceDirty] = useState(false), [workspaceDirty, setWorkspaceDirty] = useState(false)
  const publishDirty = Boolean(publishNote || (publishVersion && publishVersion !== nextPatchVersion(releases)))
  const dirty = acceptanceDirty || workspaceDirty || publishDirty
  const shouldBlock = useCallback((target: URL) => {
    const logical = target.hash.startsWith('#/') ? new URL(target.hash.slice(1), target.origin) : target
    return logical.origin !== window.location.origin || logical.pathname !== location.pathname || (logical.searchParams.get('version') ?? DRAFT_VERSION) !== (requestedVersion ?? DRAFT_VERSION)
  }, [location.pathname, requestedVersion])
  const releaseGuard = useUnsavedChanges(dirty, shouldBlock)
  const committedNavigation = () => { releaseGuard(); page.current?.removeAttribute('data-release-unsaved') }
  const setFeedback = (text: string, version = requestedVersion ?? DRAFT_VERSION) => onFeedback(text, version)
  const chooseVersion = (version: string, committed = false) => {
    if (version !== (requestedVersion ?? DRAFT_VERSION) && !committed && !mayLeave()) return
    if (committed && version !== (requestedVersion ?? DRAFT_VERSION)) committedNavigation()
    if (version !== DRAFT_VERSION) setReleaseVersion(version)
    const next = new URLSearchParams(params)
    next.set('version', version)
    next.delete('compare')
    setParams(next)
  }
  const compareVersion = params.get('compare') ?? ''
  const previous = useMemo(() => releases.find((item) => item.version === compareVersion), [compareVersion, releases])
  const comparing=!viewingDraft&&previous&&release&&release.version===requestedVersion&&previous.version!==release.version&&previous.migrationStatus!=='legacy-unfrozen'&&release.migrationStatus!=='legacy-unfrozen'
  const differences = comparing ? compareReleaseEntries(previous, release) : null
  const compareKey=comparing?`${previous.projectId}/${previous.version}/${release.version}`:''
  const [readAttempt, setReadAttempt] = useState(0)
  const compareEpisode = useMemo(() => ({ compareKey, previous, release, readAttempt }), [compareKey, previous, release, readAttempt])
  const [diffResult,setDiffResult]=useState<{episode:typeof compareEpisode;data?:ReleaseDifference;error?:string}|null>(null)
  const assetDiff=diffResult?.episode===compareEpisode?diffResult.data??null:null
  const assetDiffError=diffResult?.episode===compareEpisode?diffResult.error??'':''
  useEffect(()=>{if(!comparing||!previous||!release)return;let active=true;compareReleaseAssets(previous,release).then(data=>{if(active)setDiffResult({episode:compareEpisode,data})}).catch(error=>{if(active)setDiffResult({episode:compareEpisode,error:String(error)})});return()=>{active=false}},[previous,release,comparing,compareEpisode])
  const snapshotKey=release&&!viewingDraft&&release.version===requestedVersion?`${release.projectId}/${release.version}`:''
  const snapshotEpisode = useMemo(() => ({ snapshotKey, release, readAttempt }), [snapshotKey, release, readAttempt])
  const [snapshotResult,setSnapshotResult]=useState<{episode:typeof snapshotEpisode;data?:Record<string,unknown>;error?:string}|null>(null)
  const snapshotInfo=snapshotResult?.episode===snapshotEpisode?snapshotResult.data:null
  const snapshotError=snapshotResult?.episode===snapshotEpisode?snapshotResult.error:null
  useEffect(()=>{if(!release||viewingDraft||release.version!==requestedVersion)return;let active=true;loadReleaseAsset<Record<string,unknown>>(release,'manifest.json').then(data=>{if(active)setSnapshotResult({episode:snapshotEpisode,data})}).catch(error=>{if(active)setSnapshotResult({episode:snapshotEpisode,error:String(error)})});return()=>{active=false}},[release,viewingDraft,snapshotEpisode,requestedVersion])
  useLayoutEffect(() => {
    if (compareVersion || compareReturn.current === undefined || !page.current) return
    const source = compareReturn.current, scope = page.current
    compareReturn.current = undefined
    const available = (element: HTMLElement | null | undefined): element is HTMLElement => {
      if (!element?.isConnected || !scope.contains(element) || element.matches(':disabled,[aria-disabled="true"]')) return false
      for (let node: HTMLElement | null = element; node; node = node.parentElement) {
        const style = getComputedStyle(node)
        if (node.matches('[hidden],[inert],[aria-hidden="true"]') || style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false
      }
      return true
    }
    const matchesSource = (element: HTMLElement) => element.dataset.releaseCompareKey === source?.key && available(element)
    const original = source && matchesSource(source.element) ? source.element : null
    const equivalent = source ? Array.from(scope.querySelectorAll<HTMLElement>('[data-release-compare-key]')).find(matchesSource) : null
    const target = original ?? equivalent ?? [scope.querySelector<HTMLElement>('#release-compare-task'), scope.querySelector<HTMLElement>('#release-compare-title')].find(available)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest' })
  }, [compareVersion, location.key])
  useEffect(() => {
    if (releaseLoading) return
    if (skipAnchorFocus.current) { skipAnchorFocus.current = false; return }
    const origin = document.activeElement
    const frame = requestAnimationFrame(() => {
      if (!active.current) return
      if (document.activeElement !== origin && document.activeElement !== document.body) return
      const id = feedback ? 'release-current-version' : readDocumentAnchor(location.hash) ?? (compareVersion ? 'release-compare-title' : null)
      const target = id ? document.getElementById(id) : null
      if (target && page.current?.contains(target)) focusDocumentTarget(target)
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash, location.key, compareVersion, releaseLoading, feedback])
  const closeCompare = () => {
    skipAnchorFocus.current = true
    compareReturn.current = compareSource.current
    compareSource.current = null
    const next = new URLSearchParams(params); next.delete('compare'); setParams(next)
  }
  const differenceRows = differences ? [
    { label: '修改', active: differences.versionChanged, detail: `版本从 v${previous?.version} 切换到 v${release?.version}` },
    { label: '迁移影响', active: differences.migrationChanged, detail: '版本治理状态发生变化，消费前需要核对迁移说明。' },
    { label: '处理建议', active: differences.checksumChanged, detail: '发布内容校验值不同，建议重新执行消费侧回归。' },
    { label: '新增', active: false, detail: '发布索引未提供逐资产新增清单。' },
    { label: '废弃', active: false, detail: '发布索引未提供逐资产废弃清单。' },
  ] : []

  const runPreflight = () => {
    const ticket = ++sequence.current
    const current = () => active.current && ticket === sequence.current
    setPreflight(null); setPreflightError(''); setPreflightLoading(true)
    api<ProjectDeliveryPreflight>(`/projects/${encodeURIComponent(project.id)}/deliveries/preflight`).then(value => { if (current()) setPreflight(value) })
      .catch(error => { if (current()) setPreflightError(error instanceof Error ? error.message : '交付预检读取失败。') })
      .finally(() => { if (current()) setPreflightLoading(false) })
  }
  const openPublish = () => {
    if (!canManage(user.role)) return
    if (!publishVersion) setPublishVersion(nextPatchVersion(releases))
    setPublishError('')
    setPublishOpen(true)
    runPreflight()
  }
  const confirmPublish = async () => {
    if (locked.current || !canManage(user.role) || preflight?.status !== 'ready' || preflightLoading || preflightError || !preflight.snapshotReady) return
    locked.current = true
    const ticket = ++sequence.current
    const current = () => active.current && ticket === sequence.current
    setPublishing(true)
    setPublishError('')
    try {
      const entry = await publishDraft({ version: publishVersion, note: publishNote, requireDeliverable: true })
      if (!current()) return
      const next = new URLSearchParams(params)
      next.set('version', entry.version)
      next.delete('compare')
      committedNavigation()
      setParams(next)
      setFeedback(`v${entry.version} 规范已冻结，已提交组件包生成。`, entry.version)
      setPublishOpen(false)
    } catch (error) {
      if (current()) setPublishError(error instanceof Error ? error.message : '发布失败，请稍后重试。')
    } finally {
      if (current()) { locked.current = false; setPublishing(false) }
    }
  }

  const imported = async (count: number, referenceSaved = false) => {
    if (!active.current) return
    const ticket = ++sequence.current
    let failed = false
    if (count > 0) try { await reloadProjectTheme?.() } catch { failed = true }
    if (!active.current || ticket !== sequence.current) return
    chooseVersion(DRAFT_VERSION, true)
    const feedback = referenceSaved
      ? count ? `已保存设计参考稿，并更新 ${count} 项设计设置。` : '已保存设计参考稿。'
      : `已将 AI 修改稿的 ${count} 项参数写入当前草稿。请在“主题与风格”中确认后发布新版本。`
    const reloadFailure = referenceSaved ? `${feedback} 页面未能重新读取草稿，请刷新后确认。`
      : `已写入 ${count} 项参数，但页面未能重新读取草稿；请刷新后确认。`
    setFeedback(failed ? reloadFailure : feedback, DRAFT_VERSION)
  }
  return <div ref={page} className="page releases-page" data-release-unsaved={dirty || undefined}>
    <PageHeader title={viewingDraft ? "发布项目版本" : "版本与交付"} description={viewingDraft ? "发布使用已保存草稿；主题与外框需要分别保存。" : "取用所选正式版本的规范、组件包与接入资料。"} />
    <nav className="release-task-nav" aria-label="版本任务"><Link to={{ pathname: location.pathname, search: location.search, hash: '#release-delivery' }} state={location.state}>{viewingDraft?'发布预检':'本版资料'}</Link><Link id="release-compare-task" to={{ pathname: location.pathname, search: location.search, hash: '#release-compare-title' }} state={location.state}>版本记录与比较</Link>{!viewingDraft && <Link to={{ pathname: location.pathname, search: location.search, hash: '#delivery-acceptance-title' }} state={location.state}>人工业务登记</Link>}</nav>
    {releaseLoading && <p role="status">正在读取版本记录…</p>}
    {releaseError && <p role="alert">版本记录读取失败：{releaseError}</p>}
    {viewingDraft ? <section id="release-delivery" className="workspace-release-draft">
      <div><h2>发布已保存草稿</h2><p>主题、外框和批准资源将冻结为新版本；组件包另有生成状态。</p><p className="muted-copy" title={projectTheme.fontFamily}>主题：{fontLabel} · 品牌主色 {projectTheme.brandPrimary}</p>{!canManage(user.role) && <p>发布与组件包生成由项目管理员处理。</p>}</div>
      <div className="workspace-actions">{canManage(user.role) && <DSButton variant="primary" onClick={openPublish}>发布正式版本</DSButton>}<Link className="secondary-action" to={'/projects/'+encodeURIComponent(project.id)+'/foundations/theme?version=draft'} state={location.state}>{user.role==='viewer'?'查看草稿':'继续配置'}</Link><Link to={'/projects/'+encodeURIComponent(project.id)+'/audit?version=draft'} state={location.state}>设计检查（可选）</Link></div>
    </section> : <section id="release-delivery"><FrontendDelivery contextKey={user.id} projectId={project.id} version={requestedVersion} release={release?.version === requestedVersion ? release : null} canGenerate={canManage(user.role)} /></section>}
    <details className="workspace-disclosure" open={Boolean(compareVersion || location.hash==='#release-compare-title' || location.hash==='#release-history') || undefined}><summary id="release-history">版本记录与比较</summary><section className="release-list" aria-label="历史版本"><h2>历史版本目录</h2>
      {releases.map((item) => {
      const current = !viewingDraft && item.version === requestedVersion
      const legacy = item.migrationStatus === 'legacy-unfrozen'
      return <article key={item.dir} className={current ? 'release-item release-item--current' : 'release-item'}><div><strong>v{item.version}</strong><span>{current ? '当前版本' : '历史版本'}</span></div><p>{item.label}</p>{legacy ? <span className="release-risk"><AlertTriangle size={14} />旧版未冻结</span> : <span className="release-kind">{item.deliveryRequested ? '自动生成组件包' : item.deliveryKind === 'executable-ready' ? '发布时可交付' : item.deliveryKind === 'specification' ? '规范数据快照' : '交付状态待检查'}</span>}<div className="release-actions"><DSButton size="sm" variant="secondary" disabled={current} onClick={() => chooseVersion(item.version)}>{current ? '正在使用' : '切换版本'}</DSButton><DSButton size="sm" variant="tertiary" disabled={current||viewingDraft||legacy} data-release-compare-key={compareTriggerKey(item)} onClick={event => { compareSource.current = { key: compareTriggerKey(item), element: event.currentTarget }; const next = new URLSearchParams(params); next.set('compare', item.version); setParams(next) }}>选择对比</DSButton></div>{canManage(user.role) && <details><summary>管理信息</summary><code>{item.releaseId ?? item.dir}</code><span>{item.source === 'server' ? '工作区正式版' : item.source === 'local' ? '本地正式版' : item.migrationStatus === 'frozen' ? '已冻结' : item.migrationStatus === 'migrated' ? '已迁移' : '旧版未冻结'}</span></details>}</article>
    })}</section>
    {feedback && <p className="release-feedback" role="status">{feedback}{feedback.startsWith('已将 AI 修改稿') && <> <Link to={`/projects/${project.id}/foundations/theme?version=draft`}>打开主题与风格</Link></>}</p>}
    <section className="release-compare-task" aria-labelledby="release-compare-title"><h2 id="release-compare-title" tabIndex={-1}>版本比较</h2><p>在历史目录选择另一个已冻结版本。原始资产条目数包含格式与元数据，不等同于业务变化数量。</p>
    {comparing && <section className="release-compare"><header><History size={18} /><div><h2>版本对比</h2><p>v{previous.version}<ArrowRight size={14} />v{release.version}</p></div><DSButton variant="secondary" onClick={closeCompare}>关闭比较</DSButton></header><div>{differenceRows.filter((row) => row.active).length ? differenceRows.filter((row) => row.active).map((row) => <article key={row.label}><strong>{row.label}</strong><span>{row.detail}</span></article>) : <div className="release-no-change"><Check size={16} />未发现索引级差异</div>}</div>{assetDiffError&&<p role="alert">{assetDiffError}</p>}{!assetDiff&&!assetDiffError&&<p role="status">正在读取实际资产差异…</p>}{assetDiff&&<><h3>实际资产差异（{assetDiff.changes.length}）</h3>{assetDiff.changes.length>0&&<div className="release-diff-summary" aria-label="差异摘要"><span>新增 {assetDiff.changes.filter(row=>row.kind==='added').length}</span><span>修改 {assetDiff.changes.filter(row=>row.kind==='changed').length}</span><span>移除 {assetDiff.changes.filter(row=>row.kind==='removed').length}</span>{assetDiff.changes.some(row=>row.asset==='components.json'&&row.kind!=='added')&&<strong>包含组件契约变化，升级前需回归</strong>}</div>}{assetDiff.changes.length?<div className="release-diff-table"><table><thead><tr><th>资产</th><th>条目</th><th>变化</th><th>之前</th><th>之后</th></tr></thead><tbody>{assetDiff.changes.map(row=><tr key={row.asset+row.id}><td>{row.asset}</td><td>{row.id}</td><td>{row.kind === 'added' ? '新增' : row.kind === 'removed' ? '移除' : '修改'}</td><td><code>{JSON.stringify(row.before)??'—'}</code></td><td><code>{JSON.stringify(row.after)??'—'}</code></td></tr>)}</tbody></table></div>:<p>已读取的资产未发现差异。</p>}{assetDiff.unavailable.map(item=><p key={item.asset} role="status">未能比较 {item.asset}：{item.reason}</p>)}</>}</section>}
    {compareVersion&&viewingDraft&&<p role="status">草稿不参与冻结版本对比，请先选择一个冻结版本。</p>}
    {compareVersion&&!previous&&<p role="alert">对比版本不可用：{compareVersion}</p>}
    {compareVersion && previous && !viewingDraft && release && (previous.version === release.version || previous.migrationStatus === 'legacy-unfrozen' || release.migrationStatus === 'legacy-unfrozen') && <p role="alert">所选记录不可比较，请选择同项目的两个不同冻结版本。</p>}
    </section>
    </details>
    {snapshotError&&<p role="alert">快照说明读取失败：{snapshotError}</p>}
    {(snapshotError || assetDiffError) && <DSButton onClick={() => setReadAttempt(value => value + 1)}>重新读取版本资料</DSButton>}
    {snapshotInfo&&<details className="developer-details"><summary>当前快照内容与兼容范围</summary><pre>{JSON.stringify(snapshotInfo.snapshotCoverage??{schema:snapshotInfo.schemaVersion,notice:'历史快照缺少完整覆盖说明；以实际文件读取结果为准。'},null,2)}</pre></details>}
    {!viewingDraft && release?.version === requestedVersion && <details className="workspace-disclosure" open={location.hash==='#delivery-acceptance-title' || undefined}><summary>业务接入登记（人工）</summary><DeliveryAcceptance contextKey={user.id} projectId={project.id} version={release.version} canEdit={user.role !== 'viewer'} onDirtyChange={setAcceptanceDirty} /></details>}
    <details className="workspace-disclosure release-draft-tools" open={location.hash==='#release-draft-tools' || undefined} id="release-draft-tools"><summary>导入与参考（当前草稿）</summary><p>导入只写当前草稿，独立于发布。</p><div className="release-actions"><DesignMarkdownImportDialog project={project} theme={projectTheme} canEdit={user.role !== 'viewer'} onApplied={imported} />{!viewingDraft && <DSButton variant="secondary" onClick={() => chooseVersion(DRAFT_VERSION)}>切换到草稿</DSButton>}</div></details>
    <details id="workspace-transfer" className="release-workspace-tools workspace-disclosure" open={location.hash==='#workspace-transfer' || undefined}><summary>跨项目工作区工具</summary><WorkspaceTransfer contextKey={`${user.id}/${user.role}`} visibleProjects={session?.projects ?? []} onDirtyChange={setWorkspaceDirty} onRestored={projectId => { if (!active.current) return; committedNavigation(); window.location.assign(`/projects/${encodeURIComponent(projectId)}/releases?version=draft`) }}/></details>{user.platformRole === 'admin' && <details className="developer-details"><summary>旧版浏览器数据备份</summary><LegacyWorkspaceExport/></details>}
    <DSDialog
      open={publishOpen}
      onOpenChange={open => { if (!publishing) { if (!open) sequence.current++; setPublishOpen(open) } }}
      title="发布正式版本"
      description="系统会检查当前草稿和组件运行时，冻结规范并自动生成该版本的组件包。"
      dismissible={!publishing}
      closeOnEscape={!publishing}
      footer={<><DSButton variant="secondary" disabled={publishing} onClick={() => { sequence.current++; setPublishOpen(false) }}>取消</DSButton><DSButton variant="primary" loading={publishing || preflightLoading} disabled={preflightLoading || preflight?.status !== 'ready' || Boolean(preflightError) || !preflight.snapshotReady} onClick={confirmPublish}>发布正式版本</DSButton></>}
    >
      <div className="release-publish-form">
        {(acceptanceDirty || workspaceDirty) && <p role="status">发布成功会切换版本，放弃本页其他未提交内容；发布失败时仍保留输入。</p>}
        <DSInput label="版本号" disabled={publishing} value={publishVersion} onChange={setPublishVersion} placeholder="例如 1.5.6" invalid={Boolean(publishError)} errorMessage={publishError} />
        <DSInput label="版本说明" disabled={publishing} value={publishNote} onChange={setPublishNote} placeholder="例如更新项目主题" />
        <div className={`release-preflight release-preflight--${preflight?.status ?? 'loading'}`} role="status"><strong>交付预检</strong><p>{preflightLoading || publishing ? '正在检查草稿与运行时…' : preflight?.message ?? '尚未完成预检。'}</p></div>
        {preflightError && <div><p role="alert">预检读取失败：{preflightError}。发布条件尚未确认。</p><DSButton onClick={runPreflight}>重新读取发布预检</DSButton></div>}
        {preflight && <DSButton disabled={publishing || preflightLoading} onClick={runPreflight}>重新读取发布预检</DSButton>}
        {preflight?.status === 'ready' && <p className="muted-copy">冻结后自动生成组件包。生成失败时，可在该版本重试。</p>}
      </div>
    </DSDialog>
  </div>
}
