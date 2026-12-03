import './Projects.css'
import {canCreateWorkspaceProject} from '../services/access-types'
import { ArrowRight, Box, Globe2, Smartphone, View } from 'lucide-react'
import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { ProjectContext } from '../app/project-context'
import { PageHeader } from '../components/PageHeader'
import { projects } from '../data/projects'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { isStaticDemo } from '../services/environment'
import { defaultProjectTheme, type ProjectThemeSettings } from '../services/project-theme'
import { api } from '../services/workspace-api'
import type { ProjectConfig } from '../types/design-system'

const platformIcons = { web: Globe2, mobile: Smartphone, embedded: Box, spatial: View }

function ProjectRow({ project, accountId }: { project: ProjectConfig; accountId: string }) {
  const context = useContext(ProjectContext)
  const [attempt, setAttempt] = useState(0)
  const key = `${accountId}:${project.id}:${attempt}`
  const [result, setResult] = useState<{ key: string; theme?: ProjectThemeSettings; error?: string } | null>(null)
  useEffect(() => {
    if (isStaticDemo) return
    const controller = new AbortController()
    api<{ theme: ProjectThemeSettings }>(`/projects/${encodeURIComponent(project.id)}/theme`, { signal: controller.signal })
      .then(({ theme }) => { if (!controller.signal.aborted) setResult({ key, theme }) })
      .catch(error => { if (!controller.signal.aborted) setResult({ key, error: error instanceof Error ? error.message : '主题读取失败。' }) })
    return () => controller.abort()
  }, [project.id, key])
  const current = result?.key === key ? result : null
  // The provider supplies immediate feedback after saving. A successful row
  // refresh is authoritative, including changes saved by another member.
  const activeTheme = context?.project.id === project.id && !context.releaseLoading && !context.releaseError ? context.projectTheme : undefined
  const saved = isStaticDemo ? defaultProjectTheme(project) : current?.theme ?? activeTheme
  const Icon = platformIcons[project.platform]
  return <>
    <Link className="project-row project-row--link" to={`/projects/${project.id}`}>
      <div className="project-row__identity"><div className="project-color"><Icon size={21} /></div><div><h2>{project.name}</h2><p>{project.description}</p></div></div>
      <div className="project-row__preview">{saved ? <><small>{saved.brandPrimary}</small><small>{saved.density === 'compact' ? '紧凑' : saved.density === 'comfortable' ? '舒适' : '宽松'}</small></> : <small className="project-row__status" role="status">{current?.error ? '已保存主题暂不可用' : '正在读取已保存主题…'}</small>}</div><ArrowRight size={18} aria-hidden="true" />
    </Link>
    {current?.error && <div role="alert"><p>{project.name}主题读取失败：{current.error}</p><DSButton variant="tertiary" onClick={() => setAttempt(value => value + 1)}>重新读取{project.name}主题</DSButton></div>}
  </>
}

export function Projects() {
  const { visibleProjectIds, user,session } = useAccess()
  const visibleProjects = projects.filter((project) => visibleProjectIds.includes(project.id))
  return <div className="page projects-page"><PageHeader title="项目" actions={!isStaticDemo && canCreateWorkspaceProject(user,session.memberships) ? <Link className="primary-action" to="/new-project">新增项目</Link> : undefined} />{!!visibleProjects.length && <section className="project-list" aria-label="项目列表"><div className="project-list__head" aria-hidden="true"><span>项目名称与说明</span><span>已保存主题</span><span>密度</span><span /></div><ul>{visibleProjects.map(project => <li key={project.id}><ProjectRow project={project} accountId={user.id} /></li>)}</ul></section>}{!visibleProjects.length && <div className="empty-state"><h2>暂无可访问项目</h2><p>{isStaticDemo ? '公开演示不支持创建项目。' : '可新增项目，或接受已有项目的邀请。'}</p></div>}</div>
}


