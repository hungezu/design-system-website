import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { AccessReadNotice, TaskScopeSummary } from './TaskStart'
import { quickStartDestination, taskProjectDestination } from '../services/task-start'
import '../pages/ExperienceA1.css'

export function PermissionRecovery({ kind, unavailableTitle }: { kind: 'theme' | 'members' | 'platform' | 'unavailable'; unavailableTitle?: string }) {
  const { projectId } = useParams()
  const [params] = useSearchParams()
  const { visibleProjectIds, session, projectReadState = 'ready' } = useAccess()
  const sourceProjectId = projectId ?? params.get('project')
  const project = projectReadState === 'ready' && sourceProjectId && visibleProjectIds.includes(sourceProjectId) ? session.projects.find(item => item.id === sourceProjectId) : undefined
  const version = params.get('version') || 'draft', query = params.get('q')
  const title = projectReadState !== 'ready' ? '正在核对原范围访问权限' : kind === 'platform' ? '需要平台管理权限' : !project ? unavailableTitle ?? '原项目已不可访问' : kind === 'theme' ? '当前项目为只读权限' : '需要项目管理权限'
  return <div className="page a1-page a1-recovery" data-a1-page><header className="a1-page-head"><div><h1 tabIndex={-1} data-a1-title>{title}</h1><p>{kind === 'platform' ? '项目管理员仅管理自己的项目，不能管理平台用户。' : kind === 'theme' ? '查阅项目规范与资源仍可继续。编辑主题需要编辑者或项目管理员权限。' : '请联系此项目的管理员；不会通过切换其他项目继续当前受限任务。'}</p></div></header>
    <AccessReadNotice />
    {projectReadState === 'ready' && (project ? <><TaskScopeSummary project={project} version={version} /><div className="a1-actions a1-actions--inline"><Link className="primary-action" to={taskProjectDestination(project.id, 'foundations', version, query)}>查看此项目设计规范</Link><Link className="secondary-action" to={quickStartDestination(project.id, version, 'start', undefined, query)}>返回此项目快速开始</Link></div></> : <div className="a1-notice"><p>{sourceProjectId ? '原项目链接无效或已不在当前可见范围。请选择仍可访问的项目，不会自动改查另一项目或版本。' : '此页面没有明确的项目范围。可返回我的项目，或按项目权限查看快速开始。'}</p><div className="a1-actions a1-actions--inline"><Link className="primary-action" to={quickStartDestination(null, 'draft', 'assets', 'project', query)}>重新选择可访问项目</Link><Link className="secondary-action" to="/projects">返回我的项目</Link><Link to={query ? `/components?q=${encodeURIComponent(query)}` : '/components'} state={{ a1ReturnTo: quickStartDestination(null, 'draft', 'assets', 'project', query) }}>浏览公共组件</Link></div></div>)}
    <Link className="a1-home-return" to="/">返回首页</Link>
  </div>
}
