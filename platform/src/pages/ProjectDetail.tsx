import { ArrowLeft, Check, GitBranch } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { AccessReadNotice, DraftThemeAction } from '../components/TaskStart'
import { DSButton } from '../runtime'
import { getPlatform } from '../data/platforms'
import { getAsset } from '../data/assets'
import { isStaticDemo } from '../services/environment'
import { taskProjectDestination, quickStartDestination } from '../services/task-start'
import { useProjectSummary } from '../services/use-project-summary'
import './ProjectDetail.sync02.css'
import { ProjectCharts } from '../components/ProjectCharts'
import { CHART_COMPONENTS } from '../data/chart-components'
import { ProjectDraftConnection } from '../components/ProjectDraftConnection'

const sourceLabels = { global: '通用继承', platform: '平台适配', project: '项目覆盖', asset: '资产映射', release: '冻结版本', compatibility: '历史兼容基线' }
const modeLabel = { light: '浅色', dark: '深色' }
function displayFont(value?:string) { const first=value?.replaceAll('"','').split(',')[0].trim();return !first?'此版本未记录':['PingFang SC','Microsoft YaHei','-apple-system','system-ui'].includes(first)?'系统字体':first }
const densityLabel = { compact: '紧凑', comfortable: '舒适', spacious: '宽松' }

