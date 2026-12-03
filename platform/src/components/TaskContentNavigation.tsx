import { Link, useLocation, useParams } from 'react-router-dom'
import { scenarioParents, TASK_GUIDANCE_HEADING } from '../data/task-content'
import { useTaskContent } from '../services/use-task-content'
import { relationDestination } from '../services/resource-relation-navigation'
export function TaskContentNavigation({ id }: { id: string }) {
  const scope = useTaskContent(), location = useLocation(), { projectId } = useParams()
  if (scope.historical) {
    if (!scope.ready) return <p role={scope.error ? undefined : 'status'} className="task-source-note">{scope.error || '正在读取本版本任务说明…'}</p>
    if (!scope.hasTaskGuidance) return <p className="task-source-note">本版本未提供场景整合说明，按已有内容浏览。</p>
    const start = scope.prose.indexOf(TASK_GUIDANCE_HEADING), end = scope.prose.indexOf('\n### ', start + 1)
    return <details className="developer-details"><summary>本版本场景与组合依据</summary><pre>{scope.prose.slice(start, end < 0 ? undefined : end)}</pre></details>
  }
  const parents = scenarioParents(id, scope.templates)
  if (!parents.length) return null
  const query = new URLSearchParams(location.search)
  if (!projectId) query.delete('version')
  query.delete('node')
  return <nav className="task-content-navigation" aria-label="所属场景">
    <strong>所属场景</strong>
    {parents.map(task => <Link className="app-nav-link" key={task.id}
      to={relationDestination({ ...location, search: query.toString() }, 'template', task.template)}
      state={location.state}>{task.name}与场景 MD</Link>)}
  </nav>
}
