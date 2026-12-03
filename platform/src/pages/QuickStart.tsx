import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AccessReadNotice, DraftThemeAction, TaskProjectPicker, TaskScopeSummary } from '../components/TaskStart'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { isStaticDemo } from '../services/environment'
import { canEditTask, quickStartDestination, startTask, taskLabels, taskProjectDestination, taskVersionLabel } from '../services/task-start'
import { useTaskReleases, useTaskScope } from '../services/use-task-scope'
import './ExperienceA1.css'

function Step({ number, title, children, actions }: { number: number; title: string; children: ReactNode; actions?: ReactNode }) {
  return <li className="a1-step"><span className="a1-step-number" aria-hidden="true">{number}</span><div><h2>{title}</h2><div>{children}</div>{actions && <div className="a1-actions a1-actions--inline">{actions}</div>}</div></li>
}
export function QuickStart() {
  const { project, role, params, requestedProject, version, readState, visibleProjects, visibleProjectIds } = useTaskScope()
  const task = startTask(params.get('task')), choose = params.get('choose'), query = params.get('q')
  const catalog = useTaskReleases(project)
  const navigate = useNavigate()
  const location = useLocation()
  const start = (nextChoose?: 'project' | 'version') => quickStartDestination(project?.id ?? requestedProject, version, task, nextChoose, query)
  const to = (section: string) => project ? taskProjectDestination(project.id, section, version, query) : '/projects'
  const invalid = version !== 'draft' && !catalog.loading && !catalog.error && !catalog.entries.some(entry => entry.version === version)
  const picking = !requestedProject || choose === 'project'
  const title = readState === 'ready' && requestedProject && !project && !picking ? '原项目已不可访问' : picking ? `选择项目，继续${taskLabels[task]}` : choose === 'version' ? '选择查看版本' : '快速开始'
  useEffect(() => {
    const frame = requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-a1-title]')?.focus())
    return () => cancelAnimationFrame(frame)
  }, [requestedProject, choose, task])
  const header = <header className="a1-page-head"><div><p className="a1-eyebrow">任务起步 / {taskLabels[task]}</p><h1 tabIndex={-1} data-a1-title>{title}</h1><p>按真实项目范围与实际权限选择可完成的下一步。</p></div><Link className="secondary-action" to={quickStartDestination(project?.id ?? requestedProject, version, 'start', undefined, query).replace('/quick-start', '/')}>返回首页</Link></header>
  const returnState = { a1ReturnTo: requestedProject && !visibleProjectIds.includes(requestedProject) ? quickStartDestination(null, 'draft', task, 'project', query) : `${location.pathname}${location.search}` }
  const publicQuery = query ? `?q=${encodeURIComponent(query)}` : ''
  const publicLinks = <div className="a1-actions a1-actions--inline"><Link className="secondary-action" to={`/components${publicQuery}`} state={returnState}>浏览公共组件</Link><Link to={`/templates${publicQuery}`} state={returnState}>浏览场景方案</Link></div>
  if (readState !== 'ready') return <div className="page a1-page a1-quick-start" data-a1-page>{header}<AccessReadNotice />{publicLinks}</div>
  if (requestedProject && !project && !picking) return <div className="page a1-page a1-quick-start" data-a1-page>{header}<div className="a1-notice"><p>原项目可能已移除或成员权限已变化，未切换到其他项目或草稿。</p><Link className="primary-action" to={quickStartDestination(null, 'draft', task, 'project', query)}>重新选择可访问项目</Link></div>{publicLinks}</div>
  if (!visibleProjects.length) return <div className="page a1-page a1-quick-start" data-a1-page>{header}<section className="a1-empty"><h2>当前没有可访问项目</h2><p>浏览公共资源无需先创建项目。需要项目资料时，请联系平台管理员创建项目，或联系项目管理员邀请你加入。</p>{publicLinks}</section></div>
  if (picking) return <div className="page a1-page a1-quick-start" data-a1-page>{header}{isStaticDemo && <p className="a1-notice">当前为静态演示，项目任务均为只读查阅。</p>}<TaskProjectPicker key={`${requestedProject}:${task}`} task={task} /></div>
  if (!project || !role) return <div className="page a1-page a1-quick-start" data-a1-page>{header}<p role="alert">项目权限尚未确认，请重新读取后继续。</p><AccessReadNotice />{publicLinks}</div>
  const scopeHeader = <><TaskScopeSummary project={project} version={version} verifiedVersion={!catalog.loading && !catalog.error && !invalid} legacyUnfrozen={catalog.entries.find(entry => entry.version === version)?.migrationStatus === 'legacy-unfrozen'} /><div className="a1-actions a1-actions--inline"><Link to={start('project')}>更换项目</Link><Link to={start('version')}>更换查看版本</Link></div></>
  const catalogNotice = catalog.loading ? <p role="status">正在读取版本目录…</p> : catalog.error ? <div className="a1-notice"><h2>版本目录读取失败</h2><p role="alert">{catalog.error}</p><p>原项目和版本仍保留，未使用其他版本代替。</p><DSButton onClick={catalog.retry}>重新读取版本目录</DSButton></div> : null
  if (choose === 'version') return <div className="page a1-page a1-quick-start" data-a1-page>{header}{scopeHeader}{isStaticDemo && <p className="a1-notice">当前为静态演示，只读查阅所选版本规范；匹配包与交付需在完整工作区另行核对。</p>}{catalogNotice}{!catalog.loading && !catalog.error && <section className="a1-version-list" aria-label="实际版本目录">{task !== 'delivery' && <article><h2>当前草稿</h2><p>持续编辑的当前配置，不是冻结交付物。</p><DSButton onClick={() => navigate(quickStartDestination(project.id, 'draft', task, undefined, query))}>选择当前草稿</DSButton></article>}{catalog.entries.map(entry => <article key={`${entry.projectId}:${entry.version}`}><h2>{taskVersionLabel(entry)}</h2><p>{entry.migrationStatus === 'legacy-unfrozen' ? '旧格式历史资料，不作为完整冻结规范或精确组件包的证明。' : isStaticDemo ? '公开历史规范只读，不表示可在此生成其精确组件包。' : entry.deliveryKind === 'executable-ready' ? '含可执行交付标记；实际下载与匹配状态请在版本页核对。' : '冻结规范；匹配组件包需另行核对。'}</p><DSButton onClick={() => navigate(task === 'delivery' ? taskProjectDestination(project.id, isStaticDemo ? 'foundations' : 'releases', entry.version, query) : quickStartDestination(project.id, entry.version, task, undefined, query))}>选择 v{entry.version}</DSButton></article>)}{!catalog.entries.length && <div className="a1-notice"><h2>当前没有冻结版本</h2><p>未显示可下载或已就绪资料。需要冻结资料时请联系项目管理员。</p><Link to={isStaticDemo ? '/announcements' : to('releases')}>查看版本与交付说明</Link></div>}</section>}</div>
  if (version !== 'draft' && (catalog.loading || catalog.error || invalid)) return <div className="page a1-page a1-quick-start" data-a1-page>{header}{scopeHeader}{catalogNotice}{invalid && <div className="a1-notice"><h2>版本不可用</h2><p>未在此项目已读取目录中找到 v{version}，没有切换版本。</p><Link to={start('version')}>重新选择实际版本</Link></div>}</div>
  const editable = !isStaticDemo && canEditTask(role)
  const admin = !isStaticDemo && role === 'project-admin'
  return <div className="page a1-page a1-quick-start" data-a1-page>{header}{scopeHeader}
    {isStaticDemo && <p className="a1-notice">当前为静态演示：只读浏览，不保存主题、发布版本、生成组件包或管理真实成员。</p>}
    <p className="a1-guide-summary">{editable ? admin ? '你可编辑草稿、发布并核对精确交付；每一步仍以服务端预检和实际资料为准。' : '你可编辑草稿并运行可选检查；发布和交付由项目管理员完成。' : '你可查阅规范、组件与场景方案，核对已就绪资料；修改需联系项目管理员。'}</p>
    <ol className="a1-steps">
      <Step number={1} title={editable ? '确认项目与草稿' : '确定查看版本'} actions={<Link to={start('version')}>选择查看版本</Link>}><p>所有项目资源都与项目和版本绑定。冻结版只读，不会被当前草稿覆盖。</p></Step>
      {editable ? <>
        <Step number={2} title="调整、预览并保存主题" actions={<DraftThemeAction project={project} version={version} />}><p>保存只更新当前草稿。失败或冲突时保留输入，重新核对后再提交；从冻结版进入前先确认转草稿。</p></Step>
        <Step number={3} title="可选：运行本地规则检查" actions={<Link to={to('audit')}>运行设计检查</Link>}><p>检查颜色对比度、组件与 Token 引用。规则检查是辅助，不代替真实页面、键盘与窄屏验收。</p></Step>
        <Step number={4} title={admin ? '发布并核对精确交付' : '请项目管理员发布'} actions={<Link to={to('releases')}>查看版本与交付</Link>}><p>{admin ? '先完成真实发布预检，再分别核对冻结规范、匹配组件包以及业务工程消费验收。' : '编辑权限不包含发布或生成权限。把已保存草稿交给项目管理员；规范与匹配包分别核对。'}</p></Step>
      </> : <>
        <Step number={2} title="查阅规范、组件与场景方案" actions={<><Link to={to('foundations')}>查阅此项目设计规范</Link><Link to={to('components')}>查阅项目组件</Link><Link to={to('templates')}>查阅项目场景方案</Link></>}><p>按所选范围读取真实资料；冻结读取失败时不会以草稿或公共资料替代。</p></Step>
        <Step number={3} title="核对已就绪资料" actions={isStaticDemo ? <Link to="/announcements">了解完整工作区</Link> : <Link to={to('releases')}>查看版本与交付</Link>}><p>{isStaticDemo ? '公开展示的历史规范不代表此演示可以生成其精确组件包。' : '在版本页分别核对规范与匹配组件包。只有已就绪且有权限的资料才可下载。'}</p></Step>
        <Step number={4} title="需要修改时联系项目管理员"><p>请项目管理员分配编辑权限；无需重新建立项目，也无需先进入必然被拒绝的编辑页面。</p></Step>
      </>}
    </ol>{admin && <section className="a1-notice"><h2>协作与成员</h2><p>项目管理员可管理本项目成员。邀请和重置链接需要手动分享，生成链接不等于邮件已发送。</p><Link to={to('members')}>管理成员与权限</Link></section>}
    {version === 'draft' && catalogNotice}
  </div>
}
