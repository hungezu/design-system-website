import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { CHART_COMPONENTS } from '../data/chart-components'
import { DSButton } from '../runtime'
import { api } from '../services/workspace-api'
import { DRAFT_VERSION } from '../services/release-catalog'
import type { ProjectConfig } from '../types/design-system'

export function ProjectCharts({ project, historical }: { project: ProjectConfig; historical: boolean }) {
  const access = useAccess()
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false)
  const locked = useRef(false)
  const missing = CHART_COMPONENTS.filter(chart => !project.componentIds.includes(chart.id))
  const draft = `/projects/${encodeURIComponent(project.id)}?version=${DRAFT_VERSION}#project-charts`
  const charts = `/projects/${encodeURIComponent(project.id)}/components/line-chart?version=${DRAFT_VERSION}`
  const add = async () => {
    if (locked.current) return
    locked.current = true; setBusy(true); setError('')
    try {
      await api(`/projects/${encodeURIComponent(project.id)}/components`, { method: 'POST', body: { componentIds: missing.map(chart => chart.id), baseComponentIds: project.componentIds } })
      setSaved(true)
      await access.refresh()
    } catch (err) { setError(err instanceof Error ? err.message : '收录失败，请重新读取项目后重试。') }
    finally { locked.current = false; setBusy(false) }
  }
  return <section className="sync02-summary" id="project-charts" aria-label="图表组件收录">
    <h2>基础图表（5 项）</h2><p>折线图、柱状图、面积图、饼与环形图、雷达图。</p>
    {!historical && <p>可在<Link to="/components?category=图表">公共图表目录</Link>逐项收录其他分析图表。</p>}
    {historical ? <><p>此处查看冻结版本。收录仅修改当前草稿；这个版本的组件与交付包保持原样。</p><Link to={draft}>前往当前草稿查看收录</Link></> : <>
      <p>{missing.length ? `当前草稿尚缺 ${missing.length} 项：${missing.map(chart => chart.name.split(' ')[0]).join('、')}。` : '当前草稿已收录全部 5 项基础图表。'}收录后需发布新版本，并在版本页生成该版本的匹配组件包，前端才能从包根导入图表。</p>
      {missing.length > 0 && access.projectReadState === 'ready' && access.projectRole(project.id) === 'project-admin' && !saved && <DSButton loading={busy} onClick={() => void add()}>将缺少的图表加入当前草稿</DSButton>}
      {missing.length > 0 && access.projectRole(project.id) !== 'project-admin' && <p>请联系项目管理员收录图表。</p>}
      {saved && <p role="status">图表已加入当前草稿。尚未发布新版本或生成组件包。</p>}
      {error && <p role="alert">{error} 请刷新项目核对收录状态后重试。</p>}
      {(!missing.length || saved) && <div className="sync02-task-extra"><Link to={charts}>查看草稿图表</Link><Link to={`/projects/${encodeURIComponent(project.id)}/releases?version=${DRAFT_VERSION}`}>发布新版本与获取组件包</Link></div>}
    </>}
  </section>
}
