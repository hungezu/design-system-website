import { ArrowRight, BookOpen, Search } from 'lucide-react'
import { ThumbnailImage } from '../components/ComponentThumbnail'
import {SkillDownload} from '../components/SkillDownload'
import '../components/ComponentIndex.css'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { publicAssetUrl } from '../services/environment'
import './Home.workspace.css'
import { clearSearchReturn } from '../services/search-return'
import { AccessReadNotice, DraftThemeAction, TaskScopeSummary } from '../components/TaskStart'
import { isStaticDemo } from '../services/environment'
import { canEditTask, quickStartDestination } from '../services/task-start'
import { useTaskReleases, useTaskScope } from '../services/use-task-scope'
import './ExperienceA1.css'

function TaskActions({ primary, children }: { primary: ReactNode; children: ReactNode }) {
  return <div className="a1-actions"><div className="a1-card-primary">{primary}</div><div className="a1-card-extra">{children}</div></div>
}

export function Home() {
  const { project, requestedProject, version, readState, visibleProjects, visibleProjectIds, projectRole, params } = useTaskScope()
  const query = params.get('q')
  const [assetQuery, setAssetQuery] = useState(query ?? '')
  const navigate = useNavigate()
  const start = (task: 'start' | 'assets' | 'edit' | 'delivery', choose?: 'project' | 'version') => quickStartDestination(project?.id ?? requestedProject, version, task, choose, query)
  const catalog = useTaskReleases(version !== 'draft' ? project : null)
  const frozenReady = !catalog.loading && !catalog.error && catalog.entries.some(entry => entry.version === version)
  const directEdit = project && !isStaticDemo && canEditTask(projectRole(project.id)) && (version === 'draft' || frozenReady)
  const hasEditor = visibleProjects.some(item => canEditTask(projectRole(item.id)))
  const editLabel = isStaticDemo ? '了解完整工作区' : readState === 'ready' && !hasEditor ? '查阅项目规范' : project && canEditTask(projectRole(project.id)) ? '配置项目主题' : '选择可编辑项目'
  const editTarget = isStaticDemo ? '/announcements' : readState === 'ready' && !hasEditor ? start('assets', 'project') : start('edit', project && canEditTask(projectRole(project.id)) ? undefined : 'project')
  const returnState = { a1ReturnTo: requestedProject && !visibleProjectIds.includes(requestedProject) ? quickStartDestination(null, 'draft', 'start', 'project', query) : `/${params.size ? `?${params}` : ''}` }
  const publicQuery = query ? `?q=${encodeURIComponent(query)}` : ''
  return <div className="page a1-page a1-home" data-a1-page>
    <header className="a1-page-head"><div><h1 tabIndex={-1} data-a1-title>从要完成的任务开始</h1><p>查找可复用资产、配置项目风格，或获取指定版本的规范与交付资料。</p></div><div className="a1-home-head-actions"><Link className="secondary-action" to={start('start')}><BookOpen size={16} aria-hidden="true" />快速开始</Link></div></header>
    {isStaticDemo && <div className="a1-notice"><strong>当前为静态演示</strong><p>这里可只读浏览，不保存项目主题、发布版本或生成组件包。</p></div>}
    <section aria-labelledby="a1-tasks-title"><h2 id="a1-tasks-title" className="a1-section-title">三项常用任务</h2><div className="a1-task-grid">
      <article className="a1-task-card a1-asset-workspace"><ThumbnailImage family="layout" className="a1-task-thumbnail" priority/><h3>查找资产</h3><p>查阅组件、页面结构与交互示例。</p><form className="a1-asset-search" role="search" aria-label="查找资产" onSubmit={event => { event.preventDefault(); clearSearchReturn(); navigate(assetQuery.trim() ? `/search?q=${encodeURIComponent(assetQuery.trim())}` : "/search") }}><label className="ds-visually-hidden" htmlFor="home-asset-query">搜索组件或场景方案</label><div className="a1-asset-search-field"><Search size={18} aria-hidden="true"/><input id="home-asset-query" value={assetQuery} onChange={event=>setAssetQuery(event.target.value)} placeholder="搜索组件或场景方案" /></div><DSButton type="submit" variant="primary" size="lg">搜索</DSButton></form><TaskActions primary={<Link className="primary-action" to={`/components${publicQuery}`} state={returnState}>浏览公共组件<ArrowRight size={16} aria-hidden="true" /></Link>}><Link to={start('assets', 'project')}>按项目查找</Link><Link to={`/patterns${publicQuery}`} state={returnState}>浏览场景方案</Link><a href={publicAssetUrl("generated-scenes-current/index.html#list")}>查看八类场景样例</a></TaskActions></article>
      <article className="a1-task-card"><ThumbnailImage family="color-structure" className="a1-task-thumbnail"/><h3>配置项目主题</h3><p>配置项目主题，预览并保存草稿。</p><p className="a1-muted">冻结版只读；编辑前明确确认转到草稿。</p>{readState === 'ready' && !hasEditor && !isStaticDemo && <p className="a1-muted">当前没有可编辑项目。可继续查阅规范。需要调整时请联系项目管理员分配编辑权限；无需重新建立项目。</p>}<TaskActions primary={directEdit && project ? <DraftThemeAction project={project} version={version} /> : <Link className="primary-action" to={editTarget}>{editLabel}</Link>}><span>保存草稿后，由项目管理员发布</span></TaskActions></article>
      <article className="a1-task-card"><ThumbnailImage family="file-media" className="a1-task-thumbnail"/><h3>获取冻结资料</h3><p>获取指定项目与版本的规范和组件包。</p><p className="a1-muted">规范、组件包与业务验收分别确认。</p><TaskActions primary={<Link className="primary-action" to={start('delivery', 'project')}>选择项目与版本</Link>}><Link to="/announcements">查看当前环境与能力</Link><SkillDownload compact label="下载通用 AI Skill"/><a href={publicAssetUrl("downloads/index.html")}>下载通用资源</a></TaskActions></article>
    </div></section>
    <section className="a1-range" aria-labelledby="a1-range-title"><h2 id="a1-range-title">本次范围</h2><AccessReadNotice />{readState === 'ready' && (project ? <><TaskScopeSummary project={project} version={version} verifiedVersion={frozenReady} legacyUnfrozen={catalog.entries.find(entry => entry.version === version)?.migrationStatus === 'legacy-unfrozen'} /><div className="a1-actions a1-actions--inline"><Link to={start('start', 'project')}>更换项目</Link><Link to="/">清除本次范围</Link></div></> : <><p>{requestedProject ? '原项目已不可访问，请重新选择项目；不会自动代入其他项目。' : '尚未选择项目。查阅公共资源可直接开始；配置主题或获取冻结资料时再选择。'}</p>{!visibleProjects.length && <p>当前没有可访问项目。可继续浏览公共资源，或联系平台管理员创建项目、项目管理员邀请你加入。</p>}</>)}</section>
  </div>
}
