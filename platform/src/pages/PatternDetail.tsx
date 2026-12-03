import { scenarioParents } from '../data/task-content'
import { TaskDirectoryBack } from '../components/TaskDirectoryBack'
import { TaskContentNavigation } from '../components/TaskContentNavigation'
import { ResourceTaskReferences } from '../components/ResourceTaskReferences'
import { PatternExample } from '../examples'
import { exampleUsage } from '../services/usage-code'
import { getDesktopComponentBinding } from '../design-system/component-bindings'
import { DSButton } from '../runtime'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { appPreviewVariables } from '../design-system/theme/AppThemeScope'
import { useFrozenTheme } from '../services/use-frozen-theme'
import { isDraftVersion } from '../services/release-catalog'
import { AlertTriangle, Check, ChevronDown, CircleDot, LoaderCircle, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'

import {useTaskContent} from '../services/use-task-content'
import {selectedScenarioMarkdown} from '../services/resource-rule-guidance'
import {ScenarioDocument,ScenarioText} from '../components/ScenarioDocument'
import {ComponentCodeBlock} from '../components/ComponentCodeBlock'
import {patternPresets} from '../examples/pattern-presets'
import { useProject } from '../app/project-context'
import { previewVariablesFromTheme } from '../services/project-theme'
import { relationReturnFor } from '../services/resource-relation-navigation'
import './PatternDetail.resource-c.css'

const deleteIcons = [Trash2, AlertTriangle, AlertTriangle, Check, LoaderCircle, Check, RefreshCw]

function PatternDemo({ steps, style }: { steps: Array<{ title: string; description: string }>; style: CSSProperties }) {
  const [stage, setStage] = useState(0)
  const [message, setMessage] = useState('')
  const advance = () => {
    const next = Math.min(stage + 1, steps.length - 1)
    setStage(next)
    setMessage(next === steps.length - 1 ? '说明步骤已浏览完成，可重新查看。' : '')
  }
  const reset = () => { setStage(0); setMessage('') }
  return <PreviewScope vars={style}><section className="pattern-live-demo" style={style} aria-labelledby="pattern-demo-title"><div className="preview-stage__bar"><h2 id="pattern-demo-title">流程说明演示</h2><span>说明步骤，不执行数据操作</span></div><div className="pattern-live-demo__body"><div><strong>{steps[stage]?.title}</strong><p>{steps[stage]?.description}</p><div className="pattern-demo-actions">{stage > 0 && <DSButton variant="secondary" onClick={() => setStage((value) => Math.max(0, value - 1))}>上一步</DSButton>}{stage < steps.length - 1 ? <DSButton variant="primary" onClick={advance}>继续</DSButton> : <><DSButton variant="secondary" onClick={reset}>重新查看</DSButton></>}</div><p role="status" aria-live="polite">{message}</p></div><ol>{steps.map((step, index) => <li key={step.title} aria-current={index === stage ? 'step' : undefined}><span>{index + 1}</span>{step.title}</li>)}</ol></div></section></PreviewScope>
}

export function PatternDetail() {
  const { patternId = 'pattern-delete-confirmation', projectId } = useParams()
  const location = useLocation()
  const pageRef = useRef<HTMLDivElement>(null)
  const { project, projectTheme, theme } = useProject()
  const content=useTaskContent()
  const pattern = content.patterns.find((item) => item.id === patternId)
  const [params,setParams] = useSearchParams()
  const version = params.get('version')
  const historical = Boolean(projectId && version && !isDraftVersion(version))
  const frozen = useFrozenTheme(historical)
  const ready = !historical || Boolean(frozen.style)
  const previewStyle = historical ? frozen.style ?? {} : projectId ? previewVariablesFromTheme(theme, projectTheme) : appPreviewVariables
  const versionQuery = projectId && version ? `?version=${encodeURIComponent(version)}` : ''
  const base = projectId ? `/projects/${project.id}/patterns` : '/patterns'
  const componentBase = projectId ? `/projects/${project.id}/components` : '/components'
  const componentId = (name: string) => ({'Description List':'descriptions','Permission Tag':'tag'} as Record<string,string>)[name] ?? name.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/\s+/g, '-').toLowerCase()
  const themeSource = historical ? `${project.name} / v${version} 冻结主题` : projectId ? `${project.name} / 当前草稿` : '团队公共基线'
  const usageContext = { project: projectId ? project.id : 'global', version: projectId ? version ?? 'draft' : 'baseline' }
  const sourceComment = `// 示例：本站当前通用示例；行为来自本站当前实现\n// 主题变量：${JSON.stringify(themeSource)} — 与当前预览相同的解析值${historical ? '\n// 历史交付兼容需核对对应组件包。' : ''}`
  const usage = pattern ? exampleUsage('PatternExample', { patternId: pattern.id, initialScenario: params.get('scenario') ?? undefined }, previewStyle, usageContext).replace(`// ${usageContext.project} / ${usageContext.version} — 与当前预览相同的解析值`, () => sourceComment) : ''

  useEffect(() => {
    const page = pageRef.current
    if (!page || !pattern || !ready || !location.hash || relationReturnFor(location)) return
    let id: string
    try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
    // Native details bodies stay mounted. A committed, ready entry can reveal an old anchor.
    const frame = window.requestAnimationFrame(() => {
      if (!page.isConnected || pageRef.current !== page || document.querySelector('[role="dialog"]')) return
      const target = document.getElementById(id)
      if (!target || !page.contains(target)) return
      for (let ancestor: HTMLElement | null = target; ancestor && ancestor !== page; ancestor = ancestor.parentElement) {
        if (ancestor instanceof HTMLDetailsElement) ancestor.open = true
      }
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1
      target.focus({ preventScroll: true })
      target.scrollIntoView?.({ block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location, pattern, ready])

  if (!content.ready || content.error) return <div className="page route-state"><h1>读取场景资料</h1><p role={content.error?'alert':'status'}>{content.error||'正在读取该版本的场景资料…'}</p><Link to={base+versionQuery}>返回场景方案</Link></div>
  if (!pattern) return <div className="page route-state"><h1>交互模式不可用</h1><p>该链接无效，或本版本未提供此场景；不会用当前草稿补充。</p><Link className="primary-action" to={base + versionQuery}>返回场景方案</Link></div>
  if (![pattern.steps,pattern.rules,pattern.notes,pattern.necessaryStates,pattern.components,pattern.usage].every(Array.isArray)) return <div className="page route-state"><h1>本版本场景资料不完整</h1><p>无法显示此版本的完整流程；不会使用当前草稿补齐。</p><ScenarioDocument markdown={undefined} scope={`${project.id} / v${version} 原始捕获资料`} fileKey={`${projectId??'public'}-${version??(projectId?'draft':'current')}-${patternId}`} unavailableReason={content.rulesLoading?'正在读取本版本规则MD':content.rulesError?`规则MD读取失败：${content.rulesError}`:content.rulesMissing?'本版本缺少规则MD':undefined} contextKey={location.pathname+location.search}/><Link to={base+versionQuery}>返回场景方案</Link></div>

  const isScenarioReference = !historical && scenarioParents(pattern.id, content.templates).length > 0
  return <div ref={pageRef} className="page pattern-detail-page">
    <TaskDirectoryBack fallback={base + versionQuery} />
    <header className="pattern-detail-header"><div>{isScenarioReference && <p>场景细则</p>}<h1>{pattern.name}</h1><p>{pattern.description}</p></div></header>
    
    <TaskContentNavigation id={pattern.id} />
    {!isScenarioReference && <ScenarioDocument markdown={historical&&!content.prose?undefined:selectedScenarioMarkdown(pattern.id,historical?`${project.id} / v${version}`:projectId?`${project.id} / 当前草稿`:'公共当前基线',content.patterns,content.templates,historical?content.prose:undefined)} taskMarkdown={(!historical||Boolean(content.prose))&&['pattern-search-filter','pattern-advanced-filter','pattern-table-management','pattern-form-create-edit','pattern-drawer-edit'].includes(pattern.id)?selectedScenarioMarkdown(pattern.id,historical?`${project.id} / v${version}`:projectId?`${project.id} / 当前草稿`:'公共当前基线',content.patterns,content.templates,historical?content.prose:undefined,true):undefined} scope={historical?`${project.id} / v${version} 原始捕获资料`:projectId?`${project.id} / 当前草稿`:'公共当前基线'} fileKey={`${projectId??'public'}-${version??(projectId?'draft':'current')}-${patternId}`} unavailableReason={content.rulesLoading?'正在读取本版本规则MD':content.rulesError?`规则MD读取失败：${content.rulesError}`:content.rulesMissing?'本版本缺少规则MD':undefined} contextKey={location.pathname+location.search}/>}
    {!ready ? <p role={frozen.error ? 'alert' : 'status'}>{frozen.error ? `冻结主题读取失败：${frozen.error}` : '正在读取冻结主题…'}</p> : <section className="pattern-example-block" aria-labelledby="pattern-example-title"><h2 id="pattern-example-title">交互示例</h2><div className="pattern-source-note"><p>示例数据 · 当前通用交互 · 主题：{themeSource}</p>{historical && <p>历史交付兼容需核对对应组件包。</p>}</div><PreviewScope vars={previewStyle}><PatternExample key={`${pattern.id}/${params.get('scenario')??'default'}`} patternId={pattern.id} initialScenario={params.get('scenario')??undefined} onScenarioChange={value=>{const next=new URLSearchParams(params);next.set('scenario',value);setParams(next,{replace:true})}}/></PreviewScope><div className="pattern-example-states"><h3>实现此场景应考虑的状态（规则说明）</h3><p>当前演示可切换：{(patternPresets[pattern.id]??[]).map(item=>item.label).join("、")||"当前未提供"}。以下规则不自动新增可切换状态；业务情形只操作本页合成数据，不代表真实服务端能力。</p><ul>{pattern.necessaryStates.map(item => <li key={item}>{item}</li>)}</ul></div></section>}
    <details className="pattern-reference-details"><summary>流程说明与规则</summary>
    {ready && <PatternDemo key={`${pattern.id}/${version}`} steps={pattern.steps} style={previewStyle} />}
    <section className="pattern-flow" aria-labelledby="flow-title"><div className="preview-stage__bar"><h2 id="flow-title">交互流程</h2><span>{pattern.steps.length} 个必要步骤</span></div><div className={`pattern-flow__steps ${pattern.steps.length > 4 ? '' : 'pattern-flow__steps--compact'}`}>{pattern.steps.map((step, index) => { const Icon = pattern.id === 'pattern-delete-confirmation' ? deleteIcons[index] : CircleDot; return <div key={step.title}><span className="flow-node"><Icon size={17} /></span><span><strong>{step.title}</strong><small>{step.description}</small></span>{index < pattern.steps.length - 1 && <ChevronDown size={15} className="flow-arrow" />}</div> })}</div></section>
    <div className="pattern-detail-grid">
      <section><h2>使用场景</h2><ul>{pattern.usage.map((item) => <li key={item}><ScenarioText text={item}/></li>)}</ul></section>
      <section><h2>组成组件</h2><div className="component-sequence">{pattern.components.map((item) => <span key={item}>{getDesktopComponentBinding(componentId(item)) && (!projectId || (historical?frozen.componentIds??[]:project.componentIds).includes(componentId(item))) ? <Link to={`${componentBase}/${componentId(item)}${versionQuery}`}>{item}</Link> : <span>{item}（组合说明，当前范围未提供）</span>}</span>)}</div></section>
      <section><h2>注意事项</h2><ul>{pattern.notes.map((item) => <li key={item}><ScenarioText text={item}/></li>)}</ul></section>
      <section className="wide"><h2>组合规则</h2><ul className="rule-list">{pattern.rules.map((rule) => <li key={rule}><Check size={16} />{rule}</li>)}</ul></section>
    </div>
    </details>
    <ResourceTaskReferences kind="pattern" id={pattern.id} />
    <details className="developer-details pattern-code-details"><summary>取用代码</summary>{ready ? <><div className="pattern-source-note"><p>示例：本站当前通用示例</p><p>主题变量：{themeSource}，与当前预览相同的解析值。</p>{historical && <p>历史交付兼容需核对对应组件包。</p>}</div><ComponentCodeBlock label="模式引用代码" contextKey={`${location.pathname}${location.search}/${themeSource}`} code={usage} /></> : <p>冻结主题读取就绪后提供所选版本的解析值代码。</p>}</details>
  </div>
}