export function ProjectDetail() {
  const { projectId = '' } = useParams()
  const location = useLocation()
  const { project, releases, releaseLoading, releaseError } = useProject()
  const access = useAccess()
  const read = useProjectSummary()
  const readReady = access.projectReadState === 'ready' && access.visibleProjectIds.includes(project.id)
  const role = readReady ? access.projectRole(project.id) : undefined
  const showDraftConnection = !isStaticDemo && !read.historical && access.visibleProjectIds.includes(project.id) && Boolean(access.projectRole(project.id))
  const canEditTheme = role === 'editor' || role === 'project-admin'
  const latestRelease = releases[0]
  const platform = getPlatform(project.platform)
  const params = new URLSearchParams(location.search)
  const query = params.get('q')
  const aiScope = params.get('ai-scope') === 'scene-handoff' ? 'scene-handoff' : 'resource-list'
  const destination = (section: string) => taskProjectDestination(project.id, section, read.version, query)
  const summary = read.summary
  const source = read.historical ? '所选版本的冻结主题' : isStaticDemo ? '公开演示项目配置' : '工作区已保存草稿'
  const metadataSource = read.historical ? '当前项目配置' : '规则与专属资产沿当前项目配置查阅。'
  if (projectId && projectId !== project.id) return <div className="page"><p role="status">正在切换项目上下文…</p></div>
  return <div className="page project-detail-page sync02-project-page density-overview-page">
    <header className="project-detail-header density-overview-header">
      <div className="density-overview-intro">
        <Link className="back-link" to="/projects" state={location.state}><ArrowLeft size={16} aria-hidden="true" />返回项目</Link>
        <h1>{project.name}</h1><p>{project.description}</p>
      </div>
      <div className="workspace-actions density-overview-actions">
        {canEditTheme && !isStaticDemo ? <DraftThemeAction project={project} version={read.version} label={read.historical ? '转到当前草稿编辑' : '配置主题'} /> : <Link className="primary-action" to={destination('foundations')} state={location.state}>查阅设计基础</Link>}
        {showDraftConnection && <ProjectDraftConnection key={project.id + '/' + aiScope} projectId={project.id} projectName={project.name} ready={readReady} preferredScope={aiScope} triggerSize="md" />}
      </div>
    </header>
    <AccessReadNotice />
    <section className="density-overview-workspace" aria-label="项目配置与资料">
      <div className="workspace-overview-config">
        <section className="workspace-summary" aria-labelledby="project-summary-title">
          <h2 id="project-summary-title">{read.historical ? '冻结主题摘要' : isStaticDemo ? '演示配置摘要' : '草稿配置摘要'}</h2>
          {read.loading ? <p role="status">正在读取此版本的冻结主题摘要…</p> : read.error ? <div><p role="alert">冻结主题摘要读取失败：{read.error}</p><DSButton onClick={read.retry}>重新读取此版本</DSButton></div> : summary ? <>
            <dl className="density-summary-source"><div><dt>来源</dt><dd>{source}</dd></div><div><dt>平台</dt><dd>{platform?.name}</dd></div></dl>
            <dl className="density-summary-facts">
              <div><dt>主题</dt><dd>{summary.mode ? modeLabel[summary.mode] : '此版本未记录'}</dd></div>
              <div><dt>信息密度</dt><dd>{summary.density ? densityLabel[summary.density] : '此版本未记录'}</dd></div>
              <div><dt>品牌主色</dt><dd className="project-brand-cell">{summary.brandPrimary && <span className="project-brand-swatch" style={{ background: summary.brandPrimary }} aria-hidden="true" />}<code>{summary.brandPrimary ?? '此版本未记录'}</code></dd></div>
              <div><dt>字体</dt><dd title={summary.fontFamily}>{displayFont(summary.fontFamily)}</dd></div>
            </dl>
          </> : null}
        </section>
        <nav className="density-resource-links" aria-label="项目资源"><span className="density-resource-main">{[['foundations','设计基础'],['components','组件'],['patterns','场景']].map(([route,label])=><Link className="secondary-action" key={route} to={destination(route)} state={location.state}>{label}</Link>)}</span><span className="density-resource-utilities">{canEditTheme && !isStaticDemo && <Link to={destination('audit')} state={location.state}>设计检查（可选）</Link>}<Link to={quickStartDestination(project.id, read.version, 'start', undefined, query)} state={location.state}>操作指导</Link></span></nav>
      </div>
      <section className="workspace-overview-release" aria-label="最新正式版本">
        <h2>最新正式版本</h2>
        {releaseLoading ? <p role="status">正在读取正式版本…</p> : releaseError ? <p role="alert">版本读取失败：{releaseError}</p> : latestRelease ? <>
          <div className="density-release-heading"><strong className="workspace-release-version">v{latestRelease.version}</strong><details className="workspace-release-metadata"><summary>版本说明</summary><p>{latestRelease.label}</p></details></div>
          <p className="muted-copy">{latestRelease.migrationStatus === 'legacy-unfrozen' ? '旧版未冻结；请在版本页核对可用资料。' : '规范已冻结。组件包与人工业务登记状态在版本页分别读取。'}</p>
        </> : <p>尚未发布正式版本</p>}
        {!isStaticDemo && <Link className="secondary-action" to={taskProjectDestination(project.id, 'releases', latestRelease?.version ?? 'draft', query)} state={location.state}>{latestRelease ? '查看版本资料' : role === 'project-admin' ? '前往发布预检' : '查看版本与交付'}</Link>}
      </section>
    </section>
    <div className="density-overview-supplement">
      {!isStaticDemo && <details className="developer-details"><summary>项目基础图表（{CHART_COMPONENTS.length} 项）</summary><ProjectCharts key={project.id} project={project} historical={read.historical} /></details>}
      <details className="developer-details"><summary>特殊业务规则</summary><p className="muted-copy">{metadataSource}</p>{project.specialRules.length ? <ul className="rule-list">{project.specialRules.map(rule=><li key={rule}><Check size={16} aria-hidden="true" />{rule}</li>)}</ul> : <p className="muted-copy">暂无特殊业务规则。</p>}</details>
      <details className="developer-details"><summary>项目专属资产</summary>{project.customAssetIds.length ? project.customAssetIds.map(id=>{const asset=getAsset(id);return <Link className="custom-asset" to={destination('foundations/'+id)} state={location.state} key={id}><GitBranch size={16} aria-hidden="true" /><span><strong>{asset?.name ?? id}</strong><code>{id}</code></span></Link>}) : <p className="muted-copy">暂无项目专属资产。</p>}<p className="muted-copy">专属资产使用同一数据模型，只处理项目特殊业务，不替代通用组件。{read.historical && ' 来源：当前项目配置。'}</p></details>
      <details className="developer-details"><summary>继承与变量来源</summary><ol className="inheritance-list"><li><span>01</span><div><strong>通用层</strong><small>原则、语义变量、通用资产</small></div></li><li><span>02</span><div><strong>{platform?.name} 平台层</strong><small>{platform?.componentExtensions.join('、')}</small></div></li><li><span>03</span><div><strong>{project.name}</strong><small>{read.historical ? '当前项目配置' : Object.keys(project.tokenOverrides).length+' 项变量覆盖'}</small></div></li></ol>{read.theme && !read.loading && !read.error && <div className="override-table"><div className="override-table__header"><span>语义变量</span><span>解析值</span><span>来源</span></div>{Object.entries(read.theme.values).slice(0,12).map(([key,value])=><div key={key}><code>{key}</code><span className="override-table__value">{value.startsWith('#') && <i style={{ background: value }} aria-hidden="true" />}<code>{value}</code></span><span>{sourceLabels[read.theme!.sources[key]]}</span></div>)}</div>}</details>
    </div>
  </div>
}
