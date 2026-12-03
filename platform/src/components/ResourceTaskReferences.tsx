import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useProject } from '../app/project-context'
import { patternAssets } from '../data/assets/patterns'
import { templateAssets } from '../data/assets/templates'
import { relationLabels, relationsFor, type TaskRelation } from '../data/resource-task-relations'
import { resourceRuleGuidance, sourceRuleText } from '../services/resource-rule-guidance'
import { isDraftVersion } from '../services/release-catalog'
import { captureRelationVisit, clearRelationReturn, discardRelationReturnUnlessTarget, relationDestination, relationOrigin, relationReturnFor, validRelationOrigin, type RelationOrigin } from '../services/resource-relation-navigation'
import { DSButton } from '../runtime'
import './ResourceTaskReferences.css'

type CapturedAssets = { patterns?: Array<{ id: string; name?: string }>; templates?: Array<{ id: string; name?: string; patternIds?: string[] }> }
export function ResourceTaskReferences({ kind, id }: { kind: 'pattern' | 'template'; id: string }) {
  const location = useLocation(), { projectId } = useParams()
  const { project, release, releaseError, releaseLoading, loadReleaseAsset } = useProject()
  const version = new URLSearchParams(location.search).get('version')
  const historical = Boolean(projectId && version && !isDraftVersion(version))
  const [attempt, setAttempt] = useState(0)
  const episode = useMemo(() => ({ historical, projectId, version, release, loadReleaseAsset, attempt }), [historical, projectId, version, release, loadReleaseAsset, attempt])
  const [result, setResult] = useState<{ episode: typeof episode; assets?: CapturedAssets; error?: string } | null>(null)
  const [rules, setRules] = useState<{ episode: typeof episode; prose?: string; error?: string } | null>(null)
  useEffect(() => {
    if (!episode.historical || release?.version !== version || release.projectId !== project.releaseProjectId) return
    let active = true
    loadReleaseAsset<CapturedAssets>('patterns.json').then(assets => {
      if (active) setResult({ episode, assets })
    }).catch(error => { if (active) setResult({ episode, error: error instanceof Error ? error.message : String(error) }) })
    loadReleaseAsset<string>('ai-rules.md').then(prose => {
      if (typeof prose !== 'string') throw new Error('本版规则资料格式无效。')
      if (active) setRules({ episode, prose })
    }).catch(error => { if (active) setRules({ episode, error: error instanceof Error ? error.message : String(error) }) })
    return () => { active = false }
  }, [episode, release, version, project.releaseProjectId, loadReleaseAsset])
  const current = result?.episode === episode ? result : null
  const patterns = historical ? current?.assets?.patterns ?? [] : patternAssets
  const templates = historical ? current?.assets?.templates ?? [] : templateAssets
  const error = historical ? current?.error || releaseError || (!releaseLoading && (!release || release.version !== version) ? '请求版本不可用' : '') : ''
  const ready = !historical || Boolean(current?.assets)
  const relations: readonly TaskRelation[] = historical
    ? templates.flatMap(template => (template.patternIds ?? []).filter(patternId => patterns.some(pattern => pattern.id === patternId)).map(patternId => ({ patternId, templateId: template.id, kind: 'declared' as const, reason: '此版本 template.patternIds 已声明。', condition: '以该版本实际资料和匹配组件包为准。' }))).filter(item => (kind === 'pattern' ? item.patternId : item.templateId) === id)
    : relationsFor(kind, id)
  const opposite = kind === 'pattern' ? 'template' : 'pattern'
  const targets = kind === 'pattern' ? templates : patterns
  const declared = relations.filter(item => item.kind === 'declared'), other = relations.filter(item => item.kind !== 'declared')
  const state = location.state as Record<string, unknown> | null
  const origin = validRelationOrigin(state?.resourceRelationOrigin, location) ? state!.resourceRelationOrigin as RelationOrigin : null
  useLayoutEffect(() => {
    if (!ready || error) return
    const returning = relationReturnFor(location)
    if (!returning) {
      discardRelationReturnUnlessTarget(location)
      return
    }
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(returning.trigger)
      clearRelationReturn()
      if (document.querySelector('[role="dialog"],[role="alertdialog"]') || document.activeElement && document.activeElement !== document.body || !target?.isConnected) return
      let disclosure = target.closest('details')
      while (disclosure) {
        disclosure.open = true
        disclosure = disclosure.parentElement?.closest('details') ?? null
      }
      target.focus({ preventScroll: true }); target.scrollIntoView?.({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(frame)
  }, [ready, error, location, state])
  const renderRelations = (items: readonly TaskRelation[]) => <ul>{items.map(item => {
    const targetId = kind === 'pattern' ? item.templateId : item.patternId, target = targets.find(asset => asset.id === targetId)
    const trigger = `relation-${opposite}-${targetId.replace(/^(pattern|template)-/, '')}`, destination = relationDestination(location, opposite, targetId)
    const source = relationOrigin(location, trigger)
    return <li key={targetId}><strong>{relationLabels[item.kind]} · </strong>{target ? <Link id={trigger} to={destination} state={{ resourceRelationOrigin: source }} onClick={event => { if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) captureRelationVisit(source, destination) }}>{target.name ?? targetId}</Link> : <span>{targetId}（当前范围未提供）</span>}<p>{item.reason}</p><p>适用条件：{item.condition}</p></li>
  })}</ul>
  const currentRules = rules?.episode === episode ? rules : null
  const rulesReady = !historical || currentRules?.prose !== undefined
  const rulesError = historical ? currentRules?.error || releaseError || (!releaseLoading && (!release || release.version !== version) ? '请求版本不可用' : '') : ''
  const hasRules = Boolean(currentRules?.prose?.trim())
  return <section className="resource-task-references" aria-labelledby={`resource-references-${kind}`}>
    <h2 id={`resource-references-${kind}`}>{kind === 'pattern' ? '用于哪些页面任务' : '组合依据'}</h2>
    <p>按适用条件查看相关交互、页面结构与恢复规则。</p>
    <details><summary>能力与兼容</summary><p>可选组合、后续任务和状态参考用于查阅；运行能力以原有结构、交互和状态为准。</p></details>
    {origin && <Link to={origin.url} state={{ ...origin.state, resourceRelationReturn: origin }}>返回刚才的{kind === 'pattern' ? '页面模板' : '交互模式'}任务</Link>}
    {!ready ? <p role={error ? 'alert' : 'status'}>{error ? `关联声明读取失败：${error}` : '正在读取本版本关联声明…'}</p> : <>{declared.length ? renderRelations(declared) : <p>{historical ? '本版本未记录此项关联。' : '当前范围没有已有声明。'}</p>}{other.length > 0 && <details><summary>按需查看可选组合、后续任务与状态参考</summary>{renderRelations(other)}</details>}{historical && <p>关联分类未捕获，以下规则以本版资料为准。</p>}</>}
    {historical && <p role={rulesError ? 'alert' : !rulesReady ? 'status' : undefined}>{rulesError ? `规则说明读取失败：${rulesError}` : !rulesReady ? '正在读取本版使用规则…' : hasRules ? '规则说明已提供。' : '规则正文未捕获。'}</p>}
    <details><summary>{historical ? '本版使用规则' : '规则等级、来源与可调整范围'}</summary>{historical ? <>{hasRules && !rulesError ? <pre>{currentRules!.prose}</pre> : <p>请核对本版规范与匹配组件包，未以当前草稿补充。</p>}<p>来源：{project.name} / v{version} · 本版冻结规则原文。</p></> : <><p>必须项不可绕过；条件成立后执行合同；建议可按任务说明理由调整。R 编号仅为文案引用。</p><div className="resource-rule-table"><table><thead><tr><th>等级</th><th>适用 / 不适用</th><th>不可调整 / 可调整</th><th>唯一语义来源</th></tr></thead><tbody>{resourceRuleGuidance.map(rule => <tr key={rule.citation}><th>{rule.citation} · {rule.level}</th><td>{rule.applies}<br />不适用：{rule.excludes}</td><td>{rule.fixed}<br />可调整：{rule.adjustable}</td><td><code>{rule.source}</code><details><summary>查看来源规则</summary>{sourceRuleText(rule.source).length ? <ul>{sourceRuleText(rule.source).map(text => <li key={text}>{text}</li>)}</ul> : <p>以匹配包和真实宿主合同为准。</p>}</details></td></tr>)}</tbody></table></div><p>来源：{projectId ? `${project.name} / 当前草稿` : '当前公共说明'}。使用冻结版时，只能采用其实际声明。</p></>}</details>
    {historical && (error || rulesError) && <DSButton variant="secondary" onClick={() => setAttempt(value => value + 1)}>重新读取本版关联与规则</DSButton>}
  </section>
}
